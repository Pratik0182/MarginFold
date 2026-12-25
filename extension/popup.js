(() => {
  const CHATGPT_PREFIX = 'https://chatgpt.com/'
  const THEME_KEY = 'mfTheme'
  const POLISH_KEY = 'mfPolish'

  const $ = id => document.getElementById(id)
  const manifest = chrome.runtime.getManifest?.()
  if (manifest?.version) $('version').textContent = 'v' + manifest.version

  let activeTabId = null
  const systemTheme = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  let theme = systemTheme()
  let polish = false
  let pillAnim = null
  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  function showNote(message) {
    const note = $('statusNote')
    if (!message) {
      note.hidden = true
      note.textContent = ''
      return
    }
    note.textContent = message
    note.hidden = false
  }

  function setToggleLabel(isOpen) {
    const open = Boolean(isOpen)
    $('toggleLabel').textContent = open ? 'Close Sidebar' : 'Open Sidebar'
    $('toggleArrow').setAttribute('d', open ? 'm13 9 3 3-3 3' : 'm15 9-3 3 3 3')
  }

  // Tab pill glide: measures target inside padding-box, stretches slightly in transit,
  // and glides with a deliberate custom ease-in-out curve (interruptible on rapid clicks).
  function positionPill(targetBtn, animate) {
    const track = $('themeSwitch')
    const thumb = $('pillThumb')
    if (!track || !thumb || !targetBtn) return
    const tr = track.getBoundingClientRect()
    const br = targetBtn.getBoundingClientRect()
    if (!tr.width || !br.width) return

    const borderX = track.clientLeft || 0
    const toX = br.left - tr.left - borderX
    const toW = br.width

    if (!animate || reducedMotion() || !thumb.animate) {
      pillAnim?.cancel()
      track.style.setProperty('--pill-x', `${toX}px`)
      track.style.setProperty('--pill-w', `${toW}px`)
      return
    }

    const curR = thumb.getBoundingClientRect()
    const fromX = curR.left - tr.left - borderX
    const fromW = curR.width || toW
    const delta = toX - fromX
    const extra = Math.min(18, Math.abs(delta) * 0.28)
    const dir = delta >= 0 ? 1 : -1
    const midX = fromX + delta * 0.42 - (dir === 1 ? 0 : extra)
    const midW = (fromW + toW) * 0.5 + extra

    pillAnim?.cancel()
    track.style.setProperty('--pill-x', `${toX}px`)
    track.style.setProperty('--pill-w', `${toW}px`)
    pillAnim = thumb.animate([
      { transform: `translateX(${fromX}px)`, width: `${fromW}px`, offset: 0 },
      { transform: `translateX(${midX}px)`, width: `${midW}px`, offset: 0.36 },
      { transform: `translateX(${toX}px)`, width: `${toW}px`, offset: 1 }
    ], {
      duration: 480,
      easing: 'cubic-bezier(0.77, 0, 0.175, 1)'
    })
  }

  function applyTheme(next, animate = false) {
    theme = next === 'light' ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    const meta = $('colorSchemeMeta')
    if (meta) meta.setAttribute('content', theme)
    $('themeSwitch').dataset.mode = theme
    $('modeLight').setAttribute('aria-pressed', String(theme === 'light'))
    $('modeDark').setAttribute('aria-pressed', String(theme === 'dark'))
    $('themeHint').textContent = theme === 'dark' ? 'Dark mode' : 'Light mode'
    positionPill(theme === 'dark' ? $('modeDark') : $('modeLight'), animate)
  }

  async function setTheme(next) {
    const normalized = next === 'light' ? 'light' : 'dark'
    const changed = normalized !== theme
    applyTheme(normalized, changed)
    try {
      await chrome.storage?.local?.set({ [THEME_KEY]: theme })
    } catch {
      // Storage write failed; keep UI reflective of attempt.
    }
    if (activeTabId !== null) {
      chrome.tabs.sendMessage(activeTabId, { action: 'setTheme', theme }).catch(() => {})
    }
  }

  function applyPolish(enabled) {
    polish = Boolean(enabled)
    if (polish) document.documentElement.dataset.polish = 'apple'
    else delete document.documentElement.dataset.polish
    const btn = $('polishToggle')
    if (btn) btn.setAttribute('aria-checked', String(polish))
    const hint = $('polishHint')
    if (hint) hint.textContent = polish ? 'Squircle, glass & polish' : 'Standard v1.1 UI'
  }

  async function setPolish(enabled) {
    applyPolish(enabled)
    try {
      await chrome.storage?.local?.set({ [POLISH_KEY]: polish })
    } catch {
      // Storage write failed; keep UI reflective of attempt.
    }
    if (activeTabId !== null) {
      chrome.tabs.sendMessage(activeTabId, { action: 'setPolish', enabled: polish }).catch(() => {})
    }
  }

  async function sendToTab(payload) {
    if (activeTabId === null) return null
    try {
      return await chrome.tabs.sendMessage(activeTabId, payload)
    } catch {
      showNote('Refresh this ChatGPT tab to reconnect MarginFold.')
      return null
    }
  }

  async function init() {
    let onChatGPT = false

    try {
      const saved = await chrome.storage?.local?.get([THEME_KEY, POLISH_KEY])
      const val = saved?.[THEME_KEY]
      applyTheme(val === 'light' || val === 'dark' ? val : systemTheme(), false)
      applyPolish(Boolean(saved?.[POLISH_KEY]))
    } catch {
      applyTheme(systemTheme(), false)
      applyPolish(false)
    }

    // Re-align pill cleanly after bundled fonts settle.
    document.fonts?.ready?.then(() => positionPill(theme === 'dark' ? $('modeDark') : $('modeLight'), false))

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tab?.id && tab.url?.startsWith(CHATGPT_PREFIX)) {
        activeTabId = tab.id
        onChatGPT = true
      }
    } catch {
      // Tab info unavailable; fall back to non-ChatGPT launcher.
    }

    if (onChatGPT) {
      $('toggleBtn').hidden = false
      $('quickRow').hidden = false
      $('openChatBtn').hidden = true
      const status = await chrome.tabs.sendMessage(activeTabId, { action: 'status' }).catch(() => null)
      if (status) {
        setToggleLabel(status.open)
      } else {
        showNote('Refresh this ChatGPT tab to connect MarginFold.')
      }
    } else {
      $('toggleBtn').hidden = true
      $('quickRow').hidden = true
      $('openChatBtn').hidden = false
    }

    $('modeLight').addEventListener('click', () => setTheme('light'))
    $('modeDark').addEventListener('click', () => setTheme('dark'))
    $('polishToggle').addEventListener('click', () => setPolish(!polish))

    $('toggleBtn').addEventListener('click', async () => {
      const res = await sendToTab({ toggle: true })
      if (res !== null) window.close()
    })

    $('newBtn').addEventListener('click', async () => {
      const res = await sendToTab({ action: 'new' })
      if (res !== null) window.close()
    })

    $('searchBtn').addEventListener('click', async () => {
      const res = await sendToTab({ action: 'search' })
      if (res !== null) window.close()
    })
  }

  init()
})()
