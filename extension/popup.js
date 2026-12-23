(() => {
  const CHATGPT_PREFIX = 'https://chatgpt.com/'
  const LAB_KEY = 'mfLabUi'

  const $ = id => document.getElementById(id)
  const manifest = chrome.runtime.getManifest?.()
  if (manifest?.version) $('version').textContent = 'v' + manifest.version

  let activeTabId = null
  let labUi = false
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
    const track = $('pillSwitch')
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

  function applyLabUi(enabled, animate = false) {
    labUi = Boolean(enabled)
    document.documentElement.dataset.ui = labUi ? 'lab' : 'classic'
    $('pillSwitch').dataset.mode = labUi ? 'lab' : 'classic'
    $('modeClassic').setAttribute('aria-pressed', String(!labUi))
    $('modeLab').setAttribute('aria-pressed', String(labUi))
    $('labHint').textContent = labUi ? 'Lab transitions' : 'Default UI'
    positionPill(labUi ? $('modeLab') : $('modeClassic'), animate)
  }

  async function setLabUi(enabled) {
    const changed = Boolean(enabled) !== labUi
    applyLabUi(enabled, changed)
    try {
      await chrome.storage?.local?.set({ [LAB_KEY]: labUi })
    } catch {
      // Storage write failed; keep UI reflective of attempt.
    }
    if (activeTabId !== null) {
      chrome.tabs.sendMessage(activeTabId, { action: 'setLabUi', enabled: labUi }).catch(() => {})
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
      const saved = await chrome.storage?.local?.get(LAB_KEY)
      applyLabUi(Boolean(saved?.[LAB_KEY]), false)
    } catch {
      applyLabUi(false, false)
    }

    // Re-align pill cleanly after bundled fonts settle.
    document.fonts?.ready?.then(() => positionPill(labUi ? $('modeLab') : $('modeClassic'), false))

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

    $('modeClassic').addEventListener('click', () => setLabUi(false))
    $('modeLab').addEventListener('click', () => setLabUi(true))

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
