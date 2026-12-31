const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const folder = require('node:path').resolve(__dirname,'../extension') + '/'
const manifest = require(folder+'manifest.json')

test('the shipped extension has no tab creation or navigation path',()=>{
  for (const file of [manifest.background.service_worker,'popup.js',...manifest.content_scripts.flatMap(s=>s.js)]) {
    const source = fs.readFileSync(folder+file,'utf8')
    assert.doesNotMatch(source,/tabs\.(create|update|remove)|windows\.create|window\.open|temporary-chat|location\.(assign|replace)\(/i)
  }
})

test('toolbar opens the popup and selection menu only sends commands to the current tab',()=>{
  let menu
  const calls=[]

  assert.equal(manifest.action.default_popup,'popup.html')
  assert.ok(fs.existsSync(folder+'popup.html'))
  assert.ok(fs.existsSync(folder+'popup.css'))
  assert.ok(fs.existsSync(folder+'popup.js'))

  global.chrome={
    storage:{local:{get:async()=>({branchClient:crypto.randomUUID()})}},
    runtime:{onMessage:{addListener(){}},onConnect:{addListener(fn){global.connect=fn}},onInstalled:{addListener(){}}},
    action:{setBadgeText(){},setTitle(){}},
    contextMenus:{onClicked:{addListener(fn){menu=fn}}},
    tabs:{async sendMessage(id,cmd){calls.push([id,cmd])}}
  }
  require(folder+'worker.js')
  menu({menuItemId:'branch-reply'},{id:5})
  menu({menuItemId:'branch-reply'},undefined)
  menu({menuItemId:'branch-reply'},{})
  assert.deepEqual(calls,[[5,{reply:true}]])
})




test('only the anonymous inference and search origins are enabled alongside ChatGPT',()=>{
 assert.deepEqual(manifest.host_permissions,['https://chatgpt.com/*','https://ai-gateway.kilo.ai/*','https://mcp.exa.ai/*'])
 const worker=fs.readFileSync(folder+'worker.js','utf8')
 assert.doesNotMatch(worker,/localhost|127\.0\.0\.1/i)
 assert.ok(worker.includes("credentials:'omit'"))
 assert.deepEqual(fs.readdirSync(folder).sort(),['anchors.css','content.js','fonts','icons','manifest.json','popup.css','popup.html','popup.js','vendor','worker.js'])
 assert.deepEqual(manifest.web_accessible_resources,[{resources:['fonts/*.woff2','icons/48.png'],matches:['https://chatgpt.com/*']}])
 assert.equal(fs.readdirSync(folder+'fonts').filter(name=>name.endsWith('.woff2')).length,3)
})
