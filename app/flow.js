(()=>{
 const hosts=['1.tongji.edu.cn','canvas.tongji.edu.cn','192.0.2.1','mips246.tongji.edu.cn','oj.tongji.edu.cn','192.0.2.1:2080']
 const p=typeof customSlot==="number"?customSlot:hosts.indexOf(location.host)
 if(p<0||window.jstFlow||window!==top)return
 const shell=document.createElement('div'),root=shell.attachShadow({mode:'closed'})
 shell.style='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483646!important;display:block!important;'
 const style=document.createElement('style')
 style.textContent='*{box-sizing:border-box}main{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;background:#f3f6fb;color:#1b2b46;font:16px/1.65 "Segoe UI","Microsoft YaHei",sans-serif;padding:26px 5vw 80px}article{max-width:1040px;margin:auto}header,section,nav{display:flex;align-items:center;gap:12px}header{margin-bottom:16px}h2{font-size:24px;margin:0 auto 0 0;color:#083da6}h3{font-size:16px;margin:22px 0 8px}button,input,select{font:inherit;font-size:14px;border:1px solid #dce4ef;background:white;color:#083da6;border-radius:9px;padding:10px 14px;max-width:100%}button{cursor:pointer;flex:none}button:hover{background:#e8effb}button.primary{background:#083da6;color:white}nav{flex-wrap:wrap;gap:8px}section{padding:16px 20px;background:white;border:1px solid #e3e9f2;border-radius:12px;margin:8px 0}section>div{flex:1;overflow-wrap:anywhere}small{display:block;color:#596b83;font-size:14px;white-space:pre-line}input[type=search]{width:100%;margin-top:16px}aside{background:white;border-radius:14px;padding:24px;margin:16px 0;border:1px solid #dce4ef}aside input,aside select{display:block;margin:14px 0}aside p{overflow-wrap:anywhere}.warn{color:#aa2514}.ok{color:#067354}button:disabled{opacity:.45;cursor:default} @media(max-width:620px){main{padding:16px 12px 60px;font-size:15px}section,aside{padding:12px}h2{font-size:18px}header,nav,section{gap:6px}small{font-size:13px}button{padding:10px}header{flex-wrap:wrap}section button{max-width:34%;white-space:normal}}'
 root.append(style)
 function el(parent,tag,txt,cl){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cl)n.className=cl;parent.append(n);return n}
 const main=el(root,'main'),body=el(main,'article')
 function btn(parent,title,fn,primary=false){
  const b=el(parent,'button',title,primary?'primary':'')
  b.type='button';b.onclick=fn;return b
 }
 let raw=false,busy=false,last='',search='',stopAuto=false,attached=false
 function hide(){shell.remove();raw=true;stopAuto=true}
 function active(){return ![...document.querySelectorAll('input[type=password]')].some(x=>x.getClientRects().length)&&!/\/(login|oauth|authserver)/i.test(location.pathname)}
 const found=new Map()
 function collect(m){
  const remember=(id,title)=>{if(id&&title&&found.size<200)found.set(id,title.slice(0,200))}
  if(p>=7)for(const x of m.entries)if(!/已提交|已关闭|已结束|Submitted|Closed/i.test(x.detail))remember((x.node?.pathname||location.pathname)+'|'+x.title,x.title)
  if(p===1)for(const entry of m.entries){
   const path=entry.node?.pathname
   if(/^\/courses\/\d+\/assignments\/\d+$/.test(path)&&!/已关闭|已结束|Closed|已提交|已计分|分数:/.test(entry.detail))remember(path,entry.title)
  }
  if(p===2)for(const x of m.files)if(!/第\s*\d+\s*次|已提交/.test(x.detail))remember(x.title+'|'+(x.detail.match(/\d{4}-\d+-\d+/)?.[0]||''),x.title)
  if(p===3)for(const x of m.entries)if(!/重新|重交/.test(x.label))remember(location.pathname+'|'+x.title,x.title)
  if(p===4)for(const x of m.entries)if(x.node?.pathname?.includes('/assignments/problems_list/')&&!/Closed|已结束|已关闭/i.test(x.detail))remember(x.node.pathname,x.title)
  if(p===5)for(const x of m.entries)if(!/已结束|已提交|已关闭/.test(x.detail))remember(x.title+'|'+(x.detail.match(/\d{4}年\d+月\d+日/)?.[0]||''),x.title)
 }
 if(p>=7)window.jstRead=()=>{
  const entries=active()?workflow(document,location,p).entries:[]
  return {p,section:location.pathname,at:Date.now(),rows:entries.map(x=>x.title+' '+x.detail),names:entries.map(x=>x.title),links:entries.map(x=>x.node?.href||''),dates:entries.map(x=>x.detail.match(/20\d\d-\d\d-\d\d \d\d:\d\d/)?.[0]||'')}
 }
 window.jstFresh=()=>{if(active())collect(workflow(document,location,p));return [...found]}
 if(p===2)window.jstStudent=()=>{
  if(!active())return null
  const text=document.body.innerText.slice(0,1500)
  const id=text.match(/学号\s*[:：]\s*([A-Za-z0-9-]{4,24})/)?.[1]
  const name=text.match(/姓名\s*[:：]\s*([一-龥·A-Za-z]{1,30})/)?.[1]
  const grade=text.match(/年级\s*[:：]\s*(\d{4})/)?.[1]
  return id&&name?{id,name,grade}:null
 }


 function original(e){
  hide()
  if(e){e.scrollIntoView({block:'center'});e.animate([{outline:'4px solid #083da6'},{outline:'4px solid transparent'}],{duration:1400,iterations:3})}
 }
 function launch(entry){
  const a=entry.node
  if(!a?.isConnected)return paint(true)
  if(p>=7){if(a.origin===location.origin&&a.protocol==='https:'){if(a.getAttribute('href')==='#')original(a);else location.assign(a.href)}return}
  if(p===4&&a.matches('h2 a')){a.click();setTimeout(()=>paint(true),350);return}
  if(p===1&&a.matches('.submit_assignment_link')&&!confirm('准备进入「'+entry.label+'」？请核对已有提交记录。'))return
  if(p===3&&/重新/.test(entry.label)&&!confirm('打开实验重新提交页面？请核对原有记录。'))return
  if(a.tagName==='A'&&a.origin===location.origin&&a.pathname!==location.pathname&&!a.hasAttribute('onclick')&&a.getAttribute('href')!=='#'){
    location.assign(a.href);return
  }
  hide();a.click()
  if(p===5||a.matches('.submit_assignment_link'))setTimeout(()=>{raw=false;stopAuto=false;paint(true)},600)
 }
 function compose(item){
  busy=true
  const field=item.field,form=field.form,addr=location.href
  body.replaceChildren();main.scrollTop=0
  btn(body,'‹ 返回清单',()=>{busy=false;paint(true)})
  const panel=el(body,'aside')
  el(panel,'h2',item.title);el(panel,'small',item.detail)
  if(item.kb)el(panel,'p','文件上限 '+item.kb+' KB　请保持指定文件名。')
  let lang
  if(item.lang){
   el(panel,'h3','评测语言')
   lang=el(panel,'select')
   for(const o of item.lang.options){const choice=el(lang,'option',o.text);choice.disabled=o.disabled}
   lang.selectedIndex=item.lang.selectedIndex
  }
  el(panel,'h3','选择文件')
  const picker=el(panel,'input');picker.type='file';picker.accept=item.suffix||field.accept||''
  const report=el(panel,'p','文件会先在本机检查。')
  const sync=btn(panel,'核对并交给平台',prepare,true);sync.disabled=true
  const status=el(panel,'p','')
  el(panel,'small','交给平台后，部分页面可能立即上传文件。以学校系统的提交记录为准。')
  btn(panel,'查看完整表单',()=>{busy=false;original(field)})
  picker.onchange=()=>{
   const f=picker.files[0],error=f?fileIssue(item,f):'尚未选择文件'
   report.className=error?'warn':'ok';report.textContent=error||f.name+'　'+(f.size/1024).toFixed(1)+' KB　检查通过'
   sync.disabled=!!error
  }
  const valid=()=>addr===location.href&&field.isConnected&&!field.disabled&&field.form===form&&field.getClientRects().length&&active()
  const others=()=>[...(form||document).querySelectorAll('input[type=file]')].some(x=>x!==field&&x.files.length)
  function prepare(){
   const f=picker.files[0]
   if(!f||fileIssue(item,f)||!valid()||field.files.length||others()){status.textContent='表单已改变或已有附件，请查看完整表单核对。';return}
   if(!confirm('将 '+f.name+' 交给 '+location.host+' 的「'+item.title+'」？该操作可能触发上传。'))return
   try{
    if(lang&&lang.selectedIndex!==item.lang.selectedIndex){
     item.lang.selectedIndex=lang.selectedIndex;item.lang.dispatchEvent(new Event('change',{bubbles:true}))
    }
    if(!valid())throw Error()
    const dt=new DataTransfer();dt.items.add(f);field.files=dt.files
    field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}))
    attached=true;picker.disabled=sync.disabled=true;if(lang)lang.disabled=true
    const submits=()=>form?[...form.querySelectorAll('input[type=submit],button[type=submit],button:not([type])')].filter(x=>x.getClientRects().length&&!x.disabled&&/^(提交|提交作业|Submit|Submit Assignment)$/i.test((x.innerText||x.value||'').trim())):[]
    const matches=()=>valid()&&!others()&&field.files.length===1&&field.files[0].name===f.name&&field.files[0].size===f.size&&(!lang||lang.selectedIndex===item.lang.selectedIndex)
    const submit=submits()
    if(!matches()||submit.length!==1||![1,2,4].includes(p)){busy=false;original(field);return}
    status.textContent='文件已交给表单。请核对题目与文件后确认提交。'
    const send=btn(panel,'确认提交',()=>{
     if(!matches()||submits().length!==1||submits()[0]!==submit[0]){status.textContent='表单状态已变化，请核对完整表单。';return}
     if(!confirm('确认向 '+location.host+' 提交「'+item.title+'」的 '+f.name+'？'))return
     send.disabled=true;busy=false;stopAuto=true;original(submit[0]);submit[0].click()
    },true)
   }catch{status.textContent='当前页面不支持传递文件，请在完整表单中核对。'}
  }
 }
 function paint(force=false){
  if(!active()){shell.remove();return}
  if(busy||raw||stopAuto)return
  const m=workflow(document,location,p)
  collect(m)
  const groups=[m.links,m.files,m.entries,m.rows]
  if(!groups.some(x=>x.length)){shell.remove();return}
  const signature=JSON.stringify(groups.map(g=>g.map(a=>[a.title,a.detail,a.label])))
  if(!force&&shell.isConnected&&signature===last)return
  last=signature
  if(!shell.isConnected){let vp=document.querySelector('meta[name=viewport]');if(!vp){vp=document.createElement('meta');vp.name='viewport';document.head.append(vp)}vp.content='width=device-width,initial-scale=1';document.documentElement.append(shell)}
  body.replaceChildren()
  const header=el(body,'header')
  el(header,'h2',m.className)
  btn(header,'刷新列表',()=>paint(true));btn(header,'完整页面',()=>original())
  const shortcuts=el(body,'nav')
  for(const a of m.links)btn(shortcuts,a.title,()=>launch(a))
  const filter=el(body,'input');filter.type='search';filter.placeholder='搜索课程、作业、文件名或状态';filter.value=search
  const area=el(body,'div')
  function draw(){
   area.replaceChildren()
   for(const [group,title] of [[m.files,'可选附件'],[m.entries,['课表','课程与作业','作业','实验项目','题目与作业','作业批次'][p]||'识别到的作业'],[m.rows,['通知公告','记录','其他题目与提交记录','评测历史','评测记录','历史记录'][p]]]){
    const rows=group.filter(a=>(a.title+a.detail).toLowerCase().includes(search.toLowerCase()))
    if(!rows.length)continue
    el(area,'h3',title+'　'+rows.length)
    for(const a of rows){
     const row=el(area,'section'),copy=el(row,'div')
     el(copy,'strong',a.title);el(copy,'small',a.detail)
     if(a.field)btn(row,'准备文件',()=>compose(a),true)
     else if(a.node)btn(row,a.label,()=>launch(a))
    }
   }
   if(!area.children.length)el(area,'p',search?'没有匹配结果':'请在上方选择分类，或切换到完整页面查看。')
  }
  filter.oninput=()=>{search=filter.value;draw()};draw()
 }
 window.jstFlow=()=>{busy=raw=stopAuto=false;search='';paint(true);if(!shell.isConnected)alert('当前页请使用应用内完整页面。')}
 window.jstRaw=()=>{busy=false;original()}
 window.jstPending=()=>busy||attached||[...document.querySelectorAll('input[type=file]')].some(x=>x.files.length)
 let timer
 const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>paint(),240)})
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']})
 window.addEventListener('hashchange',()=>{busy=raw=stopAuto=false;search='';setTimeout(()=>paint(true),500)})
 paint()
})()

