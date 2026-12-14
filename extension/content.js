(() => {
  const host = document.createElement('branch-panel')
  document.body.append(host)
  const root = host.attachShadow({mode:'closed'})
  function installFont(doc,family,file,weight='400'){
    const path='fonts/'+file+'.woff2'
    const url=chrome.runtime.getURL?.(path) || new URL('extension/'+path,location.href).href
    const face=new FontFace(family,'url("'+url+'")',{weight})
    doc.fonts.add(face)
    face.load().catch(()=>doc.fonts.delete(face))
    return face
  }
  const bodyFont=doc=>installFont(doc,'Branch Recursive','recursive-latin-full-normal','300 1000')
  const composerFace=bodyFont(document)
  installFont(document,'Branch Source Code Pro','source-code-pro-latin-400-normal')
  installFont(document,'Branch Libre Baskerville','libre-baskerville-latin-400-normal')
  root.innerHTML = `
  <style>
  :host{all:initial;color-scheme:light dark;font:400 13px/1.52 "Branch Recursive","Segoe UI",Arial,sans-serif;color:light-dark(#22333a,#e5f6ff);--paper:light-dark(#f3fbff,#112328);--card:light-dark(#fff,#0c1d22);--soft:light-dark(#def1fa,#20343b);--line:light-dark(#bdcac1,#30454a);--green:light-dark(#006c4d,#72daaf);--wire:light-dark(#56937e,#528a79)}
  *{box-sizing:border-box}
  [hidden]{display:none!important}
  button,textarea{font:inherit;color:inherit;border:0;background:none;border-radius:10px;padding:8px 11px}
  button{cursor:pointer;font-weight:550}
  button:hover{background:var(--soft)}
  #selectionBar,#rail,aside{position:fixed;z-index:2147483647;box-shadow:0 8px 35px #001c2230}
  #reply,form button{background:#106951;color:white}
  #reply:hover,form button:hover{background:#074f40}
  :host{--sidebar-top:68px;--header-top-padding:12px}
  #rail{right:10px;top:calc(var(--sidebar-top) + var(--header-top-padding) - 7px);display:grid;gap:5px;padding:5px;border:1px solid var(--line);border-radius:26px;background:var(--paper)}
  #rail button{display:grid;place-items:center;width:36px;height:36px;padding:0;border-radius:50%}
  #rail button{position:relative}
  #rail button::after{content:attr(aria-label);position:absolute;right:calc(100% + 12px);white-space:nowrap;background:var(--paper);border:1px solid var(--line);padding:5px 10px;border-radius:9px;font-size:12px;opacity:0;pointer-events:none}
  #rail button:is(:hover,:focus-visible)::after{opacity:1}
  #toggle>*{grid-area:1/1}
  #toggle svg{opacity:0;transform:translateX(6px)}
  #toggle:is(:hover,:focus-visible) img{opacity:0;transform:translateX(-6px) scale(.8)}
  #toggle:is(:hover,:focus-visible) svg{opacity:1;transform:none}
  #rail:has(#toggle:is(:hover,:focus-visible)){transform:translateX(-4px)}
  #actions{padding:0 8px 6px;border-bottom:1px solid var(--line)}
  #actions button{display:flex;flex-direction:row-reverse;align-items:center;width:100%;gap:12px;padding:8px 12px;text-align:right;border-radius:12px}
  #actions svg{flex:none}
  #search[aria-expanded=true]{color:var(--green);background:var(--soft)}
  #find{padding:10px 14px;display:flex;flex-direction:column;min-height:0}
  #find form{display:flex;border:1px solid var(--line);padding:3px;align-items:center;border-radius:22px}
  #find form:focus-within{border-color:var(--green)}
  #find iframe{flex:1;height:33px;border:0;background:transparent}
  #results button{padding:7px 10px}
  #find form button{flex:0 0 28px;width:28px;height:28px;display:grid;place-items:center;border-radius:50%;padding:0;margin-right:2px;line-height:1}
  #find form button::before,#find form button::after{content:'';grid-area:1/1;width:11px;height:1.5px;background:currentColor;border-radius:1px;transform:rotate(45deg)}
  #find form button::after{transform:rotate(-45deg)}
  #find:not([hidden])~:is(nav,#composer,#empty){display:none}
  #results{overflow:auto;overscroll-behavior:contain;margin-top:8px}
  #results button{display:block;width:100%;text-align:left}
  #results :is(strong,small){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #results small{font-weight:400}
  @media(prefers-reduced-motion:no-preference){
    #rail{transition:transform .2s ease;animation:railIn .22s ease-out}
    #toggle>*,#rail button::after{transition:opacity .16s,transform .2s}
    @keyframes railIn{from{opacity:0;transform:translateX(16px)}}
  }


  #tools{position:absolute;right:16px;z-index:3;background:var(--paper);border:1px solid var(--line);padding:5px;border-radius:13px;box-shadow:0 8px 28px #0003;font-size:15px;min-width:145px}
  #tools button{display:block;text-align:left;width:100%;padding:7px 13px}
  #tools form,#tools.edit{display:flex;align-items:center;gap:5px;padding:6px;border:0}
  #tools.edit{left:16px}
  #tools.edit:has(#confirm){left:auto;width:max-content;max-width:calc(100% - 32px);padding:4px 5px 4px 11px;gap:4px}
  #tools.edit:has(#confirm) span{margin-right:6px}
  #tools.edit:has(#confirm) button{margin:0;padding:5px 7px}
  #tools form{flex:1;min-width:0}
  #tools.edit button{width:auto;padding:7px}
  #tools span{margin-right:auto}
  iframe{display:block;min-width:0;width:100%;height:76px;border:1px solid var(--line);border-radius:12px;background:var(--paper)}
  iframe:focus-within,iframe:focus{border-color:var(--green)}
  #tools iframe{height:36px;flex:1}
  #composer{flex:none}
  #composer footer{padding-top:8px}
  #composer footer button[type=button]{font-size:12px;padding:6px;color:var(--green)}
  button:focus-visible{outline:2px solid var(--green)}
  @media(prefers-reduced-motion:no-preference){button{transition:background .14s ease}}
  #delete,#confirm{color:light-dark(#ad3831,#ffaca4);margin-left:auto}
  #stop{background:var(--soft);color:var(--green)}
  #stop{margin:12px}
  button:disabled{cursor:default;opacity:.5}
  .model{color:var(--green);font-weight:600;max-width:75%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #route{font:400 11px "Branch Source Code Pro",Consolas, monospace;color:var(--green);background:var(--soft);padding:7px 10px;border:0;border-radius:9px;cursor:pointer;max-width:74%}

  header,footer,.entry,.topic,blockquote div{display:flex;align-items:center}
  header{padding:var(--header-top-padding) 20px 8px 14px;gap:6px}
  header strong{font:400 21px Baskerville,"Baskerville Old Face","Branch Libre Baskerville",Georgia,serif}

  aside{top:var(--sidebar-top);right:14px;width:min(330px,95vw);height:min(900px,100dvh - 86px);background:var(--paper);border:1px solid var(--line);border-radius:16px;display:flex;flex-direction:column;overflow:hidden}
  nav{overflow:auto;overscroll-behavior:contain;padding:12px 14px 20px;flex:1;scrollbar-width:thin}
  .node{position:relative;padding-top:8px}
  nav>.node:first-child{padding-top:0}
  .children{display:grid;grid-template-rows:1fr;opacity:1}
  .children[inert]{grid-template-rows:0fr;opacity:0}
  .childBody{min-height:0;overflow:hidden}
  .childBody>.node{padding-left:var(--indent)}
  .childBody>.node::after,.childBody>.node:not(:last-child)::before{content:'';position:absolute;top:0;left:calc(var(--indent)*.55);border-left:1px solid var(--wire)}
  .childBody>.node::after{height:29px;width:calc(var(--indent)*.45);border-bottom:1px solid var(--wire);border-bottom-left-radius:7px}
  .childBody>.node:not(:last-child)::before{bottom:0}
  .childBody>.node:has(>.card>.entry em)::after{height:38px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:11px;overflow:hidden}
  .entry{padding:0 6px;min-height:39px}
  .entry:has(.topic[aria-expanded=true]),.entry:hover{background:var(--soft)}
  .topic{flex:1;min-width:0;gap:6px;text-align:left;padding:9px 4px}
  .topic span,.topic em{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
  .topic em{display:block;font-size:13px;font-weight:400;opacity:.8}
  .topic[aria-expanded=true],.fold,.more{color:var(--green)}
  .fold,.leaf{width:26px;flex:none;padding:0;display:grid;place-items:center;height:29px}
  .fold:before{content:'';width:6px;height:6px;border-right:2px solid;border-bottom:2px solid;transform:rotate(-45deg)}
  .fold[aria-expanded=true]:before{transform:rotate(45deg)}
  .leaf:before{content:'';width:6px;height:6px;background:var(--wire);border-radius:50%}
  @media(prefers-reduced-motion:no-preference){
    .children{transition:grid-template-rows .22s ease,opacity .18s ease}
    .fold:before{transition:transform .2s ease}
  }
  .more{display:grid;place-items:center;width:28px;height:28px;padding:0;color:inherit}
  .more:before{content:'';width:2px;height:2px;background:currentColor;border-radius:50%;box-shadow:3.5px 0,-3.5px 0}
  .topic small{font:400 11px "Branch Source Code Pro",monospace}
  .topic{font-weight:600}
  .topic em,blockquote em{font-variation-settings:"slnt" -12}
  #tools{font-size:12px}
  #tools #delete{border-top:1px solid var(--line);border-radius:0}
  .user{background:light-dark(#c2ecd9,#264d41)}
  #composer footer button{font-size:12px;padding:5px 16px}
  .more:hover,.more[aria-expanded=true],.fold:hover{background:var(--line)}
  #composer:not(:empty){border-top:1px solid var(--line)}
  #composer form{padding:10px;margin:14px;border:1px solid var(--line);border-radius:13px}
  #composer form:focus-within{border-color:var(--green)}
  #composer iframe{border:none;height:49px}
  #composer #route{background:var(--paper);padding:5px 0;max-width:70%}
  #composer footer button{padding:5px 16px;color:var(--paper);background:var(--green)}
  .source,blockquote div{font:400 11px/1.5 "Branch Source Code Pro",Consolas,monospace;color:var(--green)}
  #stream{border-left:2px solid var(--green);padding-left:12px}
  .error{padding:10px;border-left:3px solid #d99434}
  article{overflow:auto;overscroll-behavior:contain;padding:0 14px;max-height:48dvh;overflow-wrap:anywhere;scrollbar-width:thin}
  article:not(:empty){padding-bottom:12px}
  blockquote{margin:14px 0;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--paper)}
  blockquote div{justify-content:space-between;margin-bottom:4px}
  blockquote button{padding:0;font:inherit;color:inherit}
  p{white-space:pre-wrap}
  .user{padding:6px 13px;width:fit-content;max-width:90%;margin-left:auto;border-radius:9px 9px 2px 9px;background:light-dark(#c2ecd9,#264d41);color:var(--green)}
  form{border-top:1px solid var(--line);padding:10px}
  textarea{width:100%;resize:vertical;max-height:18vh}
  footer{padding:0;justify-content:space-between}
  small{opacity:.76}
  #reply{z-index:2147483647;box-shadow:0 0 0 2px var(--paper)}
  aside{z-index:2147483646}
  mark{background:light-dark(#c2ecd9,#285646);color:inherit;cursor:pointer;border-radius:3px}
  mark:hover{background:#21b49b77}
  blockquote{max-height:100px;overflow:auto;white-space:pre-wrap}
  .assistant{user-select:text}
  .prose :is(h1,h2,h3,h4,h5,h6){font-size:15px;line-height:1.35;margin:14px 0 6px;font-weight:650}
  .prose strong{font-weight:700}
  .prose p{white-space:normal;margin:6px 0 11px}
  .prose :is(ul,ol){padding-left:22px;margin:7px 0}
  .prose li{margin:4px 0}
  .prose blockquote{white-space:normal;max-height:none;border-left:3px solid var(--green)}
  .prose a{color:var(--green)}
  .prose code{font:12px/1.5 "Branch Source Code Pro",monospace;background:var(--soft);padding:2px 4px;border-radius:4px}
  .prose pre,.assistant table{display:block;overflow:auto;background:var(--soft);padding:8px;border-radius:8px}
  .prose pre code{padding:0}
  .prose :is(td,th){padding:5px;border-bottom:1px solid var(--line)}
  .prose hr{border:0;border-top:1px solid var(--line)}
  #empty{padding:0 16px 16px}
  #tools button:hover,.copy:hover{color:var(--green)}
  .copy{padding:6px 9px;font:400 11px "Branch Recursive",sans-serif;margin-top:6px}
  .copy:before{content:"";display:inline-block;width:6px;height:8px;border:1px solid;border-radius:1px;box-shadow:-2px 2px 0 -1px var(--card),-3px 3px 0 -1px currentColor;margin-right:7px}
  .assistant{margin-bottom:4px}
  #tools svg,.replyTo svg{width:14px;height:14px;vertical-align:-3px;margin-right:7px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .replyTo{font:500 12px "Branch Recursive",sans-serif;color:var(--green);padding:6px 9px}
  .topic em{font-weight:400}
  .node{min-width:0}
  .children{grid-template-columns:minmax(0,1fr)}
  #stream{animation:pulse 1.8s ease-in-out infinite}
  #stream.live{animation:none}
  @keyframes pulse{50%{opacity:.62}}
  @media(prefers-reduced-motion:reduce){#stream{animation:none}}
  #selectionBar{display:flex;align-items:center;background:var(--paper);border-radius:12px;padding:3px;gap:4px}
  #selectionBar:has(#reply[hidden]){display:none}
  #reply{font-size:12px;box-shadow:none}
  .palette{display:flex;align-items:center;padding:3px;justify-content:space-evenly}
  [data-color=mint]{--ink:light-dark(#168065,#72daaf)}
  [data-color=blue]{--ink:light-dark(#2469b4,#8abfff)}
  [data-color=amber]{--ink:light-dark(#ae6600,#ffc568)}
  [data-color=rose]{--ink:light-dark(#bf416d,#ff94bb)}
  .card .leaf:before,.swatch:before{background:var(--ink)}
  .card .fold,.card .topic[aria-expanded=true]{color:var(--ink)}
  mark[data-color]{background:color-mix(in srgb,var(--ink) 30%,transparent)}
  #tools .swatch,.swatch{width:22px;height:24px;padding:0;display:grid;place-items:center}
  .swatch:before{content:'';width:11px;height:11px;border-radius:50%}
  .swatch[aria-pressed=true]:before,.swatch:hover:before{outline:1px solid var(--ink);outline-offset:2px}
  .formula{font:1.1em "Cambria Math",serif;white-space:normal}
  .formula.block{display:block;max-width:100%;overflow-x:auto;text-align:center;padding:8px 0;scrollbar-width:thin}
  .formula mtext{font:12px "Branch Recursive",sans-serif}
  #close{margin-right:auto;position:relative;display:grid;place-items:center;width:32px;height:32px;padding:0;border-radius:8px;color:light-dark(#406657,#afc3c8)}
  #close:is(:hover,:focus-visible){background:var(--soft);color:var(--green)}
  #close .arrow{opacity:0;transform:translateX(-2px)}
  #close:is(:hover,:focus-visible) .arrow{opacity:1;transform:none}
  #close::after{content:attr(aria-label);position:absolute;top:calc(100% + 5px);left:0;z-index:5;white-space:nowrap;pointer-events:none;opacity:0;background:light-dark(#22333a,#f3fbff);color:var(--paper);font:400 12px "Branch Recursive",sans-serif;padding:5px 8px;border-radius:5px}
  #close:is(:hover,:focus-visible)::after{opacity:1}
  @media(prefers-reduced-motion:no-preference){
    #close .arrow{transition:opacity .14s,transform .14s}
    #close:is(:hover,:focus-visible)::after{transition:opacity .12s .28s}
  }
  </style>
  <div id="selectionBar"><button id="reply" hidden>↳ Reply in MarginFold</button></div>
  <div id="rail" hidden>
    <button id="toggle" aria-label="Open sidebar"><img width="24" height="24" alt="" style="border-radius:5px" src="${chrome.runtime.getURL?.('icons/48.png') || 'extension/icons/48.png'}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5"/>
        <path d="M8 3v18"/><path class="arrow" d="m16 9-3 3 3 3"/>
      </svg></button>
    <button id="railNew" aria-label="New branch"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4H8a5 5 0 0 0-5 5v7a5 5 0 0 0 5 5h7a5 5 0 0 0 5-5v-4M10 14l1-4 8-8 3 3-8 8z"/></svg></button>
    <button id="railSearch" aria-label="Search branches"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>
  </div>
  <aside hidden>
    <header><button id="close" aria-label="Close sidebar">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5"/>
        <path d="M8 3v18"/><path class="arrow" d="m13 9 3 3-3 3"/>
      </svg>
    </button><img width="24" height="24" alt="" style="border-radius:5px" src="${chrome.runtime.getURL?.('icons/48.png') || 'extension/icons/48.png'}"><strong>MarginFold</strong></header>
    <div id="actions">
      <button id="new">New branch</button>
      <button id="search" aria-expanded="false">Search branches</button>
    </div>
    <section id="find" hidden><div id="results"></div></section>
    <nav aria-label="Conversation branches"></nav>
    <div id="tools" hidden></div>
    <div id="empty">Highlight a sentence. Start a thread. Keep your place. Select text in a ChatGPT answer and choose <b>↳ Reply</b> to start a branch.</div>

    <div id="composer"></div>
  </aside>`
  const $ = s => root.querySelector(s)
  $('#new').prepend($('#railNew svg').cloneNode(true))
  $('#search').prepend($('#railSearch svg').cloneNode(true))
  const reply = $('#reply')
  const bar = $('#selectionBar')
  const colors=['mint','blue','amber','rose']
  function palette(parent,selected,choose){
    const group=add(parent,'div','','palette')
    for(const color of colors){
      const dot=add(group,'button','','swatch')
      dot.dataset.color=color
      dot.title='Highlight in '+color
      dot.setAttribute('aria-label',dot.title)
      dot.setAttribute('aria-pressed',color===selected)
      dot.onclick=()=>choose(color)
    }
  }
  let chosen
  palette(bar,null,color=>{
    chosen=color
    reply.click()
    chosen=undefined
  })
  bar.onmousedown=e=>e.preventDefault()
  let status, selected='lightning', choiceChanged=false, refreshing=false
  function renderStatus() {
    const routes=status?.routes || []

    const picker=$('#route')
    if (!picker) return
    picker.replaceChildren()
    for (const r of routes) picker.add(new Option(r.label,r.id))
    picker.value=selected
  }
  const runtimeId=chrome.runtime.id
  let expired=false
  const reconnect='Refresh this ChatGPT tab to reconnect MarginFold.'
  function available(error){
    if(expired) return false
    if(/extension context invalidated/i.test(error?.message) || chrome.runtime?.id!==runtimeId){
      expired=true
      status={error:reconnect}
      $('#empty').textContent=reconnect
      $('#empty').hidden=false
      $('#rail').title=reconnect
    }
    return !expired
  }
  async function readBranches(storageKey){
    if(!available()) return
    try{
      return await chrome.storage.local.get(storageKey)
    }catch(error){
      if(available(error) && storageKey===key){
        saveError='Could not load branches. '+reconnect
        $('#empty').textContent=saveError
        $('#empty').hidden=false
      }
    }
  }
  async function updateStatus() {
    if (refreshing || !available()) return
    refreshing=true
    try {
      status=await chrome.runtime.sendMessage({status:true})
      if (!choiceChanged && status.model) selected=status.model
    } catch(error){available(error);status={error:reconnect}}
    finally {refreshing=false}
    renderStatus()
  }

  updateStatus()
  window.addEventListener('focus',()=>{if(open) updateStatus()})
  const selector = '[data-message-author-role]'
  const turnSelector = 'article,[data-testid^="conversation-turn-"],[data-turn],.markdown'
  const excluded = 'nav,aside,header,footer,form,input,textarea,button,[role="textbox"],[contenteditable="true"],[role="complementary"],[aria-label*="side chat" i],[data-testid*="side-chat" i],[data-testid*="sidechat" i]'
  function messages() {
    const area = document.querySelector('main,[role="main"]') || document
    return [...area.querySelectorAll(selector+','+turnSelector)].filter(el => {
      if (el.closest(excluded)) return false
      if (el.matches(selector)) return true
      return !el.querySelector(selector) && !el.parentElement.closest(selector+','+turnSelector)
    })
  }
  function answers() {
    return messages().filter(el => (el.dataset.messageAuthorRole || el.dataset.turn) !== 'user')
  }
  function chatContext(origin) {
    const range = ranges.get(origin)
    const node = range?.startContainer
    const element = node?.nodeType === Node.TEXT_NODE ? node.parentElement : node
    const area = element?.closest('main,[role="main"]') || document.querySelector('main,[role="main"]')
    const turns = messages().filter(el => el.getClientRects().length && (!area || area.contains(el)))
    const context = turns.map(el => ({
      role:el.dataset.messageAuthorRole || el.dataset.turn || 'assistant',
      content:el.innerText.trim()
    })).filter(t => t.content && ['user','assistant'].includes(t.role))
    if (!area || (context.length && (!node || turns.some(el => el.contains(node))) &&
        context.some(t => t.role === 'user'))) return context

    // Some layouts have no turn wrappers. Read only the main region containing
    // the anchor, leaving controls, other panels and unsent drafts out.
    const skip = excluded + ',[hidden],[aria-hidden="true"],[contenteditable],script,style,template,[role="dialog"],[role="navigation"],[role="complementary"],[role="button"]'
    const walker = document.createTreeWalker(area,NodeFilter.SHOW_TEXT)
    const lines = []
    while (walker.nextNode()) {
      const text = walker.currentNode
      const parent = text.parentElement
      if (!text.data.trim() || parent.closest(skip) || !parent.checkVisibility({visibilityProperty:true})) continue
      lines.push(text.data.trim())
    }
    return lines.length ? [{role:'transcript',content:lines.join('\n')}] : context
  }
  function anchorElement(element) {
    if (!element || element.closest(excluded)) return null
    const role = element.closest(selector)
    if (role) return role.dataset.messageAuthorRole === 'assistant' ? role : null
    return answers().find(el => el.contains(element)) ||
      element.closest('main,[role="main"],p,li,pre')
  }
  const pageKey = () => 'branch:' + location.pathname
  let key, branches = [], active, selection, open = false
  const ranges = new Map()
  const snapshots=new WeakMap()
  const saves=new WeakMap()
  // History entries are immutable. Keep the old length without cloning message bodies on each keystroke.
  const snapshot=list=>new Map(list.map(b=>[b.id,{...b,history:b.history.slice()}]))
  let pendingSaves=0
  const temporary=new WeakSet()
  const blank=b=>temporary.has(b) && !b.title && !b.pinned && !b.color && !b.draft?.trim() && !b.question && !b.history.length
  let saveError=''
  const emptyHint=$('#empty').textContent
  const errors = new Map()
  const waiting = new Map()
  function pathTo(b) {
    const path = []
    while (b && !path.includes(b)) {
      path.unshift(b)
      b = branches.find(item => item.id === b.parent)
    }
    return path
  }

  function anchors() {
    ranges.clear()
    const byColor=new Map(colors.map(c=>[c,new Highlight()]))
    const all = new Highlight(), current = new Highlight()
    const candidates = answers()
    for (const b of branches) {
      if (b.parent || b.general) continue
      const el = b.fallback ? document.querySelectorAll(b.fallback)[b.index] :
        b.message ? candidates.find(a => a.dataset.messageId === b.message) : candidates[b.index]
      if (!el) continue
      let start = b.offset
      const text = el.textContent
      if (!text.startsWith(b.quote,start)) {
        start = text.indexOf(b.quote)
        if (start < 0 || start !== text.lastIndexOf(b.quote)) continue
      }
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      const range = new Range()
      let pos = 0
      while (walker.nextNode()) {
        const node = walker.currentNode
        const end = pos + node.length
        if (pos <= start && start < end) range.setStart(node,start-pos)
        if (end >= start+b.quote.length) {
          range.setEnd(node,start+b.quote.length-pos)
          all.add(range)
          byColor.get(b.color || 'mint')?.add(range)
          ranges.set(b,range)
          if (open && b === active) current.add(range)
          break
        }
        pos = end
      }
    }
    CSS.highlights.set('branch-quotes',all)
    for(const [color,highlight] of byColor) CSS.highlights.set('branch-'+color,highlight)
    CSS.highlights.set('branch-current',current)
  }

  const pattern=/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)|(?<!\\)\$([^\n$]+?)\$/g
  function mathText(parent,text){
    let cursor=0
    for(const match of text.matchAll(pattern)){
      const block=!!(match[1]||match[2])
      const node=document.createElement('span')
      node.className=block?'formula block':'formula'
      node.dataset.source=match[0]
      try{
        katex.render(match.slice(1).find(Boolean),node,{output:'mathml',displayMode:block,trust:false,maxExpand:500,maxSize:20})
      }catch{continue}
      parent.append(text.slice(cursor,match.index),node)
      cursor=match.index+match[0].length
    }
    parent.append(text.slice(cursor))
  }
  const markdown=markdownit({html:false,breaks:true})
  // Build DOM from tokens so model output cannot inject HTML or load remote images.
  function formatted(parent,content){
    const formulas=[]
    const masked=content.replace(/\uE000/g,'\uFFFD').replace(pattern,m=>'\uE000'+(formulas.push(m)-1)+'\uE001')
    const restore=s=>s.replace(/\uE000(\d+)\uE001/g,(_,i)=>formulas[i])
    function draw(tokens,container){
      let current=container
      for(const t of tokens){
        if(t.type==='inline'){draw(t.children,current);continue}
        if(t.nesting===-1){current=current.parentElement;if(t.block) current.append('\n');continue}
        if(t.nesting===1){
          current=add(current,t.hidden?'span':t.tag,'')
          if(t.type==='link_open'){
            const url=t.attrGet('href')
            if(/^https?:\/\//i.test(url)){
              current.href=url
              current.target='_blank'
              current.rel='noopener noreferrer'
            }
          }
        }else if(t.type==='code_inline') add(current,'code',restore(t.content))
        else if(t.type==='fence'||t.type==='code_block') add(add(current,'pre',''),'code',restore(t.content))
        else if(t.type==='hr') add(current,'hr','')
        else if(t.type.endsWith('break')){add(current,'br','');current.append('\n')}
        else if(t.content) mathText(current,restore(t.content))
        if(t.block && t.nesting===0) current.append('\n')
      }
    }
    draw(markdown.parse(masked,{}),parent)
  }
  function sourceText(range){
    const fragment=range.cloneContents()
    for(const formula of fragment.querySelectorAll('.formula')) formula.replaceWith(formula.dataset.source)
    return fragment.textContent
  }
  function highlightReplies(p,children,content){
    // Count math as its original TeX, matching sourceText() when creating a selection.
    const range=new Range()
    range.selectNodeContents(p)
    const visible=sourceText(range)
    for(const child of children){
      let start=child.offset
      if(!child.formatted && content!==visible){
        const occurrence=content.slice(0,start).split(child.quote).length
        start=-1
        for(let i=0;i<occurrence;i++){
          start=visible.indexOf(child.quote,start+1)
          if(start<0) break
        }
      }
      if(start<0 || !visible.startsWith(child.quote,start)) continue
      const end=start+child.quote.length
      let pos=0
      function walk(parent){
        for(const node of [...parent.childNodes]){
          const formula=node.classList?.contains('formula')
          if(!formula && node.nodeType!==Node.TEXT_NODE){walk(node);continue}
          const from=pos
          pos+=(formula?node.dataset.source:node.data).length
          if(pos<=start || from>=end || from===pos || node.parentElement.closest('mark')) continue
          if(!formula && end<pos) node.splitText(end-from)
          const part=!formula && start>from?node.splitText(start-from):node
          const mark=document.createElement('mark')
          part.replaceWith(mark)
          mark.append(part)
          mark.dataset.color=child.color || 'mint'
          mark.title='Open nested branch'
          mark.onclick=()=>{
            if(root.getSelection()?.isCollapsed===false) return
            active=child
            render()
          }
        }
      }
      walk(p)
    }
  }
  function showReply() {
    reply.hidden = true
    const sel = getSelection()
    if (key !== pageKey()) return
    const local = root.getSelection?.()
    const nested = local?.rangeCount && !local.isCollapsed && local.anchorNode?.getRootNode() === root
    // A real drag inside a closed shadow root can look collapsed to the document.
    if (!nested && (!sel.rangeCount || sel.isCollapsed)) return
    const range = (nested ? local : sel).getRangeAt(0).cloneRange()
    if(nested){
      const formula=node=>(node.parentElement || node).closest('.formula')
      const start=formula(range.startContainer),end=formula(range.endContainer)
      if(start) range.setStartBefore(start)
      if(end) range.setEndAfter(end)
    }
    const node = range.commonAncestorContainer
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement
    const el = nested ? element.closest(".assistant") : anchorElement(element)
    if (!el || !el.contains(range.endContainer)) return
    const raw=nested?sourceText(range):range.toString()
    const quote = raw.trim()
    if (!quote) return
    const prefix = new Range()
    prefix.selectNodeContents(el)
    prefix.setEnd(range.startContainer,range.startOffset)
    const offset = (nested?sourceText(prefix):prefix.toString()).length + raw.indexOf(quote)
    let index = answers().indexOf(el)
    const fallback = index < 0 ? el.localName : undefined
    if (fallback) index = [...document.querySelectorAll(fallback)].indexOf(el)
    selection = nested ? {quote,offset,formatted:true,parent:active.id,turn:Number(el.dataset.turn),turnId:active.history[Number(el.dataset.turn)]?.turnId} :
      {quote,offset,message:el.dataset.messageId,index,fallback,label:sel.toString().trim() || quote}
    const rect = [...range.getClientRects()].filter(r => r.bottom > 0 && r.top < innerHeight).at(-1)
    if (!rect) return
    reply.hidden = false
    bar.style.left = Math.max(4,Math.min(rect.right,innerWidth-bar.offsetWidth-8))+'px'
    bar.style.top = Math.max(4,rect.bottom+52 < innerHeight ? rect.bottom+8 : rect.top-46)+'px'
  }
  document.addEventListener('selectionchange',showReply,true)
  document.addEventListener('pointerup',() => requestAnimationFrame(showReply),true)
  document.addEventListener('scroll',() => {
    if (!reply.hidden) requestAnimationFrame(showReply)
  },true)
  reply.onmousedown = e => e.preventDefault()
  reply.onclick = () => {
    if (key !== pageKey()) return
    active = branches.find(b => b.parent === selection.parent && b.turn === selection.turn && b.fallback === selection.fallback && b.message === selection.message && b.index === selection.index &&
      b.offset === selection.offset && b.quote === selection.quote)
    if (!active) {
      active = {...selection, color:chosen || 'mint', id:crypto.randomUUID(), history:[]}
      branches.push(active)
      persist()
    }
    if(chosen && active.color!==chosen){active.color=chosen;persist()}
    getSelection().removeAllRanges()
    reply.hidden = true
    endSearch()
    open = true
    render()
    focusComposer()
  }
  chrome.runtime.onMessage?.addListener(msg => {
    if (msg.reply || msg.toggle) {
      showReply()
      if (!reply.hidden) return reply.click()
    }
    if (msg.toggle) { open = !open; render() }
  })
  document.addEventListener('click', event => {
    if (!getSelection().isCollapsed || event.target === host ||
        event.target.closest('a,button') || key !== pageKey()) return
    for (const [b,range] of ranges) {
      if (![...range.getClientRects()].some(r => event.clientX >= r.left &&
          event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom)) continue
      active = b
      endSearch()
    open = true
      render()

      break
    }
  })
  $('#toggle').onclick = $('#close').onclick = () => { open = !open; render() }
  root.addEventListener('keydown', e => {
    e.stopPropagation()
    if(e.key==='Escape'){
      if(!$('#find').hidden) endSearch()
      else if(!$('#tools').hidden) closeMenu()

      else {open=false;render()}
    }
  })

  function add(parent, tag, text, cls='') {
    const el = document.createElement(tag)
    el.textContent = text
    el.className = cls
    parent.append(el)
    return el
  }
  $('#railNew').onclick = $('#new').onclick = () => {
    endSearch()
    open=true
    active=branches.find(blank)
    if(!active){
      active={id:crypto.randomUUID(),general:true,quote:'Current conversation',history:[]}
      temporary.add(active)
      branches.push(active)
    }
    render()
    focusComposer()
  }

  // Parent-page shortcuts see retargeted shadow events before the input can
  // stop them. A separate document keeps typing, paste and IME events local.
  function field(form, single = false) {
    const frame = add(form,'iframe','')
    frame.title = form.id==='lookup' ? 'Search branches' : single ? 'Branch name' : 'Branch question'
    const doc = frame.contentDocument
    doc.fonts.add(composerFace)
    doc.body.style.cssText = 'margin:0;height:100vh;overflow:hidden'
    const input = doc.createElement(single ? 'input' : 'textarea')
    input.setAttribute('aria-label',frame.title)
    input.style.cssText = 'display:block;box-sizing:border-box;width:100%;height:100%;resize:none;background:transparent;border:0;outline:none;font:400 13px/1.5 "Branch Recursive",Segoe UI, sans-serif;padding:7px 10px;user-select:text;color:'+getComputedStyle(form).color
    doc.documentElement.style.colorScheme='light dark'
    input.style.fontVariationSettings='"wght" 400, "CASL" 0, "MONO" 0'
    input.style.color='light-dark(#22333a,#e5f6ff)'
    const style=doc.createElement('style')
    style.textContent='textarea::placeholder,input::placeholder{font-family:"Branch Recursive",sans-serif;font-weight:400;color:light-dark(#557168,#849da1);opacity:1}'
    doc.head.append(style)
    doc.body.append(input)
    input.onfocus = () => frame.style.borderColor='var(--green)'
    input.onblur = () => frame.style.borderColor=''
    input.onkeydown = e => {
      if (!e.isTrusted || e.isComposing || e.keyCode === 229) return
      if (e.key === 'Escape') {
        e.preventDefault()
        if(form.id==='lookup') endSearch()
        else if (single) closeMenu()
        else { open=false; render() }
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        if (!e.repeat && input.value.trim()) form.requestSubmit()
      }
    }
    return input
  }
  const findPanel=$('#find')
  const results=$('#results')
  function endSearch(){
    findPanel.hidden=true
    $('#lookup')?.remove()
    results.replaceChildren()
    $('#search').setAttribute('aria-expanded','false')
  }
  function branchTitle(b){
    return b.title || ((b.whole || b.general) && (b.history[0]?.content || b.question)) || b.label || b.quote
  }
  function searchBranches(query){
    const term=query.trim().toLowerCase()
    results.replaceChildren()
    for(const b of branches){
      const title=branchTitle(b)
      const match=[title,b.label,b.quote,b.draft,b.question,...b.history.map(t=>t.content)]
        .find(text=>text && text.toLowerCase().includes(term))
      if(!match) continue
      const row=add(results,'button','')
      const parents=pathTo(b).slice(0,-1).map(branchTitle)
      if(parents.length) add(row,'small',parents.join(' › '))
      add(row,'strong',title)
      if(match!==title){
        const start=Math.max(0,match.toLowerCase().indexOf(term)-24)
        add(row,'small',(start?'…':'')+match.slice(start,start+120))
      }
      row.onclick=()=>{endSearch();active=b;render()}
    }
    if(!results.childElementCount) add(results,'p',term?'No matching branches':'No branches yet')
  }
  $('#railSearch').onclick=$('#search').onclick=()=>{
    if(!findPanel.hidden){endSearch();return}
    if(!open){open=true;render()}
    closeMenu()
    findPanel.hidden=false
    $('#search').setAttribute('aria-expanded','true')
    const form=document.createElement('form')
    form.id='lookup'
    findPanel.prepend(form)
    const input=field(form,true)
    input.placeholder='Search branches…'
    input.oninput=()=>searchBranches(input.value)
    const dismiss=add(form,'button','')
    dismiss.type='button'
    dismiss.setAttribute('aria-label','Close search')
    dismiss.onclick=endSearch
    form.onsubmit=e=>{e.preventDefault();results.querySelector('button')?.click()}
    searchBranches('')
    input.focus({preventScroll:true})
  }
  function focusComposer() {
    $('#composer iframe')?.contentDocument.querySelector('textarea')?.focus({preventScroll:true})
  }
  function closeMenu(){
    $('#tools').hidden=true
    $('#tools').replaceChildren()
    root.querySelector('.more[aria-expanded=true]')?.setAttribute('aria-expanded','false')
  }
  root.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#tools,.more')) closeMenu()
  })
  document.addEventListener('pointerdown',e=>{if(e.target!==host)closeMenu()},true)
  $('nav').addEventListener('scroll',closeMenu)
  const icons={
    pin:'M15 3l6 6-3 1-4 5v4l-9-9h4l5-4z M10 14l-7 7',
    rename:'M4 16L16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1z M14 6l4 4',
    delete:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    reply:'M9 5l-6 6 6 6 M3 11h10q8 0 8 8'
  }
  function icon(button,id){
    const ns='http://www.w3.org/2000/svg'
    const svg=document.createElementNS(ns,'svg')
    svg.setAttribute('viewBox','0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    const path=document.createElementNS(ns,'path')
    path.setAttribute('d',icons[id])
    svg.append(path)
    button.prepend(svg)
  }
  function controls(b,anchor) {
    const tools=$('#tools')
    const wasOpen=anchor.getAttribute('aria-expanded')==='true'
    closeMenu()
    if(wasOpen)return
    anchor.setAttribute('aria-expanded','true')
    tools.className=''
    tools.style.top=Math.min(anchor.getBoundingClientRect().bottom-$('aside').getBoundingClientRect().top,Math.max(4,$('aside').clientHeight-232))+'px'
    tools.hidden=false
    const button = (id,text,action) => {
      const el = add(tools,'button',text)
      el.id = id
      if(icons[id]) icon(el,id)
      el.onclick = action
      return el
    }
    palette(tools,b.color || 'mint',color=>{
      b.color=color
      persist()
      render()
    })
    if (b.parent) button('up','↑ Parent',() => {
      active = branches.find(item => item.id === b.parent)
      render()
    })
    button('pin',b.pinned?'Unpin':'Pin',()=>{ b.pinned=!b.pinned; persist(); render() })
    button('rename','Rename',() => {
      tools.replaceChildren()
      tools.className="edit"
      const form = add(tools,'form','')
      const input = field(form,true)
      input.id = 'title'
      input.maxLength = 80
      input.setAttribute('aria-label','Branch name')
      input.value = b.title || (b.general ? '' : b.quote.slice(0,80))
      add(form,'button','Save')
      button('cancel','Cancel',closeMenu)
      form.onsubmit = e => {
        e.preventDefault()
        b.title=input.value.trim()
        persist()
        render()
      }
      input.focus({preventScroll:true})
      input.select()
    })
    const subtree = branches.filter(item => pathTo(item).includes(b))
    button('delete','Delete',() => {
      tools.replaceChildren()
      tools.className="edit"
      add(tools,'span',subtree.length===1 ? 'Delete this branch?' : 'Delete this branch and '+(subtree.length-1)+' nested?')
      button('cancel','Cancel',closeMenu)
      button('confirm','Delete',() => {
        for (const item of subtree) {

          errors.delete(item)
          branches.splice(branches.indexOf(item),1)
        }
        if(subtree.includes(active)) active = branches.find(item => item.id === b.parent)
        persist()
        render()
      })
    }).disabled = subtree.some(item => waiting.has(item))
  }

  const sidebar=$('aside')
  let slide
  function showSidebar(visible){
    if(visible===!sidebar.inert && !sidebar.hidden) return
    if(!visible && sidebar.hidden) return
    const start=sidebar.hidden?{transform:'translateX(calc(100% + 16px))',opacity:0}:
      {transform:getComputedStyle(sidebar).transform,opacity:getComputedStyle(sidebar).opacity}
    slide?.cancel()
    sidebar.inert=!visible
    sidebar.hidden=false
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      sidebar.hidden=!visible
      return
    }
    const end=visible?{transform:'translateX(0)',opacity:1}:{transform:'translateX(calc(100% + 16px))',opacity:0}
    slide=sidebar.animate([start,end],{duration:visible?220:180,easing:'cubic-bezier(.22,.75,.25,1)'})
    slide.onfinish=()=>{if(!open) sidebar.hidden=true}
  }

  function render() {
    for(const b of [...branches]){
      if(blank(b) && (b!==active || !open)){
        branches.splice(branches.indexOf(b),1)
        if(b===active) active=null
      }
    }
    anchors()
    $('#rail').hidden=open
    if(!open) endSearch()
    showSidebar(open)
    if(!open){closeMenu();return}
    const nav = $('nav')
    nav.replaceChildren()
    $('#composer').replaceChildren()
    closeMenu()
    $('#empty').textContent=expired?reconnect:saveError || emptyHint
    $('#empty').hidden = !!branches.length && !saveError && !expired
    const groups = new Map()
    for (const item of branches) {
      const parent=item.parent || null
      if (!groups.has(parent)) groups.set(parent,[])
      groups.get(parent).push(item)
    }
    const path=pathTo(active)
    const hiddenParents=path.slice(0,-1).filter(item=>item.folded)
    if(hiddenParents.length){
      for(const item of hiddenParents) item.folded=false
      persist()
    }
    const log=document.createElement('article')
    function draw(container,parent,depth) {
      const siblings=groups.get(parent) || []
      siblings.sort((x,y)=>Number(!!y.pinned)-Number(!!x.pinned))
      for(const b of siblings){
        const node=add(container,'div','','node')
        const card=add(node,'div','','card')
        card.dataset.color=b.color || 'mint'
        const entry=add(card,'div','','entry')
        const hasChildren=groups.has(b.id)
        const arrow=add(entry,hasChildren?'button':'span','',hasChildren?'fold':'leaf')
        const row=add(entry,'button',b.pinned?'★':'','topic')
        row.dataset.id=b.id
        row.setAttribute('aria-expanded',active===b)
        const title=branchTitle(b)
        const name=add(row,'span',title)
        if(!b.general && title!==(b.label || b.quote))
          add(name,'em',b.label || b.quote)
        add(row,'small',waiting.has(b)?'…':b.history.length/2)
        row.title=title
        const more=add(entry,'button','','more')
        more.setAttribute('aria-label','Actions for '+title)
        more.setAttribute('aria-expanded','false')
        more.onclick=()=>controls(b,more)
        row.onclick=()=>{
          if(active!==b){active=b;render();return}
          active=null
          row.setAttribute('aria-expanded','false')
          $('#composer').replaceChildren()
          log.inert=true
          if(matchMedia('(prefers-reduced-motion: reduce)').matches) log.remove()
          else {
            log.style.overflow='hidden'
            log.animate([{height:log.offsetHeight+'px',opacity:1},{height:'0px',paddingBottom:0,opacity:0}],
              {duration:160,easing:'ease-in',fill:'forwards'}).onfinish=()=>log.remove()
          }
          anchors()
        }
        if(active===b) card.append(log)
        if(!hasChildren) continue
        const children=add(node,'div','','children')
        children.style.setProperty('--indent',depth<5?'19px':depth<15?'7px':'2px')
        const body=add(children,'div','','childBody')
        const syncFold=()=>{
          children.inert=!!b.folded
          arrow.setAttribute('aria-expanded',!b.folded)
          arrow.title=(b.folded?'Expand':'Collapse')+' sub-branches of '+title
          arrow.setAttribute('aria-label',arrow.title)
        }
        syncFold()
        arrow.onclick=()=>{
          b.folded=!b.folded
          syncFold()
          persist()
          if(b.folded && active && children.contains(log)){
            active=null
            $('#composer').replaceChildren()
            const topic=children.querySelector('.topic[aria-expanded=true]')
            topic.setAttribute('aria-expanded','false')
            log.remove()
          }
        }
        draw(body,b.id,depth+1)
      }
    }
    draw(nav,null,0)
    const b = active
    if (!b || !open) return
    if(!b.general){
      const quote=add(log,'blockquote','')
      const bar=add(quote,'div','Anchored passage')
      const range=ranges.get(b)
      if(range || b.parent){
        const jump=add(bar,'button',range?'Jump to text':'Open parent')
        jump.onclick=()=>{
          if(range) range.startContainer.parentElement.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
          else { active=path.at(-2); render() }
        }
      }
      mathText(add(quote,'em',''),b.label || b.quote)
    }
    b.history.forEach(({role,content,source},turn) => {
      if (source) { const label=add(log,'small',source.split(' ? ')[0].split('/').pop().replace(':free','').replaceAll('-',' '),'source'); label.title=source }
      const p = add(log,role==='assistant'?'div':'p','',role)
      if(role==='assistant') p.classList.add('prose')
      p.dataset.turn = turn
      const children = branches.filter(item => !item.whole && item.parent === b.id && (item.turnId ? item.turnId===b.history[turn].turnId : item.turn===turn))
        .sort((x,y) => x.offset-y.offset)
      if(role==='assistant') formatted(p,content)
      else mathText(p,content)
      if(children.length) highlightReplies(p,children,content)
      if(role==='assistant'){
        const respond=add(log,'button','Reply','replyTo')
        icon(respond,'reply')
        respond.title='Start a new branch under this answer'
        respond.onclick=()=>{
          if(key!==pageKey() || active!==b) return
          const quote=content.trim()
          active={id:crypto.randomUUID(),parent:b.id,turn,turnId:b.history[turn].turnId,whole:true,quote,history:[]}
          branches.push(active)
          b.folded=false
          persist()
          render()
          focusComposer()
        }
        const copy=add(log,'button','Copy reply','copy')
        copy.onclick=async()=>{
          try { await navigator.clipboard.writeText(content); copy.textContent='Copied ✓' }
          catch { copy.textContent='Select text to copy' }
          setTimeout(()=>copy.textContent='Copy reply',1600)
        }
      }
    })
    if (waiting.has(b)) {
      add(log,'p',b.question,'user')
      const job = waiting.get(b)
      add(log,'small',job.source || 'Kilo','source').id='liveModel'
      const stream=add(log,'div','','prose')
      stream.id='stream'
      if(job.answer) formatted(stream,job.answer)
      else stream.textContent=job.stage || 'Connecting…'
      const stop = add($('#composer'),'button','Stop')
      stop.id = 'stop'
      stop.onclick = () => job.cancel()
    } else {
      if (errors.has(b)) add(log,'p',errors.get(b),'error')
      else if (b.question) add(log,'small','Unfinished question. Check before resending.')
      const form = add($('#composer'),'form','')
      const input = field(form)
      input.rows = 2
      input.required = true
      input.placeholder = b.general ? 'Ask about this conversation…' : 'Ask about this passage…'
      input.value = b.draft ?? b.question ?? ''
      input.oninput = () => {
        b.draft=input.value
        persist()
      }
      const disclosure=add(form,'small','Ask sends your question, relevant ChatGPT conversation text, and this branch’s history to Kilo and its model providers.')
      disclosure.id='data-disclosure'
      const footer = add(form,'footer','')
      const picker=add(footer,'select','')
      picker.id='route'
      picker.setAttribute('aria-label','Preferred model · automatic fallback')
      picker.onchange=async()=>{
        if(!available()) return
        selected=picker.value
        choiceChanged=true
        try{await chrome.runtime.sendMessage({select:selected})}catch(error){available(error)}
        renderStatus()
      }
      renderStatus()
      const submit = add(footer,'button',errors.has(b) ? 'Retry' : 'Ask')
      submit.setAttribute('aria-describedby','data-disclosure')

      submit.title = 'Enter to send · Shift+Enter for a new line'
      form.onsubmit = e => { e.preventDefault(); ask(b,input.value.trim()) }
    }
    log.scrollTop = log.scrollHeight
    const card=log.parentElement
    if(!card) return
    nav.scrollTop+=card.getBoundingClientRect().top-nav.getBoundingClientRect().top-12
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      log.animate([{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],180)
  }

  // Diff against this tab's last snapshot, never against another tab's newer data.
  async function persist(storageKey=key,list=branches) {
    if(!available()) return false
    const next=snapshot(list.filter(b=>!blank(b)))
    const prior=saves.get(list)
    const write=async()=>saveSnapshot(storageKey,list,next)
    const pending=prior ? prior.then(write,write) : write()
    saves.set(list,pending)
    pendingSaves++
    try{
      return await pending
    }finally{
      pendingSaves--
      if(saves.get(list)===pending) saves.delete(list)
    }
  }

  async function saveSnapshot(storageKey,list,next) {
    if(!available()) return false
    const base=snapshots.get(list) || new Map()
    const changes=[]
    for(const [id,b] of next){
      const old=base.get(id)
      if(!old){changes.push({id,create:b});continue}
      const fields={}, unset=[]
      for(const name of new Set([...Object.keys(old),...Object.keys(b)])){
        if(name==='history' || old[name]===b[name]) continue
        if(b[name]===undefined) unset.push(name)
        else fields[name]=b[name]
      }
      const append=b.history.slice(old.history.length)
      if(unset.length || append.length || Object.keys(fields).length)
        changes.push({id,fields,unset,append,previous:Object.fromEntries(unset.map(k=>[k,old[k]]))})
    }
    for(const [id,remove] of base) if(!next.has(id)) changes.push({id,remove})
    if(!changes.length) return true
    try{
      const result=await chrome.runtime.sendMessage({save:{key:storageKey,changes}})
      if(!result?.ok) throw Error(result?.error || 'Refresh this tab to reconnect.')
      snapshots.set(list,next)
      if(list===branches && saveError){
        saveError=''
        $('#empty').textContent=emptyHint
        $('#empty').hidden=!!list.length
      }
      return true
    }catch(err){
      if(available(err) && list===branches){
        saveError='Could not save locally. '+err.message
        $('#empty').hidden=false
        $('#empty').textContent=saveError
      }
      return false
    }
  }

  function requestAnswer(b,job,prompt) {
    return new Promise((resolve,reject)=>{
      const port = chrome.runtime.connect({name:'branch'})
      job.cancel = () => {
        port.disconnect()
        reject(Error('Stopped. Your question is ready to edit.'))
      }
      port.onDisconnect.addListener(()=>{
        const message = available() ? chrome.runtime.lastError?.message : reconnect
        reject(Error(message || 'Background connection closed. Please retry.'))
      })
      port.onMessage.addListener(msg=>{
        if (msg.reset) {
          job.answer=''
          job.source=''
          if(active===b && open) $('#stream')?.classList.remove('live')
        }
        if (msg.usage?.tokens!=null) job.source+=' · '+msg.usage.tokens+' tokens'
        if (msg.stage) {
          job.stage=msg.stage
          if (active===b && open && $('#stream')) $('#stream').textContent=job.stage
        }
        if (msg.route || msg.actualModel) {
          if (msg.route) job.route=msg.route
          const label=status?.routes?.find(r=>r.id===job.route)?.label || 'Kilo'
          job.source=msg.actualModel || label
          if (active===b && open && $('#liveModel')) $('#liveModel').textContent=job.source
        }
        if (msg.answer) job.answer=msg.answer
        if (msg.chunk) {
          job.answer += msg.chunk
          if (active === b && open && $('#stream')) {
            const stream=$('#stream')
            stream.classList.add('live')
            if(!job.paint) job.paint=setTimeout(()=>{
              job.paint=null
              if(!stream.isConnected || !job.answer) return
              const log=stream.parentElement
              const atBottom=log.scrollHeight-log.scrollTop-log.clientHeight<50
              stream.replaceChildren()
              formatted(stream,job.answer)
              if(atBottom) log.scrollTop=log.scrollHeight
            },80)
          }
        }
        if (msg.done || msg.error) {
          if (msg.error) reject(Error(msg.error))
          else resolve(job.answer.trim())
          port.disconnect()
        }
      })
      port.postMessage({...prompt,model:job.choice})
    })
  }

  async function ask(b,question) {
    if(!available()) return
    if (!question || key !== pageKey() || waiting.has(b)) return
    if (!status?.routes?.some(r=>selected===r.id)) {
      b.draft=question
      persist()
      errors.set(b,status?.error ? status.error+'. Your draft is kept. Try again.' : 'Refresh the page to load the model picker.')
      render()
      updateStatus()
      return
    }
    const list = branches, storageKey = key
    const path = pathTo(b)
    const context = chatContext(path[0])
    const chain = path.map(item => ({
      passage:item.label || item.quote,
      conversation:item.history
    }))
    const prompt = {context,chain,question}
    const turnId=crypto.randomUUID()
    const job = {choice:selected,answer:'',cancel:()=>{job.stopped=true}}
    waiting.set(b,job)
    b.question = question
    delete b.draft
    errors.delete(b)
    render()
    try {
      if(!await persist(storageKey,list)) throw Error('Save failed. Your question is kept in this tab.')
      if (job.stopped) throw Error('Stopped.')
      const answer = await requestAnswer(b,job,prompt)
      b.history.push({role:'user',content:question},{role:'assistant',content:answer,source:job.source,turnId})
      delete b.question
      await persist(storageKey,list)
    } catch (err) {
      errors.set(b,err.message)
    } finally {
      waiting.delete(b)
      updateStatus()
      if (branches === list && active===b) {
        const focused = root.activeElement?.closest('#composer')
        render()
        if (focused && active === b && open) focusComposer()
      }else if(branches===list){
        const row=[...root.querySelectorAll('.topic')].find(item=>item.dataset.id===String(b.id))
        if(row) row.querySelector('small').textContent=b.history.length/2
      }
    }
  }
  async function sync() {
    const next = pageKey()
    if (key === next) return
    for (const job of waiting.values()) job.cancel()
    saveError=''
    errors.clear()
    key = next
    branches = []
    open = false
    active = null
    reply.hidden = true
    render()
    const saved = await readBranches(next)
    if (saved && key === next) {
      const loaded=saved[next] || []
      const localIds=new Set(branches.map(b=>b.id))
      branches.unshift(...loaded.filter(b=>!localIds.has(b.id)))
      snapshots.set(branches,new Map([...snapshot(loaded),...(snapshots.get(branches)||[])]))
      render()
    }
  }
  sync()
  // On returning to a tab, pick up other tabs' work without rebuilding a live editor.
  window.addEventListener('focus',async()=>{
    const list=branches, base=snapshots.get(list)
    const idle=()=>base && base===snapshots.get(branches) && list===branches &&
      !pendingSaves && !waiting.size && !saveError && !branches.some(blank) &&
      !root.activeElement?.matches('iframe') && $('#tools').hidden && key===pageKey()
    if(!idle()) return
    const saved=await readBranches(key)
    if(!saved || !idle() || !saved[key] || JSON.stringify(saved[key])===JSON.stringify(list)) return
    branches=saved[key]
    snapshots.set(branches,snapshot(branches))
    active=branches.find(b=>b.id===active?.id)
    render()
  })
  let timer
  new MutationObserver(() => {
    if (!host.isConnected) document.body.append(host)
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (key !== pageKey()) sync()
      else {
        if (branches.length) anchors()

      }
    },180)
  }).observe(document.body,{childList:true,subtree:true,characterData:true})
})()









