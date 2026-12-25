const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const http = require('node:http')
const os = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const extDir = path.resolve(__dirname, '../extension')
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.html': 'text/html' }
const chromePath = process.env.BRANCH_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const snapDir = process.env.POLISH_SNAPS || ''

const pageHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="color-scheme" content="dark">
<link rel="stylesheet" href="/anchors.css">
<style>
  body { margin:0; padding:48px; background:#0f171a; color:#e6eff3; font:400 16px/1.6 "Segoe UI", Arial, sans-serif; }
  article { max-width:700px; }
</style></head><body>
<main><article data-message-author-role="assistant">
  <h2>Baking a crisp loaf</h2>
  <p>Steam delays crust formation so the loaf can expand fully during oven spring.</p>
</article></main>
<script>
window.panelRoot = null
const attach = Element.prototype.attachShadow
Element.prototype.attachShadow = function(o){ return window.panelRoot = attach.call(this, o) }
window.__copied = []
Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.__copied.push(t) } } })
window.__db = {
  'branch:/c/one': [
    { id: 'b1', parent: null, title: 'Steam delays crust formation', quote: 'Steam delays crust formation', label: 'Steam delays crust formation', general: false, color: 'mint', folded: false, history: [
      { role: 'user', content: 'Why steam?' },
      { role: 'assistant', content: 'Steam keeps the surface flexible while rising.' }
    ]}
  ],
  'branch:/c/two': [
    { id: 'b2', parent: null, title: 'Keep Safe After Nav', quote: 'Beta', label: 'Beta', general: false, color: 'blue', folded: false, history: [
      { role: 'user', content: 'Hi' },
      { role: 'assistant', content: 'Still here.' }
    ]}
  ]
}
window.chrome = {
  runtime: { id: 'polish-test', getURL: p => '/' + p, onMessage: { addListener(fn){ window.__rx = fn } }, sendMessage: async () => ({ ok: true }) },
  storage: {
    local: {
      get: async k => {
        if (Array.isArray(k)) { const o = {}; for (const x of k) o[x] = window.__db[x]; return o }
        if (typeof k === 'string') return { [k]: window.__db[k] }
        return { ...window.__db }
      },
      set: async o => Object.assign(window.__db, o)
    },
    onChanged: { addListener(){} }
  }
}
</script>
<script src="/vendor/markdown-it.min.js"></script>
<script src="/vendor/katex.min.js"></script>
<script src="/content.js"></script>
</body></html>`

async function run() {
  const srv = http.createServer((req, res) => {
    const p = req.url.split('?')[0]
    if (p === '/favicon.ico') { res.writeHead(204); return res.end() }
    if (p === '/c/one' || p === '/c/two') {
      res.writeHead(200, { 'content-type': 'text/html' })
      return res.end(pageHtml)
    }
    const fp = path.join(extDir, p.slice(1))
    if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
      res.writeHead(200, { 'content-type': mime[path.extname(fp)] || 'application/octet-stream' })
      return fs.createReadStream(fp).pipe(res)
    }
    res.writeHead(404); res.end()
  })
  await new Promise(r => srv.listen(0, '127.0.0.1', r))
  const port = srv.address().port

  const chrome = spawn(chromePath, [
    '--headless', '--no-first-run', '--disable-background-networking', '--no-default-browser-check', '--disable-gpu',
    '--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'mf-pol-')), '--remote-debugging-pipe'
  ], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] })

  let next = 0, buf = '', sid
  const pend = new Map(), errors = [], warnings = []
  chrome.stdio[4].setEncoding('utf8').on('data', chunk => {
    const items = (buf + chunk).split('\0'); buf = items.pop()
    for (const item of items) {
      if (!item) continue
      const msg = JSON.parse(item)
      if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails?.exception?.description || 'err')
      if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errors.push(msg.params.entry.text)
      if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'warning') warnings.push(msg.params.entry.text)
      if (pend.has(msg.id)) { pend.get(msg.id)(msg); pend.delete(msg.id) }
    }
  })
  const call = (method, params = {}, useSession = true) => new Promise((res, rej) => {
    const id = ++next
    pend.set(id, m => m.error ? rej(Error(m.error.message)) : res(m.result))
    chrome.stdio[3].write(JSON.stringify(useSession && sid ? { id, sessionId: sid, method, params } : { id, method, params }) + '\0')
  })
  const ev = async expr => {
    const r = await call('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception.description)
    return r.result.value
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const maybeSnap = async (name, clip) => {
    if (!snapDir) return
    fs.mkdirSync(snapDir, { recursive: true })
    const s = await call('Page.captureScreenshot', { format: 'png', ...(clip ? { clip } : {}) })
    fs.writeFileSync(path.join(snapDir, name), Buffer.from(s.data, 'base64'))
  }

  try {
    const { targetInfos } = await call('Target.getTargets', {}, false)
    sid = (await call('Target.attachToTarget', { targetId: targetInfos.find(t => t.type === 'page').targetId, flatten: true }, false)).sessionId
    await call('Page.enable'); await call('Runtime.enable'); await call('Log.enable')

    // 1. Popup has no experimental UI toggle and Theme switch still persists
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] })
    await call('Emulation.setDeviceMetricsOverride', { width: 304, height: 380, deviceScaleFactor: 2, mobile: false })
    await call('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__saved = {}; window.__sent = [];
        window.chrome = {
          runtime: { getManifest: () => ({ version: '1.1.0' }) },
          storage: { local: {
            get: async k => {
              if (Array.isArray(k)) { const o = {}; for (const x of k) o[x] = window.__saved[x]; return o }
              if (typeof k === 'string') return { [k]: window.__saved[k] }
              return { ...window.__saved }
            },
            set: async o => Object.assign(window.__saved, o)
          }},
          tabs: {
            query: async () => [{ id: 7, url: 'https://chatgpt.com/c/one' }],
            sendMessage: async (id, m) => { window.__sent.push([id, m]); return m.action === 'status' ? { open: false, theme: 'dark' } : { ok: true } }
          }
        };
      `
    })
    await call('Page.navigate', { url: pathToFileURL(path.join(extDir, 'popup.html')).href })
    await sleep(250); await ev('document.fonts.ready'); await sleep(60)
    assert.equal(await ev(`document.getElementById('polishToggle')`), null, 'Experimental toggle must be removed from popup')
    await ev(`document.getElementById('modeLight').click()`)
    await sleep(220)
    const tState = await ev(`({ theme: document.documentElement.dataset.theme, saved: window.__saved.mfTheme, sent: window.__sent.at(-1) })`)
    assert.equal(tState.theme, 'light')
    assert.equal(tState.saved, 'light')
    assert.deepEqual(tState.sent, [7, { action: 'setTheme', theme: 'light' }])
    console.log('PASS popup has no extra UI toggle and Theme switch persists')

    // 2. Sidebar default surface polish checks + #close tooltip regression
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 760, deviceScaleFactor: 1.5, mobile: false })
    await call('Page.navigate', { url: `http://127.0.0.1:${port}/c/one` })
    for (let i = 0; i < 40; i++) { await sleep(50); if (await ev('Boolean(window.panelRoot && panelRoot.querySelector("#toggle"))')) break }
    await sleep(200); await ev('document.fonts.ready')
    await ev(`panelRoot.querySelector('#toggle').click()`)
    await sleep(320)
    assert.equal(await ev(`document.querySelector('branch-panel').dataset.polish`), undefined)
    assert.match(await ev(`getComputedStyle(panelRoot.querySelector('aside')).backdropFilter`), /blur/)
    assert.equal(await ev(`panelRoot.querySelector('#sheetScrim')`), null, 'Bottom half sheet scrim must be removed')

    // Verify #close::after tooltip is intact (NOT overwritten with empty white square!)
    const closeAfter = await ev(`getComputedStyle(panelRoot.querySelector('#close'), '::after').content`)
    assert.match(closeAfter, /Close sidebar/, '#close tooltip must stay intact, got: ' + closeAfter)
    console.log('PASS #close tooltip intact (no blank white square)')

    // Copy reply symbol replace morph (default on)
    await ev(`panelRoot.querySelector('.topic').click()`)
    await sleep(180)
    await ev(`panelRoot.querySelector('.copy').click()`)
    await sleep(80)
    assert.equal(await ev(`panelRoot.querySelector('.copy').classList.contains('is-copied')`), true)
    assert.equal(await ev(`panelRoot.querySelector('.copy').textContent`), 'Copied')
    console.log('PASS Copy reply symbol replace morph works by default')

    // Floating popover #tools opens normally (frosted glass, no bottom half sheet)
    await ev(`panelRoot.querySelector('.more').click()`)
    await sleep(160)
    assert.equal(await ev(`panelRoot.querySelector('#tools').hidden`), false)
    assert.match(await ev(`getComputedStyle(panelRoot.querySelector('#tools')).backdropFilter`), /blur/)
    const ar = await ev(`(() => { const r = panelRoot.querySelector('aside').getBoundingClientRect(); return { x: Math.max(0, r.left), y: Math.max(0, r.top), width: r.width, height: r.height, scale: 1 } })()`)
    await maybeSnap('default-polish-dark.png', ar)

    // SPA navigation mid-hold cancels hold-to-delete cleanly
    await ev(`panelRoot.querySelector('#delete').dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true }))`)
    await sleep(180)
    assert.match(await ev(`panelRoot.querySelector('#delete').textContent`), /Deleting/)
    await ev(`history.pushState(null, '', '/c/two'); document.body.append(document.createElement('span'))`)
    await sleep(1200)
    assert.equal(await ev(`window.__db['branch:/c/two'].length`), 1)
    console.log('PASS SPA navigation mid-hold preserves /c/two branch')

    assert.deepEqual(errors, [], 'Runtime errors: ' + errors.join(' | '))
    assert.deepEqual(warnings, [], 'Runtime warnings: ' + warnings.join(' | '))
    console.log('ALL SURFACE POLISH & REGRESSION CHECKS PASSED (0 errors, 0 warnings)')
  } finally {
    chrome.kill()
    srv.close()
  }
}

run().catch(e => { console.error(e); process.exit(1) })
