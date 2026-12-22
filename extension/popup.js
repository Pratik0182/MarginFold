(() => {
  const CHATGPT_PREFIX = 'https://chatgpt.com/'
  const LAB_KEY = 'mfLabUi'

  const $ = id => document.getElementById(id)
  const manifest = chrome.runtime.getManifest?.()
  if (manifest?.version) $('version').textContent = 'v' + manifest.version

  let activeTabId = null
  let labUi = false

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

  function applyLabUi(enabled) {
    labUi = Boolean(enabled)
    document.documentElement.dataset.ui = labUi ? 'lab' : 'classic'
    $('pillSwitch').dataset.mode = labUi ? 'lab' : 'classic'
    $('modeClassic').setAttribute('aria-pressed', String(!labUi))
    $('modeLab').setAttribute('aria-pressed', String(labUi))
    $('labToggle').setAttribute('aria-checked', String(labUi))
    $('labHint').textContent = labUi ? 'Experimental transitions active' : 'Stable default UI'
  }

  async function setLabUi(enabled) {
    applyLabUi(enabled)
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
      applyLabUi(Boolean(saved?.[LAB_KEY]))
    } catch {
      applyLabUi(false)
    }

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
    $('labToggle').addEventListener('click', () => setLabUi(!labUi))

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
