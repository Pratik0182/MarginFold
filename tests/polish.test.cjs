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
window.__writes = []
window.__messages = []
Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { window.__copied.push(t) } } })
window.__db = {
  'branch:/c/one': [
    { id: 'b1', parent: null, title: '', quote: 'Blocks needed: \\\\(\\\\left\\\\lceil \\\\frac{\\\\text{File Size}}{\\\\text{Block Size}} \\\\right\\\\rceil = \\\\left\\\\lceil \\\\frac{300}{128} \\\\right\\\\rceil = 3\\\\) with a very long paragraph so wrapping regressions are caught immediately.', label: 'Blocks needed: \\\\(\\\\left\\\\lceil \\\\frac{\\\\text{File Size}}{\\\\text{Block Size}} \\\\right\\\\rceil = \\\\left\\\\lceil \\\\frac{300}{128} \\\\right\\\\rceil = 3\\\\) with a very long paragraph so wrapping regressions are caught immediately.', general: false, color: 'mint', folded: false, history: [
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
  runtime: { id: 'polish-test', getURL: p => '/' + p, onMessage: { addListener(fn){ window.__rx = fn } }, sendMessage: async m => { window.__messages.push(m); return { ok: true } } },
  storage: {
    local: {
      get: async k => {
        if (Array.isArray(k)) { const o = {}; for (const x of k) o[x] = window.__db[x]; return o }
        if (typeof k === 'string') return { [k]: window.__db[k] }
        return { ...window.__db }
      },
      set: async o => { window.__writes.push(Object.keys(o)); Object.assign(window.__db, o) }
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
          runtime: { getManifest: () => ({ version: '1.1.1' }) },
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

    // Verify long branch title stays single-line truncated with no horizontal overflow
    const titleFit = await ev(`(() => {
      const nav = panelRoot.querySelector('nav')
      const t = panelRoot.querySelector('.topic')
      const sp = t.querySelector('span')
      const cs = getComputedStyle(sp)
      return {
        h: t.getBoundingClientRect().height,
        whiteSpace: cs.whiteSpace,
        textWrapMode: cs.textWrapMode,
        ellipsis: cs.textOverflow,
        navOverflowX: nav.scrollWidth > nav.clientWidth
      }
    })()`)
    assert.equal(titleFit.whiteSpace, 'nowrap', 'Branch title must stay nowrap')
    assert.equal(titleFit.textWrapMode, 'nowrap', 'text-wrap shorthand must not reset text-wrap-mode')
    assert.equal(titleFit.ellipsis, 'ellipsis')
    assert.ok(titleFit.h <= 46, 'Single-line branch title must stay compact, got height ' + titleFit.h)
    assert.equal(titleFit.navOverflowX, false, 'Sidebar nav must not overflow horizontally')
    console.log('PASS long branch titles truncate to a single line with no horizontal overflow')

    // Verify search-close X button keeps both strokes centered and has >= 32px hit target
    await ev(`panelRoot.querySelector('#search').click()`)
    await sleep(340)
    const findClose = await ev(`(() => {
      const b = panelRoot.querySelector('#find form button')
      const r = b.getBoundingClientRect()
      const bef = getComputedStyle(b, '::before')
      const aft = getComputedStyle(b, '::after')
      return { w: r.width, h: r.height, befPos: bef.position, aftPos: aft.position, aftInset: aft.inset }
    })()`)
    assert.ok(findClose.w >= 32 && findClose.h >= 32, 'Search close button must be >= 32x32')
    assert.equal(findClose.befPos, 'static', 'Search close ::before must remain grid-centered')
    assert.equal(findClose.aftPos, 'static', 'Search close ::after must remain grid-centered')
    await ev(`panelRoot.querySelector('#find form button').click()`)
    await sleep(120)
    console.log('PASS search close X icon strokes stay centered at >= 32px')

    // Copy reply symbol replace morph (default on)
    await ev(`panelRoot.querySelector('.topic').click()`)
    await sleep(180)
    await ev(`panelRoot.querySelector('.copy').click()`)
    await sleep(80)
    assert.equal(await ev(`panelRoot.querySelector('.copy').classList.contains('is-copied')`), true)
    assert.equal(await ev(`panelRoot.querySelector('.copy').textContent`), 'Copied')
    console.log('PASS Copy reply symbol replace morph works by default')

    // Floating popover #tools opens normally (frosted glass, no bottom half sheet, non-overlapping swatches)
    await ev(`panelRoot.querySelector('.more').click()`)
    await sleep(160)
    assert.equal(await ev(`panelRoot.querySelector('#tools').hidden`), false)
    assert.match(await ev(`getComputedStyle(panelRoot.querySelector('#tools')).backdropFilter`), /blur/)
    const swatchCheck = await ev(`(() => {
      const sw = [...panelRoot.querySelectorAll('#tools .swatch')]
      const rects = sw.map(el => el.getBoundingClientRect())
      const inset = getComputedStyle(sw[0], '::after').inset
      let minGap = Infinity
      for (let i = 1; i < rects.length; i++) minGap = Math.min(minGap, rects[i].left - rects[i - 1].right)
      return { inset, minGap }
    })()`)
    assert.equal(swatchCheck.inset, '-3px')
    assert.ok(swatchCheck.minGap >= 6, 'Swatch hit areas must not overlap, gap=' + swatchCheck.minGap)
    const ar = await ev(`(() => { const r = panelRoot.querySelector('aside').getBoundingClientRect(); return { x: Math.max(0, r.left), y: Math.max(0, r.top), width: r.width, height: r.height, scale: 1 } })()`)
    await maybeSnap('default-polish-dark.png', ar)

    // SPA navigation mid-hold cancels hold-to-delete, loads b2, and sends no deletion write for either chat
    await ev(`window.__writes.length = 0; window.__messages.length = 0`)
    await ev(`panelRoot.querySelector('#delete').dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true }))`)
    await sleep(180)
    assert.match(await ev(`panelRoot.querySelector('#delete').textContent`), /Deleting/)
    await ev(`history.pushState(null, '', '/c/two'); document.body.append(document.createElement('span'))`)
    await sleep(1200)
    await ev(`panelRoot.querySelector('#toggle').click()`)
    await sleep(260)
    const navResult = await ev(`({
      ids: [...panelRoot.querySelectorAll('.topic')].map(el => el.dataset.id),
      titles: [...panelRoot.querySelectorAll('.topic span')].map(el => el.childNodes[0]?.textContent || ''),
      writes: window.__writes,
      messages: window.__messages,
      oneIds: window.__db['branch:/c/one'].map(b => b.id),
      twoIds: window.__db['branch:/c/two'].map(b => b.id)
    })`)
    assert.deepEqual(navResult.ids, ['b2'], 'Panel must load /c/two branch b2 after SPA navigation')
    assert.deepEqual(navResult.titles, ['Keep Safe After Nav'], 'Panel must render b2 title after SPA navigation')
    assert.deepEqual(navResult.writes, [], 'No storage writes/deletions may fire after mid-hold navigation')
    assert.deepEqual(navResult.messages, [], 'No unexpected runtime messages may fire after mid-hold navigation')
    assert.deepEqual(navResult.oneIds, ['b1'])
    assert.deepEqual(navResult.twoIds, ['b2'])
    console.log('PASS SPA navigation mid-hold loads b2 and preserves both conversations')

    // Malformed fallback selector + invalid data:image URL + missing turn content do not crash rendering
    await ev(`window.__db['branch:/c/two'] = [
      { id: 'b2', parent: null, title: 'Safe Fallback', quote: 'Beta', label: 'Beta', fallback: 'div[[[invalid', index: 0, offset: 0, color: 'blue', folded: false, history: [
        { role: 'user', content: undefined, images: ['data:image/png;base64,not-valid-base64!!!', 'data:image/png;base64,YQ=='] },
        { role: 'assistant', content: 'Handled.' }
      ]}
    ]`)
    await ev(`window.dispatchEvent(new Event('focus'))`)
    await sleep(220)
    await ev(`panelRoot.querySelector('.topic').click()`)
    await sleep(160)
    const imgCount = await ev(`panelRoot.querySelectorAll('.sent-images img').length`)
    assert.equal(imgCount, 1, 'Invalid non-base64 data:image URL must be filtered out')
    console.log('PASS malformed fallback selector ignored and invalid image data URL filtered')

    // Unsent image attachments prevent focus reload from replacing the live branch
    await ev(`(async () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 8
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      const data = new DataTransfer()
      data.items.add(new File([blob], 'unsent.png', { type: 'image/png' }))
      const f = panelRoot.querySelector('#composer iframe').contentDocument.querySelector('textarea')
      f.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, cancelable: true }))
      for (let i = 0; i < 40 && !panelRoot.querySelector('.attachment-preview img'); i++) {
        await new Promise(r => setTimeout(r, 25))
      }
      window.__db['branch:/c/two'] = [
        { id: 'b2', parent: null, title: 'Mutated From Other Tab', quote: 'Beta', label: 'Beta', index: 0, offset: 0, color: 'blue', folded: false, history: [] }
      ]
      window.dispatchEvent(new Event('focus'))
    })()`)
    await sleep(220)
    const attachGuard = await ev(`({
      previewCount: panelRoot.querySelectorAll('.attachment-preview img').length,
      title: panelRoot.querySelector('.topic span')?.childNodes[0]?.textContent || ''
    })`)
    assert.equal(attachGuard.previewCount, 1, 'Focus reload must keep unsent image preview')
    assert.equal(attachGuard.title, 'Safe Fallback', 'Focus reload must not clobber branch with unsent attachment')
    await ev(`panelRoot.querySelector('.remove-image')?.click()`)
    await sleep(80)
    console.log('PASS focus reload preserves unsent image attachments')

    // Failed final persist after receiving answer surfaces error, preserves question, and keeps queued saves clean
    await ev(`(() => {
      window.__queuedWrites = []
      window.__finalSavePending = false
      let postSeen = false
      let failedOnce = false
      window.chrome.runtime.sendMessage = async m => {
        window.__queuedWrites.push(JSON.parse(JSON.stringify(m)))
        if (postSeen && !failedOnce) {
          failedOnce = true
          window.__finalSavePending = true
          await new Promise(r => setTimeout(r, 120))
          return { ok: false, error: 'Quota exceeded' }
        }
        return { ok: true }
      }
      window.chrome.runtime.connect = () => {
        let onMsg
        return {
          onDisconnect: { addListener(){} },
          onMessage: { addListener(fn){ onMsg = fn } },
          disconnect(){},
          postMessage(){
            postSeen = true
            setTimeout(() => {
              onMsg?.({ chunk: 'Generated reply' })
              onMsg?.({ done: true })
            }, 30)
          }
        }
      }
      const f = panelRoot.querySelector('#composer iframe').contentDocument.querySelector('textarea')
      f.value = 'Keep this question on save error'
      f.dispatchEvent(new Event('input'))
      panelRoot.querySelector('#composer form').requestSubmit()
    })()`)
    // Wait until ask()'s final save is actively in flight, then queue a pin mutation
    await ev(`(async () => {
      for (let i = 0; i < 40 && !window.__finalSavePending; i++) await new Promise(r => setTimeout(r, 10))
      if (!window.__finalSavePending) throw Error('Expected final save to enter pending state')
      panelRoot.querySelector('.more')?.click()
      panelRoot.querySelector('#tools #pin')?.click()
    })()`)
    await sleep(360)
    const saveErrText = await ev(`panelRoot.querySelector('.error')?.textContent || ''`)
    assert.match(saveErrText, /saving locally failed/i, 'Final save failure must surface a visible branch error')
    const restoredVal = await ev(`panelRoot.querySelector('#composer iframe')?.contentDocument?.querySelector('textarea')?.value || ''`)
    assert.equal(restoredVal, 'Keep this question on save error', 'Unsaved question must remain editable after failed save')
    const queuedAppends = await ev(`(() => {
      const last = window.__queuedWrites.at(-1)?.save?.changes?.[0]
      return { pinned: last?.fields?.pinned, appendLen: last?.append?.length || 0 }
    })()`)
    assert.equal(queuedAppends.pinned, true, 'Queued pin action should succeed after rollback')
    assert.equal(queuedAppends.appendLen, 0, 'Queued save after failed reply must not persist rolled-back turns')
    console.log('PASS final save failure surfaces error, preserves question, and prevents ghost turns in queued saves')

    assert.deepEqual(errors, [], 'Runtime errors: ' + errors.join(' | '))
    assert.deepEqual(warnings, [], 'Runtime warnings: ' + warnings.join(' | '))
    console.log('ALL SURFACE POLISH & REGRESSION CHECKS PASSED (0 errors, 0 warnings)')
  } finally {
    chrome.kill()
    srv.close()
  }
}

run().catch(e => { console.error(e); process.exit(1) })
