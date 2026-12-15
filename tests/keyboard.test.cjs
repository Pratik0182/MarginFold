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
async function captureDocumentation(){
 await call('Page.navigate',{url:pathToFileURL(join(__dirname,'keyboard.html')).href})
 await sleep(500)
 const save=async(name,clip)=>{
  await sleep(280)
  const screenshot=await call('Page.captureScreenshot',{clip:{...clip,scale:1}})
  require('fs').writeFileSync(join(tmpdir(),'branch-'+name+'.png'),Buffer.from(screenshot.data,'base64'))
 }
 const store=process.env.STORE_CAPTURE_DIR
 const saveStore=async(name,width=1280,height=800)=>{
  if(!store) return
  await sleep(300)
  const {data}=await call('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width,height,scale:1}})
  require('fs').writeFileSync(join(store,name+'.png'),Buffer.from(data,'base64'))
 }
 if(store){
  await call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
  await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]})
  await evaluate("(()=>{const style=document.createElement('style');style.textContent='article small.source{display:none}';panel.append(style)})()")
 }
 const select=async(selector,quote)=>{
  await sleep(260)
  const [left,right,y]=await evaluate(`(()=>{
   const parent=${selector}, walker=document.createTreeWalker(parent,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
    const text=walker.currentNode, at=text.data.indexOf(${JSON.stringify(quote)})
    if(at<0) continue
    const range=new Range()
    range.setStart(text,at);range.setEnd(text,at+${quote.length})
    const r=range.getBoundingClientRect()
    return [r.left,r.right,r.top+r.height/2]
   }
   throw Error('Sample phrase missing')
  })()`)
  for(const [type,x] of [['mousePressed',left],['mouseMoved',left+10],['mouseMoved',right],['mouseReleased',right]]){
   await call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1})
  }
  await sleep(180)
  assert.ok(await evaluate("!panel.querySelector('#reply').hidden"))
  assert.equal(await evaluate("(panel.getSelection().toString() || getSelection().toString()).trim()"),quote)
 }
 const ask=async(question,reply)=>{
  await evaluate(`fixtureReply=${JSON.stringify(reply)};field().value=${JSON.stringify(question)};panel.querySelector('#composer form').requestSubmit()`)
  for(let n=0;n<30;n++){
   if(await evaluate("!!panel.querySelector('.assistant') && !!field()")) return
   await sleep(80)
  }
  throw Error('Sample branch did not receive a reply')
 }
 await evaluate(`(()=>{
   document.body.style='margin:0;background:#14191d;color:#eef3f4;font:18px/1.55 system-ui'
   document.querySelector('#main').hidden=true
   const main=document.querySelector('main')
   main.style=${JSON.stringify(store?'width:680px;margin:115px 0 0 66px':'width:590px;margin:48px 0 0 28px')}
   main.innerHTML='<p style="margin-left:175px;background:#293941;padding:12px 16px;border-radius:16px">What helps bread develop a crisp crust?</p><article data-message-author-role="assistant"><h2 style="font-size:23px">Baking a crisp loaf</h2><p>Steam delays crust formation so the loaf can expand.</p><p>Once the loaf has risen, vent the steam so the surface can dry and brown.</p></article>'
 })()`)
 const label=async(title,caption)=>evaluate(`(()=>{
  let box=document.querySelector('#store-caption')
  if(!box){
   box=document.createElement('div')
   box.id='store-caption'
   box.style='position:fixed;top:430px;left:66px;width:600px;border-top:1px solid #34534e;padding-top:25px'
   document.body.append(box)
  }
  box.innerHTML='<p style="color:#72daaf;font-size:12px;letter-spacing:.14em">MARGINFOLD</p><h1 style="font:normal 48px Georgia;margin:10px 0"></h1><p style="color:#b9c6c9;font-size:17px;max-width:490px;margin:16px 0"></p>'
  box.querySelector('h1').textContent=${JSON.stringify(title)}
  box.lastElementChild.textContent=${JSON.stringify(caption)}
 })()`)
 if(store) await label('Ask about one passage','Highlight the part you want to explore. MarginFold opens the follow-up beside the original conversation.')
 await select("document.querySelector('article')",'Steam delays crust formation')
 if(store) await saveStore('01-anchored-reply')
 else await save('highlight',{x:15,y:42,width:620,height:300})
 await evaluate("panel.querySelector('#reply').click()")
 await ask('Why does steam help?','Steam keeps the dough surface flexible. That gives the loaf time to expand before the crust sets.')
 await select("panel.querySelector('.assistant')",'surface flexible')
 await evaluate("panel.querySelector('#reply').click()")
 await ask('When should I vent the steam?','Vent once the loaf has expanded.\n\nDry heat helps the crust crisp.')
 await select("panel.querySelector('.assistant')",'Dry heat')
 await evaluate("panel.querySelector('#reply').click()")
 await ask('How do I tell when the crust is done?','Look for a deep golden crust that feels firm.')
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),3)
 await evaluate("panel.querySelector('nav').scrollTop=0")
 if(store){
  await label('Follow the thread','Nested branches keep related follow-ups together and let you return to the exact passage that started them.')
  await saveStore('02-nested-branches')
  await evaluate("panel.querySelector('.replyTo').click();field().value='Could I get the same result in a Dutch oven?';field().dispatchEvent(new Event('input'))")
  await label('Reply in place','Quote an earlier answer and keep the follow-up in the same branch.')
  await saveStore('03-quoted-reply')
  await evaluate("panel.querySelector('#composer [aria-label=\"Clear quoted reply\"]').click()")
  await evaluate(`(async()=>{
   const files=new DataTransfer()
   for(const [i,color] of ['#c78e58','#9a6144','#e1b47c'].entries()){
    const canvas=document.createElement('canvas')
    canvas.width=200;canvas.height=145
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#253135';ctx.fillRect(0,0,200,145)
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(104,82,67,34,-.13,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#f5d0a8';ctx.lineWidth=4
    for(const x of [71,103,135]){ctx.beginPath();ctx.moveTo(x-8,66);ctx.lineTo(x+8,89);ctx.stroke()}
    files.items.add(new File([await new Promise(resolve=>canvas.toBlob(resolve))],'loaf-'+(i+1)+'.png',{type:'image/png'}))
   }
   field().dispatchEvent(new ClipboardEvent('paste',{clipboardData:files,cancelable:true}))
   for(let i=0;i<25 && panel.querySelector('.attachment-list').children.length<3;i++) await new Promise(resolve=>setTimeout(resolve,30))
   if(panel.querySelector('.attachment-list').children.length!==3) throw Error('Three demo attachments did not load')
  })()`)
  await label('Ask about several images','Attach or paste up to four images. Preview and remove each image before sending.')
  await saveStore('04-image-attachments')
  for(let i=0;i<3;i++) await evaluate("panel.querySelector('.remove-image').click()")
  await ask('Look up how steam affects crust.','### Steam and crust\nSteam delays surface drying during oven spring. Later, a dry oven helps the crust crisp.\n\n[Artisan bread baking](https://www.kingarthurbaking.com/blog/2017/02/28/artisan-bread-baking)\n\n**Baker’s percentage**\n$$H=\\frac{m_{water}}{m_{flour}}\\times100\\%$$')
  await label('Look up sources','Ask for a web lookup and open the linked sources. MarginFold renders equations and tables in the reply.')
  await saveStore('05-sources-and-math')
 }
 else await save('branch',{x:590,y:62,width:356,height:550})
 await evaluate("panel.querySelector('#search').click()")
 for(const k of 'crust') await key(k)
 if(store){
  await label('Find a saved branch','Search across your branch titles, questions, and replies.')
  await saveStore('search-demo')
 }else await save('search',{x:590,y:62,width:356,height:380})
 console.log('PASS captured highlighted selection and two levels of nested replies')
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
 assert.equal(await evaluate("panel.querySelector('.attach').getAttribute('aria-label')"),'Attach images')
 assert.equal(await evaluate("panel.querySelector('.send').getAttribute('aria-label')"),'Send question')
 assert.match(await evaluate("panel.querySelector('.ask-data').textContent"),/Kilo.*Exa/)
 assert.notEqual(await evaluate("getComputedStyle(panel.querySelector('.attach')).backgroundColor"),await evaluate("getComputedStyle(panel.querySelector('.send')).backgroundColor"))
 assert.notEqual(await evaluate("getComputedStyle(panel.querySelector('.attach')).color"),await evaluate("getComputedStyle(panel.querySelector('#composer footer button:last-child')).color"))
 const pos=await evaluate('(()=>{const r=(panel.querySelector("iframe")||field()).getBoundingClientRect();return {x:r.left+35,y:r.top+20}})()')
 for(const type of ['mousePressed','mouseReleased']) await call('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,...pos})
 for(const k of 'why') await key(k)
 assert.equal(await evaluate('field().value'),'why')
 await key('Enter',true)
 await key('a')
 assert.equal(await evaluate('field().value'),'why\na')
 await evaluate(`(async()=>{
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=8
  const blob=await new Promise(resolve=>canvas.toBlob(resolve))
  const list=panel.querySelector('.attachment-list')
  const paste=async count=>{
   const data=new DataTransfer()
   for(let n=0;n<count;n++) data.items.add(new File([blob],'sample-'+n+'.png',{type:'image/png'}))
   field().dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,cancelable:true}))
   for(let n=0;n<40 && panel.querySelector('.send').disabled;n++) await new Promise(r=>setTimeout(r,25))
   await Promise.all([...list.querySelectorAll('img')].map(image=>image.decode()))
  }
  await paste(5)
  if(list.children.length!==4 || !panel.querySelector('.attach').disabled) throw Error('Expected to cap uploads at four images')
  const preview=list.firstElementChild
  const name=preview.querySelector('.attachment-name')
  if(getComputedStyle(name).visibility!=='hidden') throw Error('Filename should start hidden')
  preview.querySelector('.remove-image').focus()
  if(name.textContent!=='sample-0.png' || getComputedStyle(name).visibility!=='visible') throw Error('Missing filename on focus')
  if(preview.getBoundingClientRect().width>=panel.querySelector('#composer').clientWidth) throw Error('Thumbnail exceeds composer')
  preview.querySelector('.remove-image').click()
  if(list.children.length!==3 || panel.querySelector('.attach').disabled) throw Error('Image removal did not clear an attachment slot')
  field().focus()
  await paste(1)
 })()`)
 const thumbnail=await evaluate("(()=>{const b=panel.querySelector('.attachment-preview img').getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}})()")
 await call('Input.dispatchMouseEvent',{type:'mouseMoved',...thumbnail})
 assert.equal(await evaluate("getComputedStyle(panel.querySelector('.attachment-name')).visibility"),'visible')
 const legacyEquation='J = Σ_k Σ_{x in C_k} ||x - μ_k||²'
 await evaluate("fixtureReply="+JSON.stringify('Sample reply. [Reference notes](https://example.com/notes) ![Example figure](https://example.com/figure.png)\n\n$$\\text{Covariance}=\\frac{X^\\top X}{n-1}$$\n\nHere $n$ is the sample count.\n\nObjective: '+legacyEquation))
 await key('Enter')
 await sleep(200)
 assert.equal(await evaluate('calls.length'),1)
 assert.equal(await evaluate('calls[0].images.length'),4)
 assert.ok(await evaluate("calls[0].images.every(image=>image.startsWith('data:image/jpeg;base64,'))"))
 assert.match(await evaluate("panel.querySelector('.source').textContent"),/Generated in 1\.2 s/)
 assert.equal(await evaluate("panel.querySelectorAll('.reply-card').length"),2)
 assert.equal(await evaluate("panel.querySelector('.reply-card button').textContent"),'Show image')
 assert.equal(await evaluate("panel.querySelectorAll('.reply-card img').length"),0)
 assert.match(await evaluate("panel.querySelector('.reply-cards').textContent"),/Example figure.*Reference notes/)
 assert.equal(await evaluate("panel.querySelector('.source-citation').textContent"),'Reference notes')
 assert.equal(await evaluate("panel.querySelector('.assistant .formula.block math').getAttribute('display')"),'block')
 assert.equal(await evaluate("panel.querySelectorAll('.assistant .formula math').length"),3)
 assert.equal(await evaluate("Array.from(panel.querySelectorAll('.assistant .formula')).at(-1).dataset.source"),legacyEquation)
 assert.ok(await evaluate(`Object.values(demo).flat().some(b=>b.history.some(t=>t.content.includes(${JSON.stringify(legacyEquation)})))`))
 await evaluate(`(async()=>{
  const gallery=panel.querySelector('.sent-images')
  const images=[...gallery.querySelectorAll('img')]
  if(images.length!==4 || gallery.nextElementSibling.textContent!=='why\\na') throw Error('Sent images are missing above the question')
  await Promise.all(images.map(image=>image.decode()))
  const box=gallery.getBoundingClientRect()
  const question=gallery.nextElementSibling.getBoundingClientRect()
  const reply=panel.querySelector('.assistant').getBoundingClientRect()
  if(Math.abs(box.right-question.right)>1 || box.left<=reply.left || reply.width<=box.width)
   throw Error('Question images and reply do not fit their respective sides')
  const sidebar=panel.querySelector('aside')
  const width=sidebar.style.width
  sidebar.style.width='232px'
  if(gallery.getBoundingClientRect().width>=box.width || gallery.getBoundingClientRect().right>sidebar.getBoundingClientRect().right)
   throw Error('The image gallery does not shrink with the sidebar')
  sidebar.style.width=width
 })()`)
 assert.equal(await evaluate('document.getElementById("main").value'),'Original draft')
 await evaluate("panel.querySelector('.assistant').textContent='The Rf value measures separation.';panel.querySelector('.assistant').scrollIntoView({block:'center'});fixtureReply='A sample explanation.'")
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
 const clickControl=async selector=>{
  const point=await evaluate(`(()=>{
   const el=panel.querySelector(${JSON.stringify(selector)})
   el.scrollIntoView({block:'nearest'})
   const r=el.getBoundingClientRect()
   const x=r.left+r.width/2,y=r.top+r.height/2
   return {x,y,hit:el.contains(panel.elementFromPoint(x,y))}
  })()`)
  assert.ok(point.hit,'A different control is covering '+selector)
  for(const type of ['mousePressed','mouseReleased'])
   await call('Input.dispatchMouseEvent',{type,x:point.x,y:point.y,button:'left',clickCount:1})
 }
 await evaluate("field().value='Explain Rf';panel.querySelector('#composer form').requestSubmit()")
 await sleep(240)
 await clickControl('.replyTo')
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),2)
 assert.match(await evaluate("panel.querySelector('#composer .quoted-text').textContent"),/A sample explanation/)
 await clickControl('#composer [aria-label="Clear quoted reply"]')
 assert.equal(await evaluate("Boolean(panel.querySelector('#composer .reply-quote'))"),false)
 await clickControl('.replyTo')
 await evaluate("fixtureReply='A distinct newer answer.';field().value='Explain the objective';panel.querySelector('#composer form').requestSubmit()")
 await sleep(230)
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),2)
 assert.match(await evaluate('calls.at(-1).reply.text'),/A sample explanation/)
 assert.match(await evaluate("panel.querySelector('article .quoted-text').textContent"),/A sample explanation/)
 await evaluate(`(()=>{
  panel.querySelectorAll('.replyTo')[1].id='newer-reply'
  panel.querySelectorAll('.copy')[1].id='newer-copy'
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{}}})
  const answer=panel.querySelectorAll('.assistant')[1]
  const range=new Range()
  range.selectNodeContents(answer)
  panel.getSelection().removeAllRanges()
  panel.getSelection().addRange(range)
  document.dispatchEvent(new Event('selectionchange'))
 })()`)
 assert.ok(await evaluate("!panel.querySelector('#reply').hidden"))
 await clickControl('#newer-copy')
 assert.equal(await evaluate("panel.querySelector('#reply').hidden"),true)
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),2)
 assert.equal(await evaluate("Boolean(panel.querySelector('#composer .reply-quote'))"),false)
 await clickControl('#newer-reply')
 assert.match(await evaluate("panel.querySelector('#composer .quoted-text').textContent"),/A distinct newer answer/)
 await clickControl('#composer .quoted-text')
 assert.match(await evaluate("panel.querySelector('#composer .quoted-text').textContent"),/A distinct newer answer/)
 await clickControl('#composer [aria-label="Clear quoted reply"]')
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),2)
 assert.equal(await evaluate("Boolean(panel.querySelector('#composer .reply-quote'))"),false)
 const plainText=await evaluate(`(()=>{
  const answer=panel.querySelectorAll('.assistant')[1]
  answer.scrollIntoView({block:'nearest'})
  const range=new Range()
  range.selectNodeContents(answer)
  panel.getSelection().removeAllRanges()
  panel.getSelection().addRange(range)
  document.dispatchEvent(new Event('selectionchange'))
  for(const text of range.getClientRects()){
   const x=text.left+8,y=text.top+text.height/2
   if(answer.contains(panel.elementFromPoint(x,y))) return {x,y}
  }
  throw Error('The plain text is covered or outside the visible reply')
 })()`)
 for(const type of ['mousePressed','mouseReleased'])
  await call('Input.dispatchMouseEvent',{type,...plainText,button:'left',clickCount:1})
 await sleep(100)
 assert.equal(await evaluate("panel.querySelector('#reply').hidden"),true)
 assert.equal(await evaluate("Boolean(panel.querySelector('#composer .reply-quote'))"),false)
 assert.equal(await evaluate("Object.values(demo).flat().some(branch=>branch.replyTo)"),false)
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),2)
 await clickControl('article .user')
 assert.equal(await evaluate("Boolean(panel.querySelector('#composer .reply-quote'))"),false)
 assert.equal(await evaluate("panel.querySelectorAll('.topic').length"),2)
 await evaluate("fixtureReply='A sample explanation.'")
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
 const branchFromSelection=async(partial=false)=>{
  await evaluate(`(()=>{
   const range=new Range()
   const answer=panel.querySelector('.assistant')
   if(${partial}){
    const walker=document.createTreeWalker(answer,NodeFilter.SHOW_TEXT)
    while(walker.nextNode()){
      if(walker.currentNode.length<8) continue
      range.setStart(walker.currentNode,0)
      range.setEnd(walker.currentNode,8)
      break
    }
   }else range.selectNodeContents(answer)
   const selection=panel.getSelection()
   selection.removeAllRanges()
   selection.addRange(range)
   document.dispatchEvent(new Event('selectionchange'))
  })()`)
  await sleep(110)
  assert.ok(await evaluate("!panel.querySelector('#reply').hidden"))
  await evaluate("panel.querySelector('#reply').click()")
 }
 for(let n=0;n<14;n++){
  await evaluate("field().value='Follow up'")
  await evaluate("panel.querySelector('#composer form').requestSubmit()")
  await sleep(230)
  await branchFromSelection()
  assert.equal(await evaluate("panel.querySelectorAll('.children').length"),n+2)
 }
 await sleep(260)
 await evaluate("panel.querySelector('.topic[aria-expanded=true]').nextElementSibling.click()")
 assert.equal(await evaluate("panel.querySelectorAll('#tools svg').length"),3)
 await evaluate("panel.querySelector('#up').click()")
 await branchFromSelection(true)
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
 if(process.env.PREVIEW) await captureDocumentation()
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


