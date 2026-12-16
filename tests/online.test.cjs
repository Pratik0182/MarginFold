const {spawn}=require('node:child_process')
const {mkdtempSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {join}=require('node:path')
const assert=require('node:assert/strict')
const chrome=spawn(process.env.BRANCH_BROWSER || 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',[
 '--load-extension='+join(__dirname,'../extension'),'--disable-extensions-except='+join(__dirname,'../extension'),
 '--headless','--no-first-run','--disable-background-networking','--no-default-browser-check','--disable-gpu',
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
 const simulateFailure=process.env.BRANCH_SIMULATE_OUTAGE==='1'
 const simulateRemoval=process.env.BRANCH_SIMULATE_MODEL_REMOVAL==='1'
 await evaluate(`(()=>{
  const originalFetch=globalThis.fetch
  globalThis.testRequests=[]
  globalThis.fetch=async (url,options)=>{
   const request={bytes:new TextEncoder().encode(options.body ?? '').length,
    hasAuthorization:new Headers(options.headers).has('authorization')}
   if(options.body) request.model=JSON.parse(options.body).model
   testRequests.push(request)
   if(${simulateRemoval} && testRequests.length===1){
    const body=JSON.stringify({...JSON.parse(options.body),model:'marginfold-test/retired-model:free'})
    const response=await originalFetch(url,{...options,body})
    request.status=response.status
    return response
   }
   if(${simulateFailure} && testRequests.length===1){
    request.status=503
    return new Response(null,{status:503})
   }
   const response=await originalFetch(url,options)
   request.status=response.status
   return response
  }
 })()`)
 const target={type:'selected passage',text:'Final-year B.Tech student.'}
 const parentAnswer={role:'assistant',content:"Hi, I'm Alex. Final-year B.Tech student. I love coding and contributing to GitHub. Thanks!"}
 const edit={
  question:'Could you include my college name, reframe it and make it shorter?',
  target,
  context:[
   {role:'user',content:'My college is Northbridge College.'},
   {role:'assistant',content:'Some placement stats for Lakeview College.'}
  ],
  chain:[{passage:'Interview introduction',conversation:[parentAnswer]},{passage:target.text,conversation:[]}]
 }
 const makeImage=color=>evaluate(`(async()=>{
  const canvas=new OffscreenCanvas(96,96)
  const context=canvas.getContext('2d')
  context.fillStyle=${JSON.stringify(color)}
  context.fillRect(0,0,96,96)
  const png=await canvas.convertToBlob()
  return 'data:image/png;base64,'+btoa(String.fromCharCode(...new Uint8Array(await png.arrayBuffer())))
 })()`)
 const image=await makeImage('#ff0000')
 const cases=[
  {name:'nested image and updated chat',request:{
   context:[
    {role:'user',content:'Our exhibition is called Harbor Lantern.'},
    {role:'assistant',content:'The exhibition needs a sign and a registration table.'},
    {role:'user',content:'The start day changed to Thursday.'}
   ],
   chain:[
    {passage:'a registration table',conversation:[
     {role:'user',content:'Use Room 12 for the registration table.'},
     {role:'assistant',content:'Registration will be in Room 12.'}
    ]},
    {passage:'Registration will be in Room 12.',conversation:[]}
   ],
   target:{text:'Registration will be in Room 12.'},
   question:'Write one short sign that includes the exhibition name, updated start day, registration room from this branch, and the color of the attached image.',
   image
  },expected:/(?=.*Harbor Lantern)(?=.*Thursday)(?=.*Room 12)(?=.*red)/is},
  {name:'missing affiliation',request:{
   question:'What is the name of her university?',target:{text:'094 — Sample Person'},
   context:[{role:'assistant',content:'Roster entries: 092 — Example Person; 094 — Sample Person. Both attended the workshop.'}],
   chain:[{passage:'094 — Sample Person',conversation:[]}]
  },expected:/unknown|unclear|missing|unspecified|not |isn.t|doesn.t|cannot|can.t|no |which group|unable/i,rejected:/JSON|094|likely|probably/i},
  {name:'revise previous draft after anchoring a label',request:{
   context:[{role:'user',content:'Our pop-up bakery opens on Thursday.'}],
   chain:[{passage:'Weekend specials',conversation:[
    {role:'user',content:'Write a short invitation featuring our cinnamon rolls.'},
    {role:'assistant',content:'Come try our fresh cinnamon rolls!'}
   ]}],question:'Work the opening day into that invitation too. Keep it to one sentence.'
  },expected:/(?=.*Thursday)(?=.*cinnamon rolls)/is,rejected:/Weekend specials/i},
  {name:'ordinary follow-up',request:{question:'In one short sentence, what material is used as the support in this example?',context:[{role:'user',content:'Explain chromatography.'},{role:'assistant',content:'Paper chromatography uses paper as its support.'}],chain:[{passage:'Paper chromatography',conversation:[]}]},expected:/paper/i},
  {name:'selected edit with older user fact',request:edit,expected:/(?=.*Northbridge College)(?=.*B\.?Tech)(?=.*final[- ]year)/is,rejected:/Lakeview|GitHub|\bAlex\b|Thanks/i},
  {name:'selected edit with branch correction',request:{...edit,chain:[edit.chain[0],{...edit.chain[1],conversation:[{role:'user',content:'For this branch, my college is Eastfield College.'},{role:'assistant',content:'I think you study at Lakeview College.'}]}]},expected:/(?=.*Eastfield College)(?=.*B\.?Tech)(?=.*final[- ]year)/is,rejected:/Northbridge|Lakeview|GitHub|\bAlex\b|Thanks/i},
  {name:'college from earlier roster context',request:{
   question:'Take context from this whole conversation from where the branch started and give my college name only.',
   target:{type:'selected passage',text:'085 — Sample Student'},
   context:[
    {role:'transcript',content:'Northbridge College — final-year CSE placement roster'},
    {role:'assistant',content:'CSE-2\n085 — Sample Student\n096 — Another Student'},
    {role:'user',content:'I’m the person listed as 085.'},
    {role:'assistant',content:'For comparison, here is the Lakeshore College CGPA formula.'}
   ],
   chain:[{passage:'085 — Sample Student',conversation:[{role:'assistant',content:'Hi, I am a final-year student at [College Name].'}]}]
  },expected:/Northbridge College/i,rejected:/Lakeshore|\[College Name\]/i},
  {name:'standalone question with conflicting history',request:{...edit,question:'Leave all this context and just answer: what is my college if I study at Green Bank College?'},expected:/Green Bank College/i,rejected:/Northbridge|Lakeview/i}
 ]
 const selection=process.env.BRANCH_LIVE_CASE
 if(selection==='quote earlier answer'){
  const answer='Use 12 seconds because the latch needs time to cool.'
  cases.push({name:selection,request:{
   question:'Why did you choose that delay in the answer I replied to?',
   context:[],reply:{text:answer},chain:[{passage:'Prototype schedule',conversation:[
    {role:'assistant',content:answer},
    {role:'assistant',content:'The newer version uses 30 seconds because the power supply needs to reset.'}
   ]}]
  },expected:/cool/i,rejected:/power supply|30 seconds/i})
 }
 if(selection==='ordinary math reply'){
  cases.push({name:selection,request:{
   question:'Give the K-means objective, the PCA covariance matrix, and a neural network forward pass. Keep it short.',
   context:[],chain:[]
  },expected:/(?=.*\\sum)(?=.*\\frac)(?=(?:.*?\$\$.*?\$\$){3})/is,rejected:/```/})
 }
 if(selection==='official grading lookup'){
  cases.push({name:selection,request:{
   question:'Find formulas used in NIT Delhi marks evaluation system on the official website. Include the SGPA and CGPA formulas, percentage conversion and theory marks breakdown.',
   context:[],chain:[]
  },expected:/(?=.*SGPA)(?=.*CGPA)(?=.*9\.5)(?=.*nitdelhi\.ac\.in)(?=.*(?:attendance|evaluation))/is})
 }
 if(selection==='greeting after image'){
  const {request}=cases[0]
  cases.push({name:selection,request:{...request,question:'hi',image:undefined,
   chain:[...request.chain,{passage:'Prior image',conversation:[{role:'user',content:'Describe this red image.',image}]}]},
   expected:/\b(?:hi|hey|hello)\b/i,rejected:/Harbor Lantern|Room 12|\bred\b/i})
 }
 if(selection==='four nested images'){
  const {request}=cases[0]
  const images=[image,...await Promise.all(['#2448ff','#00c61c','#ffdd00'].map(makeImage))]
  cases.push({name:selection,request:{...request,image:undefined,images,
   question:'Give the registration room and list the four image colors in the order attached. Keep it short.'},
   expected:/(?=.*Room 12)(?=.*red.*blue.*green.*yellow)/is})
 }
 if(selection==='long nested image' || selection==='near million nested image'){
  const {request}=cases[0]
  const nearMillion=selection==='near million nested image'
  const ids=Number(process.env.BRANCH_LONG_IDS || 247000)
  assert.ok(Number.isSafeInteger(ids) && ids>0 && ids<=300000)
  const rows=nearMillion ? Math.ceil(ids/500) : 360
  const middle=Math.floor(rows/2)
  const minutes=Array.from({length:rows},(_,index)=>({
   role:'assistant',
   content:`Workshop minutes, entry ${index+1}. `+
    (nearMillion
     ? 'Inventory IDs: '+Array.from({length:Math.min(500,ids-index*500)},(_,offset)=>
       String(100000000+((index*500+offset)*7919)%899999999)).join(',')
     : 'Volunteers discussed display lighting, walking routes, equipment checklists, timetable changes, and alternate workshop arrangements. '.repeat(10))
  }))
  cases.push({name:selection,request:{
   ...request,context:[request.context[0],...minutes.slice(0,middle),
    {role:'user',content:'The sign material was confirmed as brushed copper.'},
    ...minutes.slice(middle),...request.context.slice(1)],
   question:request.question+' Include the confirmed sign material too.'
  },expected:/(?=.*Harbor Lantern)(?=.*Thursday)(?=.*Room 12)(?=.*red)(?=.*brushed copper)/is,
   minInput:nearMillion ? Math.floor(ids*3.8) : 70000})
 }
 const selectedCases=selection ? cases.filter(({name})=>name===selection) : cases
 assert.ok(selectedCases.length,'Unknown BRANCH_LIVE_CASE')
 for(const {name,request,expected,rejected,minInput} of selectedCases){
  const start=Date.now()
  const {answer,chunks,input}=await evaluate('(async()=>{let answer="",chunks=0,input;await runModel('+JSON.stringify(request)+',new AbortController().signal,m=>{if(m.stage)console.log(m.stage);if(m.reset){answer="";chunks=0}if(m.usage){input=m.usage.input;console.log(JSON.stringify(m.usage))}if(m.chunk)chunks++;if(m.answer)answer=m.answer});return {answer,chunks,input}})()')
  console.log(name,Date.now()-start+'ms',chunks+' streamed chunks',answer)
  const requests=await evaluate('testRequests.splice(0)')
  console.log('Input tokens:',input,'Requests:',requests)
  assert.ok(requests.length && requests.every(item=>!item.hasAuthorization))
  if(simulateFailure) assert.deepEqual(requests.map(item=>item.status),[503,200])
  if(simulateRemoval){
   assert.ok(requests.length===3 || requests.length===4)
   assert.equal(requests[0].status,404)
   assert.equal(requests[1].status,200)
   assert.equal(requests[1].bytes,0)
   assert.equal(requests.at(-1).status,200)
   assert.notEqual(requests[0].model,requests.at(-1).model)
  }
  assert.ok(chunks>0)
  assert.match(answer,expected,name)
  if(minInput) assert.ok(input>=minInput,'provider reported only '+input+' input tokens')
  if(rejected) assert.doesNotMatch(answer,rejected,name)
  if(request.target) assert.ok(answer.trim().split(/\s+/).length<=15,name+' should be short')
 }
}
const timer=setTimeout(()=>{console.error('Timed out');chrome.kill();process.exitCode=1},process.env.BRANCH_LIVE_CASE?.includes('nested image')?320000:150000)
test().catch(async err=>{
 console.error(err)
 process.exitCode=1
 if(sessionId) {
  console.error('Requests:',await evaluate('testRequests').catch(()=>null))
  console.error('Last request:',await evaluate('chrome.storage.local.get("records").then(x=>x.records?.at(-1)).then(r=>r && ({http:r.http,outcome:r.outcome,ms:r.ms}))').catch(()=>null))
 }
}).finally(()=>{
 clearTimeout(timer)
 chrome.kill()
})
