const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const noop={addListener(){}}
const req={question:'Why?',chain:[],context:[{role:'user',content:'original'}],model:'lightning'}
const success=()=>new Response('data: {"model":"actual-free","choices":[{"delta":{"content":"Good"},"finish_reason":"stop"}]}\n\ndata: {"choices":[],"usage":{"prompt_tokens":12,"completion_tokens":6,"total_tokens":18,"cost":0}}\n\ndata: [DONE]\n\n')
function fixture(fetch){
 const db={}
 const chrome={runtime:{onMessage:noop,onConnect:noop,onInstalled:noop},action:{onClicked:noop},contextMenus:{onClicked:noop},storage:{local:{get:async()=>structuredClone(db),set:async v=>Object.assign(db,structuredClone(v))}}}
 return vm.runInNewContext(fs.readFileSync('Branch-Lite/worker.js','utf8')+';({runModel,status,db:chrome.storage.local,save:(key,changes)=>serialize(()=>saveChanges(key,changes))})',{chrome,fetch,AbortSignal,AbortController,TextDecoderStream,setTimeout:(fn)=>setTimeout(fn,40),clearTimeout})
}
test('legacy data backup, concurrent edits, history appends and stale deletion',async()=>{
 const {db,save}=fixture()
 const key='branch:/c/a'
 const legacy=[{id:'a',quote:'original',history:[{content:'before'}]},{id:'b',parent:'a',turn:0,history:[]}]
 await db.set({[key]:legacy})
 const edit=(fields,content)=>({id:'a',fields,unset:[],append:[{content}]})
 await Promise.all([
  save(key,[edit({color:'blue'},'first'),{id:'c',create:{id:'c',history:[]}}]),
  save(key,[edit({title:'renamed'},'second'),{id:'d',create:{id:'d',history:[]}}])
 ])
 const stored=await db.get()
 assert.deepEqual(stored['backup-9.6:'+key],legacy)
 assert.deepEqual(stored[key].map(b=>b.id),['a','b','c','d'])
 assert.deepEqual(stored[key][0].history.map(t=>t.content),['before','first','second'])
 assert.equal(stored[key][0].color,'blue')
 assert.equal(stored[key][0].title,'renamed')
 await assert.rejects(save(key,legacy.map(remove=>({id:remove.id,remove}))),/changed/)
 assert.deepEqual(await db.get(),stored)
})
test('provider size rejection retries with a shorter prompt',async()=>{
 const sizes=[]
 const api=fixture(async(_,opts)=>{sizes.push(opts.body.length);return sizes.length===1?new Response('',{status:413}):success()})
 await api.runModel({...req,context:[{content:'x'.repeat(60000)}]},new AbortController().signal,()=>{})
 assert.ok(sizes[1]<sizes[0])
})
test('two simultaneous streams finish independently and both count',async()=>{
 const api=fixture(async()=>success())
 const replies=[]
 await Promise.all([1,2].map(()=>api.runModel(req,new AbortController().signal,m=>{if(m.answer) replies.push(m.answer)})))
 assert.deepEqual(replies,['Good','Good'])
 assert.equal((await api.status()).used,2)
})
test('long context retains opening, recent text, passage and question',async()=>{
 let body
 const api=fixture(async(_,opts)=>{body=JSON.parse(opts.body).messages[1].content;return success()})
 await api.runModel({...req,context:[{content:'FIRST'+'x'.repeat(150000)+'LAST'}],chain:[{passage:'Focus',conversation:[]}]},new AbortController().signal,()=>{})
 assert.ok(body.length<=90000)
 for(const phrase of ['FIRST','LAST','Focus','Why?']) assert.ok(body.includes(phrase))
})
test('switches on throttling and reads usage after stop',async()=>{
 const calls=[]
 const api=fixture(async(_,opts)=>{calls.push(opts.body);return calls.length===1?new Response('',{status:429}):success()})
 await api.runModel(req,new AbortController().signal,()=>{})
 const s=await api.status()
 assert.equal(s.records.length,2)
 assert.equal(s.records[1].tokens,18)
 assert.equal(s.records[1].model,'actual-free')
 assert.equal(s.records[1].cost,0)
 assert.notEqual(JSON.parse(calls[0]).model,JSON.parse(calls[1]).model)
 assert.deepEqual(JSON.parse(calls[0]).messages,JSON.parse(calls[1]).messages)
})
test('stalled stream is replaced without mixing answers',async()=>{
 let hits=0
 const api=fixture(async()=>++hits===1?new Response(new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"partial"}}]}\n\n'))}})):success())
 let text=''
 await api.runModel(req,new AbortController().signal,m=>{if(m.reset)text='';if(m.chunk)text+=m.chunk})
 assert.equal(text,'Good')
})
test('stop never triggers fallback',async()=>{
 const c=new AbortController()
 let hits=0
 const api=fixture(async()=>{hits++;c.abort();throw Error('cancel')})
 await assert.rejects(api.runModel(req,c.signal,()=>{}))
 assert.equal(hits,1)
})
