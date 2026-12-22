(() => {
  const CHATGPT_PREFIX = 'https://chatgpt.com/'

  const $ = id => document.getElementById(id)
  const manifest = chrome.runtime.getManifest?.()
  if (manifest?.version) $('version').textContent = 'v' + manifest.version

  let activeTabId = null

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
