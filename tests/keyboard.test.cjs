const {spawn}=require('node:child_process')
const {mkdtempSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const chrome=spawn(process.env.BRANCH_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe',[
 '--headless','--allow-file-access-from-files','--no-first-run','--disable-background-networking','--no-default-browser-check','--disable-gpu',
 '--user-data-dir='+mkdtempSync(join(tmpdir(),'branch-ui-')),'--remote-debugging-pipe'
],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']})
let next=0,buffer='',sessionId
const pending=new Map()
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
 const items=(buffer+chunk).split('\0')
 buffer=items.pop()
 for(const item of items){
  const msg=JSON.parse(item)
  if(pending.has(msg.id)){pending.get(msg.id)(msg);pending.delete(msg.id)}
 }
})
function call(method,params={}){
 const id=++next
 return new Promise((resolve,reject)=>{
  pending.set(id,msg=>msg.error?reject(Error(msg.error.message)):resolve(msg.result))
  chrome.stdio[3].write(JSON.stringify({id,sessionId,method,params})+'\0')
 })
}
async function evaluate(expression){
 const data=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
 if(data.exceptionDetails) throw Error(data.exceptionDetails.exception.description)
 return data.result.value
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function key(k,shift=false){
 const enter=k==='Enter'
 const event={key:k,code:enter?'Enter':'Key'+k.toUpperCase(),windowsVirtualKeyCode:enter?13:k.toUpperCase().charCodeAt(0),modifiers:shift?8:0}
 await call('Input.dispatchKeyEvent',{type:'keyDown',...event,text:enter?'\r':k})
 await call('Input.dispatchKeyEvent',{type:'keyUp',...event})
}
async function test(){
 const {targetId}=await call('Target.createTarget',{url:'about:blank'})
 sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await call('Page.navigate',{url:pathToFileURL(join(__dirname,'keyboard.html')).href})
 for(let n=0;n<60;n++){
  await sleep(100)
  if(await evaluate('typeof start==="function"')) break
 }
 {
  await call('Emulation.setDeviceMetricsOverride',{width:950,height:910,deviceScaleFactor:1,mobile:false})
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]})
 }
 const launcherY=await evaluate("(()=>{const r=panel.querySelector('#toggle').getBoundingClientRect();return r.top+r.height/2})()")
 await evaluate('start()')
 const headerY=await evaluate("(()=>{const r=panel.querySelector('header img').getBoundingClientRect();return r.top+r.height/2})()")
 assert.equal(launcherY,headerY)
 await sleep(280)
 const pos=await evaluate('(()=>{const r=(panel.querySelector("iframe")||field()).getBoundingClientRect();return {x:r.left+35,y:r.top+20}})()')
 for(const type of ['mousePressed','mouseReleased']) await call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...pos})
 for(const k of 'why') await key(k)
 assert.equal(await evaluate('field().value'),'why')
 await key('Enter',true)
 await key('a')
 assert.equal(await evaluate('field().value'),'why\na')
 await key('Enter')
 await sleep(200)
 assert.equal(await evaluate('calls.length'),1)
 assert.equal(await evaluate('document.getElementById("main").value'),'Original draft')
 await evaluate("panel.querySelector('.assistant').textContent='The Rf value measures separation.'")
 await sleep(220)
 assert.equal(await evaluate("Array.from(document.fonts).filter(f=>f.family.includes('Branch ') && f.status==='loaded').length"),3)
 assert.equal(await evaluate("field().ownerDocument.fonts.check('13px \"Branch Recursive\"')"),true)
 const coords=await evaluate(`(()=>{
   const r=new Range(), text=panel.querySelector('.assistant').firstChild
   r.setStart(text,4);r.setEnd(text,12)
   const box=r.getBoundingClientRect()
   return [box.left,box.right,box.top+box.height/2]
 })()`)
 const [left,right,y]=coords
 for(const [type,x] of [['mousePressed',left],['mouseMoved',left+10],['mouseMoved',right],['mouseReleased',right]])
  await call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1})
 await sleep(150)
 assert.equal(await evaluate("panel.getSelection().toString()"),'Rf value')
 assert.equal(await evaluate("panel.querySelectorAll('#selectionBar .swatch').length"),4)
 const target=await evaluate(`(()=>{const b=panel.querySelector('#reply'),r=b.getBoundingClientRect()
   const x=r.left+r.width/2,y=r.top+r.height/2
   return {x,y,visible:!b.hidden && panel.elementFromPoint(x,y)===b}})()`)
 assert.ok(target.visible,'Reply button is missing or covered')
 for(const type of ['mousePressed','mouseReleased'])
  await call('Input.dispatchMouseEvent',{type,x:target.x,y:target.y,button:'left',clickCount:1})
 await sleep(200)
 assert.equal(await evaluate("panel.querySelector('.children blockquote em')?.textContent"),'Rf value')
 console.log('PASS drag-select Rf value and click Reply')
 assert.equal(await evaluate("getComputedStyle(field(),'::placeholder').fontWeight"),'400')
 assert.equal(await evaluate("getComputedStyle(field()).fontWeight"),'400')
 assert.ok(await evaluate("Array.from(field().ownerDocument.fonts).some(f=>f.family.includes('Recursive') && f.status==='loaded')"))
 await evaluate("panel.querySelector('.topic[aria-expanded=true]').nextElementSibling.click();panel.querySelector('#tools [data-color=blue]').click()")
 assert.equal(await evaluate("panel.querySelector('.topic[aria-expanded=true]').closest('.card').dataset.color"),'blue')
 await evaluate("panel.querySelector('#close').click()")
 assert.ok(await evaluate("panel.querySelector('aside').inert"))
 await sleep(240)
 assert.ok(await evaluate("panel.querySelector('aside').hidden"))
 assert.equal(await evaluate("panel.querySelector('#toggle').getAttribute('aria-label')"),'Open sidebar')
 await evaluate("panel.querySelector('#toggle').click()")
 for(let n=0;n<14;n++){
  await evaluate("field().value='Follow up'")
  await evaluate("panel.querySelector('#composer form').requestSubmit()")
  await sleep(230)
  await evaluate("panel.querySelector('.replyTo').click()")
  assert.equal(await evaluate("panel.querySelectorAll('.children').length"),n+2)
 }
 await sleep(260)
 await evaluate("panel.querySelector('.topic[aria-expanded=true]').nextElementSibling.click()")
 assert.equal(await evaluate("panel.querySelectorAll('#tools svg').length"),3)
 await evaluate("panel.querySelector('#up').click();panel.querySelector('.replyTo').click()")
 assert.equal(await evaluate("panel.querySelector('.topic[aria-expanded=true]').closest('.childBody').children.length"),2)
 console.log('PASS fifteen nested levels, sibling replies, composer styles and menu icons')
 await call('Page.navigate',{url:pathToFileURL(join(__dirname,'keyboard.html')).href+'?restore'})
 await sleep(350)
 await evaluate("start();for(let i=0;i<5;i++)panel.querySelector('#new').click()")
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),2)
 await evaluate("panel.querySelector('#close').click();panel.querySelector('#toggle').click()")
 await sleep(270)
 assert.ok(await evaluate("!panel.querySelector('aside').hidden && !panel.querySelector('aside').inert"))
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),1)
 await evaluate("panel.querySelector('#new').click();field().value='saved draft';field().dispatchEvent(new Event('input'))")
 await sleep(220)
 await call('Page.reload')
 await sleep(450)
 await evaluate("panel.querySelector('#toggle').click();panel.querySelectorAll('.topic')[1].click()")
 assert.equal(await evaluate("field().value"),'saved draft')
 await evaluate(`(()=>{
   panel.querySelector('#new').click()
   const send=chrome.runtime.sendMessage
   let fail=true
   chrome.runtime.sendMessage=async msg=>{
     if(msg.save && fail){fail=false;return {error:'Simulated write failure'}}
     return send(msg)
   }
   for(const value of ['first try','saved after retry']){
     field().value=value
     field().dispatchEvent(new Event('input'))
   }
 })()`)
 await sleep(220)
 assert.ok(await evaluate("demo['branch:'+location.pathname].some(b=>b.draft==='saved after retry')"))
 console.log('PASS blank New reuse and draft restoration after reload')
 if(process.env.PREVIEW) {
  const snap=async (name,height=845)=>{
   await sleep(220)
   const image=await call('Page.captureScreenshot',{clip:{x:590,y:60,width:356,height,scale:1}})
   require('fs').writeFileSync(process.env.TEMP+'/branch-'+name+'.png',Buffer.from(image.data,'base64'))
  }
  await call('Page.navigate',{url:pathToFileURL(join(__dirname,'keyboard.html')).href+'?tree'})
  await sleep(350)
  await evaluate("panel.querySelector('#toggle').click();panel.querySelector('.topic').click()")
  assert.ok(await evaluate("panel.querySelector('.topic[aria-expanded=true] em')?.textContent.includes('Chromatography')"))
  assert.equal((await evaluate("panel.querySelector('mfrac mtext')?.textContent")).replaceAll('\u00a0',' '),'Distance travelled by component')
  assert.equal(await evaluate("panel.querySelector('.assistant h3')?.textContent"),'What Rf Means')
  assert.equal(await evaluate("panel.querySelector('.assistant strong')?.textContent"),'Retention Factor (Rf)')
  assert.equal(await evaluate("panel.querySelectorAll('.assistant mark').length"),2)
  await evaluate("panel.querySelector('article').scrollTop=0")
  await snap('main')
  await evaluate("panel.querySelector('.fold').click();panel.querySelector('#close').click()")
  await snap('rail')
  await evaluate("panel.querySelector('#railSearch').click()")
  for(const k of 'worked') await key(k)
  await snap('search',320)
  assert.equal(await evaluate("panel.querySelectorAll('#results button').length"),1)
  await key('Enter')
  assert.equal(await evaluate("panel.querySelector('.topic[aria-expanded=true]').title"),'Worked example')
  assert.ok(await evaluate("!panel.querySelector('.children').inert"))
  await evaluate("panel.querySelector('.topic').click()")
  console.log('PASS search inside collapsed tree')
  await evaluate("field().focus()")
  for(const k of 'how does this work') await key(k)
  await snap('draft')
  await evaluate("panel.querySelector('.topic').click()")
  await sleep(200)
  assert.ok(await evaluate("panel.querySelector('.topic em')?.textContent.includes('Chromatography')"))
  await evaluate("panel.querySelector('.topic').click()")
  await sleep(210)
  await evaluate("panel.querySelector('.more').click()")
  await snap('menu')
  await evaluate("panel.querySelector('.more').click()")
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'}]})
  await snap('light')
 }
 console.log('PASS click, trusted keystrokes, multiline, submit once, original draft preserved')
 await call('Page.navigate',{url:pathToFileURL(join(__dirname,'keyboard.html')).href+'?tree'})
 for(let n=0;n<40;n++){
  await sleep(100)
  if(await evaluate("typeof panel!=='undefined' && panel && Object.keys(demo).length && !panel.querySelector('#rail').hidden")) break
 }
 await evaluate("panel.querySelector('#toggle').click()")
 assert.ok(await evaluate("panel.querySelectorAll('.topic').length>0 && !panel.activeElement?.matches('iframe')"))
 await evaluate(`(()=>{
   panel.querySelector('#close').click()
   window.failures=[]
   window.reads=0
   window.addEventListener('unhandledrejection',e=>failures.push(String(e.reason)))
   chrome.storage.local.get=async()=>{reads++;throw Error('Extension context invalidated.')}
   window.dispatchEvent(new Event('focus'))
 })()`)
 await sleep(100)
 await evaluate("window.dispatchEvent(new Event('focus'))")
 await sleep(100)
 assert.deepEqual(await evaluate('[reads,failures]'),[1,[]])
 console.log('PASS invalidated extension stops storage reads on focus')
 await call('Page.navigate',{url:pathToFileURL(join(__dirname,'test.html')).href})
 let result
 for(let n=0;n<100;n++){
  await sleep(100)
  result=await evaluate("document.querySelector('output')?.textContent")
  if(/PASS|FAIL/.test(result)) break
 }
 assert.equal(result,'PASS')
 console.log('PASS branch tree')
}
const timer=setTimeout(()=>{console.error('Browser timed out');chrome.kill();process.exitCode=1},35000)
test().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{clearTimeout(timer);chrome.kill()})


