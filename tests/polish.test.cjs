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

    // 1. Popup Standard <-> Apple Polish toggle + persistence + message
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] })
    await call('Emulation.setDeviceMetricsOverride', { width: 304, height: 440, deviceScaleFactor: 2, mobile: false })
    await call('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__saved = {}; window.__sent = [];
        window.chrome = {
          runtime: { getManifest: () => ({ version: '1.1.0' }) },
          storage: { local: {
            get: async k => {
              if (Array.isArray(k)) { const o = {}; for (const x of k) o[x] = window.__saved[x]; return o }
              return { ...window.__saved }
            },
            set: async o => Object.assign(window.__saved, o)
          }},
          tabs: {
            query: async () => [{ id: 7, url: 'https://chatgpt.com/c/one' }],
            sendMessage: async (id, m) => { window.__sent.push([id, m]); return m.action === 'status' ? { open: false, theme: 'dark', polish: false } : { ok: true } }
          }
        };
      `
    })
    await call('Page.navigate', { url: pathToFileURL(path.join(extDir, 'popup.html')).href })
    await sleep(250); await ev('document.fonts.ready'); await sleep(60)
    const pOff = await ev(`({ checked: document.getElementById('polishToggle').getAttribute('aria-checked'), attr: document.documentElement.dataset.polish || '', hint: document.getElementById('polishHint').textContent, h: Math.ceil(document.querySelector('.shell').getBoundingClientRect().height), overflowX: document.documentElement.scrollWidth > 304 })`)
    assert.equal(pOff.checked, 'false')
    assert.equal(pOff.attr, '')
    assert.equal(pOff.hint, 'Standard v1.1 UI')
    assert.equal(pOff.overflowX, false)
    await maybeSnap('apple-popup-off.png', { x: 0, y: 0, width: 304, height: pOff.h, scale: 1 })

    await ev(`document.getElementById('polishToggle').click()`)
    await sleep(260)
    const pOn = await ev(`({ checked: document.getElementById('polishToggle').getAttribute('aria-checked'), attr: document.documentElement.dataset.polish, hint: document.getElementById('polishHint').textContent, saved: window.__saved.mfPolish, sent: window.__sent.at(-1) })`)
    assert.equal(pOn.checked, 'true')
    assert.equal(pOn.attr, 'apple')
    assert.equal(pOn.hint, 'Squircle, glass & sheet')
    assert.equal(pOn.saved, true)
    assert.deepEqual(pOn.sent, [7, { action: 'setPolish', enabled: true }])
    await maybeSnap('apple-popup-on.png', { x: 0, y: 0, width: 304, height: pOff.h, scale: 1 })
    console.log('PASS popup Standard <-> Apple Polish toggle + persistence + live message')

    // 2. Sidebar Standard isolation vs Apple Polish features + SPA nav hold-to-delete regression
    await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 760, deviceScaleFactor: 1.5, mobile: false })
    await call('Page.navigate', { url: `http://127.0.0.1:${port}/c/one` })
    for (let i = 0; i < 40; i++) { await sleep(50); if (await ev('Boolean(window.panelRoot && panelRoot.querySelector("#toggle"))')) break }
    await sleep(200); await ev('document.fonts.ready')

    // Standard mode check: no data-polish, scrim stays hidden when tools open
    assert.equal(await ev(`document.querySelector('branch-panel').dataset.polish || ''`), '')
    await ev(`panelRoot.querySelector('#toggle').click()`)
    await sleep(320)
    await ev(`panelRoot.querySelector('.more').click()`)
    await sleep(100)
    assert.equal(await ev(`panelRoot.querySelector('#sheetScrim').hidden`), true, 'Standard mode must not show half-sheet scrim')
    await ev(`panelRoot.querySelector('.more').click()`)
    console.log('PASS Standard v1.1 mode untouched (no data-polish, no scrim)')

    // Enable Apple Polish live via message
    await ev(`(() => { let r; window.__rx({ action: 'setPolish', enabled: true }, {}, x => { r = x }); return r })()`)
    await sleep(120)
    assert.equal(await ev(`document.querySelector('branch-panel').dataset.polish`), 'apple')
    assert.match(await ev(`getComputedStyle(panelRoot.querySelector('aside')).backdropFilter`), /blur/)

    // Copy reply symbol replace morph
    await ev(`panelRoot.querySelector('.topic').click()`)
    await sleep(180)
    await ev(`panelRoot.querySelector('.copy').click()`)
    await sleep(80)
    assert.equal(await ev(`panelRoot.querySelector('.copy').classList.contains('is-copied')`), true, 'Copy should add .is-copied morph')
    assert.equal(await ev(`panelRoot.querySelector('.copy').textContent`), 'Copied')
    assert.equal(await ev(`window.__copied.length`), 1)
    console.log('PASS Apple Polish symbol replace on Copy reply')

    // Half sheet opens with scrim & anchored at bottom of aside; scrim tap closes it
    await ev(`panelRoot.querySelector('.more').click()`)
    await sleep(300)
    assert.equal(await ev(`panelRoot.querySelector('#sheetScrim').hidden`), false, 'Apple Polish must show half-sheet scrim')
    assert.equal(await ev(`panelRoot.querySelector('#sheetScrim').classList.contains('open')`), true)
    const ar = await ev(`(() => { const r = panelRoot.querySelector('aside').getBoundingClientRect(); return { x: Math.max(0, r.left), y: Math.max(0, r.top), width: r.width, height: r.height, scale: 1 } })()`)
    await maybeSnap('apple-sheet-dark.png', ar)

    // Light theme + Apple Polish half sheet check
    await ev(`window.__rx({ action: 'setTheme', theme: 'light' }, {}, () => {})`)
    await sleep(100)
    assert.equal(await ev(`document.querySelector('branch-panel').dataset.theme`), 'light')
    await maybeSnap('apple-sheet-light.png', ar)
    await ev(`window.__rx({ action: 'setTheme', theme: 'dark' }, {}, () => {})`)

    // Clicking scrim closes half sheet
    await ev(`panelRoot.querySelector('#sheetScrim').click()`)
    await sleep(80)
    assert.equal(await ev(`panelRoot.querySelector('#tools').hidden`), true)
    assert.equal(await ev(`panelRoot.querySelector('#sheetScrim').hidden`), true)
    console.log('PASS Apple Polish frosted half sheet + Light/Dark + scrim dismiss')

    // SPA navigation mid-hold cancels hold-to-delete and closes sheet/scrim
    await ev(`panelRoot.querySelector('.more').click()`)
    await sleep(80)
    await ev(`panelRoot.querySelector('#delete').dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true }))`)
    await sleep(180)
    assert.match(await ev(`panelRoot.querySelector('#delete').textContent`), /Deleting/)
    await ev(`history.pushState(null, '', '/c/two'); document.body.append(document.createElement('span'))`)
    await sleep(1200)
    assert.equal(await ev(`window.__db['branch:/c/two'].length`), 1, 'SPA nav mid-hold must preserve /c/two branch')
    await ev(`panelRoot.querySelector('#toggle').click()`)
    await sleep(160)
    assert.match(await ev(`panelRoot.querySelector('nav').textContent`), /Keep Safe After Nav/)
    assert.equal(await ev(`panelRoot.querySelector('#sheetScrim').hidden`), true, 'scrim must be closed after nav')
    console.log('PASS SPA navigation mid-hold cancels hold & closes sheet/scrim')

    assert.deepEqual(errors, [], 'Runtime errors: ' + errors.join(' | '))
    assert.deepEqual(warnings, [], 'Runtime warnings: ' + warnings.join(' | '))
    console.log('ALL APPLE POLISH & REGRESSION CHECKS PASSED (0 errors, 0 warnings)')
  } finally {
    chrome.kill()
    srv.close()
  }
}

run().catch(e => { console.error(e); process.exit(1) })
