const {spawn}=require('node:child_process')
const {mkdtempSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const chrome=spawn(process.env.BRANCH_BROWSER || 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',[
 '--load-extension='+join(__dirname,'../Branch-Lite'),'--disable-extensions-except='+join(__dirname,'../Branch-Lite'),'--headless','--no-first-run','--disable-background-networking','--no-default-browser-check','--disable-gpu',
 '--user-data-dir='+mkdtempSync(join(tmpdir(),'branch-ui-')),'--remote-debugging-pipe'
],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']})
let next=0,buffer='',sessionId
const pending=new Map()
chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
 const items=(buffer+chunk).split('\0')
 buffer=items.pop()
 for(const item of items){
  const msg=JSON.parse(item)
  if(msg.method==='Runtime.consoleAPICalled') console.log(msg.params.args.map(v=>v.value).join(' ').slice(0,140))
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
async function test(){
 let worker
 for(let i=0;i<55 && !worker;i++){
  await sleep(200)
  const targets=await call('Target.getTargets')
  worker=targets.targetInfos.find(t=>t.type==='service_worker' && t.url.endsWith('/worker.js'))
 }
 assert.ok(worker,'Branch worker missing')
 sessionId=(await call('Target.attachToTarget',{targetId:worker.targetId,flatten:true})).sessionId
 await call('Runtime.enable')
 const request={question:'In one short sentence, what material is used as the support in this example?',context:[{role:'user',content:'Explain chromatography.'},{role:'assistant',content:'Paper chromatography uses paper as its support.'}],chain:[{passage:'Paper chromatography',conversation:[]}]}
 for(const model of ['lightning']){
  const start=Date.now()
  const {answer,chunks}=await evaluate('(async()=>{let answer="",chunks=0;await runModel('+JSON.stringify({...request,model})+',new AbortController().signal,m=>{if(m.stage)console.log(m.stage);if(m.reset){answer="";chunks=0}if(m.usage)console.log(JSON.stringify(m.usage));if(m.chunk && (++chunks===1 || chunks%25===0))console.log(chunks);if(m.answer)answer=m.answer});return {answer,chunks}})()')
  console.log(model,Date.now()-start+'ms',chunks+' streamed chunks',answer)
  assert.ok(chunks>0)
  assert.match(answer,/paper/i)
 }
}
const timer=setTimeout(()=>{console.error('Timed out');chrome.kill();process.exitCode=1},150000)
test().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>{clearTimeout(timer);chrome.kill()})
