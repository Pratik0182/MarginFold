import { readFileSync, readdirSync, mkdirSync, writeFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { deflateRawSync } from 'node:zlib'

const ROOT = process.cwd()
const EXT_DIR = join(ROOT, 'extension')
const DIST_DIR = join(ROOT, 'dist')
const FIREFOX_OVERLAY_PATH = join(ROOT, 'manifest', 'firefox.json')

// Precomputed IEEE 802.3 CRC-32 lookup table.
const CRC_TABLE = new Uint32Array(256)
for (let i = 0; i < 256; i++) {
  let c = i
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
  CRC_TABLE[i] = c >>> 0
}

function crc32(buf) {
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

// Minimal deterministic ZIP writer with POSIX forward-slash paths.
function createZip(entries) {
  const localParts = []
  const centralParts = []
  let offset = 0
  // Fixed DOS timestamp (2026-01-01 00:00:00) for reproducible archives.
  const dosTime = 0
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8')
    const raw = Buffer.isBuffer(data) ? data : Buffer.from(data)
    const compressed = deflateRawSync(raw, { level: 9 })
    const useStore = compressed.length >= raw.length
    const payload = useStore ? raw : compressed
    const method = useStore ? 0 : 8
    const crc = crc32(raw)

    const local = Buffer.alloc(30 + nameBuf.length)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4) // version needed
    local.writeUInt16LE(0x0800, 6) // UTF-8 flag
    local.writeUInt16LE(method, 8)
    local.writeUInt16LE(dosTime, 10)
    local.writeUInt16LE(dosDate, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(payload.length, 18)
    local.writeUInt32LE(raw.length, 22)
    local.writeUInt16LE(nameBuf.length, 26)
    local.writeUInt16LE(0, 28)
    nameBuf.copy(local, 30)

    localParts.push(local, payload)

    const central = Buffer.alloc(46 + nameBuf.length)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4) // version made by
    central.writeUInt16LE(20, 6) // version needed
    central.writeUInt16LE(0x0800, 8) // UTF-8 flag
    central.writeUInt16LE(method, 10)
    central.writeUInt16LE(dosTime, 12)
    central.writeUInt16LE(dosDate, 14)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(payload.length, 20)
    central.writeUInt32LE(raw.length, 24)
    central.writeUInt16LE(nameBuf.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)
    nameBuf.copy(central, 46)

    centralParts.push(central)
    offset += local.length + payload.length
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(centralSize, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, ...centralParts, eocd])
}

function collectFiles(dir) {
  const out = []
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.') || name.endsWith('.map')) {
      throw new Error(`Unexpected file in extension/: ${join(dir, name)}`)
    }
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...collectFiles(full))
    else out.push(full)
  }
  return out
}

function verifyVersions(manifest) {
  const version = manifest.version
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`Invalid manifest version: ${version}`)
  }
  const popupHtml = readFileSync(join(EXT_DIR, 'popup.html'), 'utf8')
  const match = popupHtml.match(/id="version"[^>]*>v([^<]+)</)
  if (!match || match[1] !== version) {
    throw new Error(`Version mismatch: manifest.json has ${version}, popup.html has ${match?.[1] ?? 'none'}`)
  }
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  if (pkg.version !== version) {
    throw new Error(`Version mismatch: manifest.json has ${version}, package.json has ${pkg.version}`)
  }
  return version
}

function applyOverlay(baseManifest, overlay) {
  const next = structuredClone(baseManifest)
  for (const key of overlay.remove || []) delete next[key]
  for (const [key, value] of Object.entries(overlay.set || {})) next[key] = value
  return next
}

function buildTarget(target, baseManifest, files) {
  const version = baseManifest.version
  const manifestData = target === 'firefox'
    ? Buffer.from(JSON.stringify(applyOverlay(baseManifest, JSON.parse(readFileSync(FIREFOX_OVERLAY_PATH, 'utf8'))), null, 2) + '\n', 'utf8')
    : null

  const entries = files.map(full => {
    const name = relative(EXT_DIR, full).split(sep).join('/')
    const data = name === 'manifest.json' && manifestData ? manifestData : readFileSync(full)
    return { name, data }
  })

  if (!entries.some(e => e.name === 'manifest.json')) {
    throw new Error('manifest.json missing from package')
  }

  const filename = target === 'firefox'
    ? `MarginFold-firefox-v${version}.zip`
    : `MarginFold-v${version}.zip`
  const outPath = join(DIST_DIR, filename)
  const zip = createZip(entries)
  writeFileSync(outPath, zip)
  console.log(`Built dist/${filename} (${entries.length} files, ${zip.length} bytes)`)
}

const argIdx = process.argv.indexOf('--target')
const requested = argIdx >= 0 ? process.argv[argIdx + 1] : 'all'
if (!['all', 'chromium', 'firefox'].includes(requested)) {
  console.error(`Unknown target "${requested}". Use: chromium, firefox, or all.`)
  process.exit(1)
}

const baseManifest = JSON.parse(readFileSync(join(EXT_DIR, 'manifest.json'), 'utf8'))
verifyVersions(baseManifest)
const files = collectFiles(EXT_DIR)
mkdirSync(DIST_DIR, { recursive: true })

const targets = requested === 'all' ? ['chromium', 'firefox'] : [requested]
for (const target of targets) buildTarget(target, baseManifest, files)
