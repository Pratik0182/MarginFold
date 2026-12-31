// Run the shipped save handler in browser fixtures, with an isolated storage area.
const ignoreEvent={addListener(){}}
let saveHandler
chrome.action={onClicked:ignoreEvent}
chrome.contextMenus={onClicked:ignoreEvent}
chrome.runtime.onInstalled=chrome.runtime.onConnect=ignoreEvent
const messages=chrome.runtime.onMessage
chrome.runtime.onMessage={addListener(fn){saveHandler=fn}}
const fixtureMessage=chrome.runtime.sendMessage
chrome.runtime.sendMessage=msg=>msg.save ? new Promise(resolve=>{
  saveHandler(msg,{tab:{},frameId:0,url:'https://chatgpt.com'+location.pathname},resolve)
}) : fixtureMessage(msg)
const storage=chrome.storage.local
const readFixture=storage.get
storage.get=async key=>structuredClone(await readFixture(key))

chrome.runtime.getURL=path=>new URL('../extension/'+path,location.href).href
