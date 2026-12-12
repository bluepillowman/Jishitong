const sites=[
['教学管理系统','课表 · 成绩 · 选课','https://1.tongji.edu.cn/workbench','M2 8L12 3 22 8 12 13Z M5 10V16Q12 21 19 16V10 M22 8V15'],
['Canvas','选课 · 报告 · 回执','https://canvas.tongji.edu.cn/','M12 3A9 9 0 1 0 12.01 3M12 8A4 4 0 1 0 12.01 8M12 3V6M12 18V21M3 12H6M18 12H21'],
['编程作业提交系统','按题选文件 · 校验大小','http://192.0.2.1/lib/smain.php','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'],
['MIPS246','实验分组 · 评测历史','https://mips246.tongji.edu.cn/','M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22'],
['同济 OJ','选题 · 语言 · 代码','https://oj.tongji.edu.cn/index.php/assignments#','M7 6L1 12 7 18M17 6L23 12 17 18M14 4L10 20'],
['文档作业系统','批次 · 开放时间','http://192.0.2.1:2080/#/exam','M12 16V3M6 9L12 3 18 9M3 15V21H21V15']]
const $=s=>document.querySelector(s), main=$('main'),d=$('dialog')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
const nav=['工作台','作业','信息','账户'],icons=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M5 4H19V21H5ZM9 9H15M9 14H15','M3 4H21V18H9L4 22V18H3ZM8 9H16M8 13H13','M12 3a4 4 0 1 0 .01 0M4 21v-2a8 6 0 0 1 16 0v2Z']
let page=0,mode=0,q='',day='',week=0,items=JSON.parse(localStorage.tasks||'[]'),pages=JSON.parse(localStorage.pages||'{}')
const key=t=>new Date(+t+28800000).toISOString().slice(0,10)
const now=()=>Date.now(),date=t=>key(t).slice(5).replace('-','月')+'日',time=t=>date(t)+' '+new Date(+t+28800000).toISOString().slice(11,16)
const store=()=>{localStorage.tasks=JSON.stringify(items);render()}
function receive(data){if(!data||data.p===6||!Number.isInteger(data.p)||!sites[data.p]||!Array.isArray(data.rows)||!Number.isFinite(data.at))return;pages[data.p+':'+(data.section||'')]=data;localStorage.pages=JSON.stringify(pages);render()}
window.receive=receive
if(globalThis.chrome?.storage?.local){
 chrome.storage.local.get(null).then(all=>Object.values(all).forEach(receive))
 chrome.storage.onChanged.addListener(changes=>Object.values(changes).forEach(c=>receive(c.newValue)))
}
function go(i){page=i;mode=0;q=day='';render();scrollTo(0,0)}
function openSite(i,url){
 const u=url||sites[i][2]
 try{const t=new URL(u);if(t.origin!==new URL(sites[i][2]).origin||t.username||t.password||!['http:','https:'].includes(t.protocol))return}catch{return}
 if(i>=7){if(window.previewFlow)return window.previewFlow(7);if(window.JST)JST.custom(u,i);else modal('自定义平台','<p>请在 Windows 或 Android 版中打开自定义平台。离线演示仅保存设置。</p>');return}
 if(window.JST)JST.open(u);else if(window.previewFlow)window.previewFlow(i);else modal('需要安装客户端','<p>请使用济事通 Windows 或 Android 版在应用内登录和交作业。</p>')
}
function shortcuts(){
 const list=['计组作业','数逻 1–10','数逻 11–20','数逻 21–30']
 return '<section class="shortcuts"><h2>MIPS246 作业直达</h2>'+list.map((n,i)=>'<button data-mips="'+(i+1)+'">'+n+' ›</button>').join('')+'</section>'
}
const authorUrl='https://github.com/bluepillowman',repoUrl=authorUrl+'/Jishitong'
const extra=JSON.parse(localStorage.extraSites||'[]')
sites.push(['其余','','',''])
for(const item of extra)sites.push([item.name,new URL(item.url).host,item.url,icons[3]])
function customForm(){
 modal('添加自定义平台','<form><label>平台名称<input name="siteName" maxlength="35" placeholder="例如：课程实验中心" required></label><label>平台网址<input type="url" name="url" maxlength="1500" required placeholder="https://…"></label><small>请填写可信的 HTTPS 首页或作业列表，不要粘贴带有登录凭据的链接。登录后将尝试识别作业；识别不完整时可切换完整页面。</small><p id="issue" class="late"></p><button class="primary">添加到工作台</button></form>')
 $('dialog form').onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(e.target),name=data.get('siteName').trim()
  let u
  try{u=new URL(data.get('url'));if(!name||u.protocol!=='https:'||u.username||u.password||/([?&#])(token|access_token|ticket|session|password|code)=/i.test(u.href))throw Error()}catch{$('#issue').textContent='请检查名称，并填写不含账号凭据的 HTTPS 地址。';return}
  if(sites.some(s=>s[0]===name||s[2]===u.href)){$('#issue').textContent='名称或网址已存在。';return}
  extra.push({name,url:u.href});localStorage.extraSites=JSON.stringify(extra)
  sites.push([name,u.host,u.href,icons[3]]);sourceNames.push(name);d.close();render()
 }
}
function about(){return '<section class="shortcuts about"><h2>关于济事通 <small>v0.3.0 · 非官方个人工具</small></h2><button data-git="author">GitHub 主页 · bluepillowman</button><button data-git="repo">项目仓库</button><button id="updates">检查更新</button><div id="versionStatus" role="status"></div></section>'}
function openGit(u){if(window.JST)JST.custom(u,-1);else window.open(u,'_blank','noopener,noreferrer')}
async function updates(){
 const b=$('#updates'),info=$('#versionStatus')
 b.disabled=true;info.textContent='正在查询 GitHub…'
 try{
  const read=async path=>{const r=await fetch('https://api.github.com/repos/bluepillowman/Jishitong/'+path,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();return r.json()}
  const releases=await read('releases?per_page=20')
  const release=releases.find(x=>!x.draft&&!x.prerelease&&/^v?\d+\.\d+\.\d+$/.test(x.tag_name))
  const ver=release?release.tag_name.replace(/^v/,''):JSON.parse(atob((await read('contents/package.json')).content)).version
  if(!/^\d+\.\d+\.\d+$/.test(ver))throw Error()
  const diff=ver.split('.').map((v,i)=>Number(v)-[0,3,0][i]).find(n=>n!==0)||0
  info.textContent=(release?'最新发布版 ':'暂未发布安装包。仓库源码版本 ')+ver+(diff>0?'，有新版本。':'，当前无需更新。')
  if(diff>0){const link=document.createElement('button');link.textContent='查看更新';link.onclick=()=>openGit(repoUrl+(release?'/releases/latest':''));info.append(link)}
 }catch{info.textContent='暂时无法检查更新，请稍后重试或打开项目仓库。'}
 finally{b.disabled=false}
}


const profileFields=[['name','姓名'],['id','学号'],['college','学院'],['major','专业'],['grade','年级'],['group','班级']]
let profile=JSON.parse(localStorage.student||'{}')
const sourceNames=sites.map(s=>s[0])
const feed=JSON.parse(localStorage.jstNews||'{}')
function news(p){return Object.values(feed[p]||{}).filter(x=>x.unread)}
function badge(n){return n?'<em class="dot" role="img" aria-label="'+n+' 条新作业"></em>':''}
window.reportNew=function(p,records){
 if(p===6||!Number.isInteger(p)||!sites[p]||!Array.isArray(records))return
 const bucket=feed[p]??={}
 let changed=false
 for(const pair of records.slice(0,200)){
  if(!Array.isArray(pair))continue
  const [id,title]=pair
  if(typeof id!=='string'||typeof title!=='string'||!id||!title||id.length>300||title.length>200||Object.hasOwn(bucket,'k'+id))continue
  bucket['k'+id]={title,unread:true}
  changed=true
 }
 if(changed){localStorage.jstNews=JSON.stringify(feed);if(page===0)render();else navigation()}
}
function readNews(p){
 modal(esc(sourceNames[p])+' · 新作业',news(p).map(x=>'<p class="notice">'+esc(x.title)+'</p>').join('')+'<button id="ack">标为已读</button> <button class="primary" id="enter">已读并进入平台</button>')
 function ack(){for(const x of news(p))x.unread=false;localStorage.jstNews=JSON.stringify(feed);d.close();render()}
 $('#ack').onclick=ack;$('#enter').onclick=()=>{ack();openSite(p)}
}
function account(){
 return '<section class="student"><div class="hero"><span>同济大学　·　学生资料</span><h1>'+esc(profile.name||'我的账户')+'</h1><span>'+esc(profile.id?'学号　'+profile.id:'完善个人资料后在这里查看')+'</span></div><h2>个人信息<button id="editProfile">编辑资料</button></h2><dl>'+profileFields.map(([k,n])=>'<div><dt>'+n+'</dt><dd>'+esc(profile[k]||'未填写')+'</dd></div>').join('')+'</dl><small>资料仅保存在此设备。修改资料不会影响学校账户或各平台的登录状态。</small></section>'
}
function profileForm(values=profile){
 modal('编辑学生资料','<form id="profileForm">'+profileFields.map(([k,n])=>'<label>'+n+'<input name="'+k+'" maxlength="60" value="'+esc(values[k])+'"></label>').join('')+'<button class="primary">保存到本机</button> '+(window.JST?'<button type="button" id="fetchStudent">从编程系统读取</button>':'')+'<small id="studentNote">请核对后保存。不会修改校方资料。</small></form>')
 $('#profileForm').onsubmit=e=>{e.preventDefault();profile=Object.fromEntries(new FormData(e.target));localStorage.student=JSON.stringify(profile);d.close();render()}
 if($('#fetchStudent'))$('#fetchStudent').onclick=()=>{if(confirm('读取已打开的编程作业系统页面上的姓名、学号和年级，填入本机资料？')){if(JST.command)JST.command('student');else JST.student()}}
}
window.fillStudent=function(data){
 if(!d.open||!$('#profileForm'))return
 for(const k of ['name','id','grade'])if(typeof data?.[k]==='string'&&data[k])$('#profileForm').elements.namedItem(k).value=data[k].slice(0,60)
 $('#studentNote').textContent=data?.id?'已读取，请核对并保存。':'请先在编程作业提交系统登录，进入显示个人信息的章节页。也可手动填写。'
}
const dueNow=x=>!x.done&&x.at-now()<=(x.lead??24)*3600000
function navigation(){
 const dots=[sites.reduce((n,s,p)=>n+news(p).length,0),items.filter(dueNow).length,0,0]
 $('nav').innerHTML=nav.map((s,i)=>`<button data-go="${i}" class="${page===i?'on':''}">${icon(icons[i])}${s}${badge(dots[i])}</button>`).join('')
}
function platforms(){
 const urgent=items.map((x,i)=>({...x,i})).filter(dueNow).sort((a,b)=>a.at-b.at)
 const actions=sites.map(([s,sub,url,path],i)=>i===6?'':`<button data-site="${i}"><i>${icon(path)}${badge(news(i).length)}</i><span>${esc(s)}<small>${news(i).length?news(i).length+' 条新作业':sub}</small></span><b>›</b></button>`).join('')
 return `<section class="hub"><h2>分平台工作台<button class="primary" id="offline">＋ 线下作业</button></h2><small>首次使用前，请在各平台分别登录。红点表示新发现的作业。</small><div class="platforms">${actions}<button id="extra"><i>＋</i>添加平台</button></div></section>`+(urgent.length?'<section class="reminders"><h2>交作业提醒<button id="seeTasks">查看清单 ›</button></h2>'+urgent.map(x=>`<div class="row"><button data-edit="${x.i}" class="title">${esc(x.title)}<small>${esc(sourceNames[x.p])}　${esc(x.note)}　${time(x.at)} 截止</small></button><button data-check="${x.i}">${x.at<now()?'已逾期 · ':''}标为已交</button></div>`).join('')+'</section>':'')+shortcuts()+about()
}


function render(){
 navigation()
 const pending=items.filter(x=>!x.done)
 const first=new Date(key(now())+'T00:00:00+08:00').getTime()+week*604800000
 const days=Array.from({length:7},(_,i)=>first+i*86400000)
 main.innerHTML=page===0?platforms():page===3?account():page===1?`<div class="grid"><section><h2>作业清单<button id="add" class="primary">＋ 新建作业</button></h2><div class="tabs">${['待完成','已完成','全部'].map((a,i)=>`<button data-mode="${i}" class="${i===mode?'on':''}">${a}</button>`).join('')}<button id="import">导入日历</button></div>
 <div id="list"></div></section><aside><section><h2>截止日历<button data-week="-1" aria-label="前七天">‹</button><button data-week="0">今天</button><button data-week="1" aria-label="后七天">›</button></h2>
 <small>${date(first)} — ${date(days[6])}</small><div class="days">${days.map(t=>`<button data-day="${key(t)}" class="${day===key(t)?'picked':key(t)===key(now())?'today':''}">${'日一二三四五六'[new Date(t+28800000).getUTCDay()]}<strong>${+key(t).slice(-2)}</strong>${pending.some(x=>key(x.at)===key(t))?'•':'&nbsp;'}</button>`).join('')}</div></section>
 </aside></div>`:`<section><h2>信息摘录<button id="academicOpen">查看教务 JSON</button></h2><input id="query" placeholder="搜索平台、课程或通知" value="${esc(q)}"><div id="list"></div></section>`
 if(page===1)drawTasks()
 if(page===2){drawPages();$('#query').oninput=e=>{q=e.target.value;drawPages()}}
}
function drawTasks(){
 const rows=items.map((x,i)=>({...x,i})).filter(x=>(mode===2||+x.done===mode)&&(!day||key(x.at)===day)).sort((a,b)=>a.at-b.at)
 $('#list').innerHTML=(day?`<button data-day="${day}">${day} × 取消筛选</button>`:'')+(rows.map(x=>`<div class="row"><button data-check="${x.i}" aria-label="切换本地完成状态" class="check">${x.done?'✓':''}</button><button class="title" data-edit="${x.i}">${esc(x.title)}<small>${esc(sourceNames[x.p])}　${x.note?esc(x.note)+"　":""}<span class="${!x.done&&x.at<now()?'late':''}">${time(x.at)} 截止</span></small></button><button data-open="${x.i}">${x.p===6?(x.done?"已交 · 编辑":"线下交付"):"办理 ›"}</button></div>`).join('')||`<div class="empty">${icon(icons[1])}<h3>${day?'这一天没有匹配的作业':items.length?'暂无匹配的作业':'还没有作业'}</h3>${!items.length?'<button class="primary" data-begin>添加线下作业</button>':''}</div>`)
}
function drawPages(){
 let html=''
 for(const [k,a] of Object.entries(pages).sort((a,b)=>b[1].at-a[1].at)){
 const rows=a.rows.map((r,i)=>[r,i]).filter(([r])=>(sites[a.p][0]+r).toLowerCase().includes(q.toLowerCase()))
 if(rows.length)html+='<h3>'+esc(sites[a.p][0])+' · '+time(a.at)+'</h3>'+rows.map(([r,i])=>`<div class="row"><span>${esc(r)}</span><div class="ops">${a.links?.[i]?`<button data-visit="${esc(k)}" data-i="${i}">打开 ›</button>`:""}<button data-from="${esc(k)}" data-i="${i}">＋ 作业</button></div></div>`).join('')
 }
 $('#list').innerHTML=html||'<div class="empty">'+icon(icons[2])+(q?'没有匹配的摘录':'打开平台后，点击「保存到信息」或「保存」保存当前页的列表和表格。')+'</div>'
}
function modal(title,body){d.innerHTML='<h2>'+title+'<button id="close">×</button></h2>'+body;d.showModal();$('#close').onclick=()=>d.close()}
function edit(i=-1,p=6,title='',url='',due=''){
 const x=items[i]||{p,title,url,at:due?Date.parse(due.replace(' ','T')+'+08:00'):Date.parse((day||key(now()))+'T23:59:00+08:00')}
 modal(i<0?'添加作业':'编辑作业',`<form><label>作业名称<input name="title" required maxlength="600" value="${esc(x.title)}"></label><label>作业来源<select name="p">${sourceNames.map((s,k)=>`<option value="${k}" ${x.p===k?'selected':''}>${esc(s)}</option>`).join('')}</select></label><label id="noteBox">交付方式、地点或接收人<input name="note" placeholder="例如：课后交给助教，北楼 201" maxlength="200" value="${esc(x.note)}"></label><label id="urlBox">直达链接（可选，限所选平台同源）<input type="url" name="url" value="${esc(x.url)}"></label><label>截止时间（北京时间）<input type="datetime-local" name="due" required value="${new Date(x.at+28800000).toISOString().slice(0,16)}"></label><label>应用内提醒<select name="lead">${[0,1,3,12,24,48,72,168].map(h=>'<option value="'+h+'" '+((x.lead??24)===h?'selected':'')+'>'+(h?'提前 '+(h>=24?h/24+' 天':h+' 小时'):'截止时')+'</option>').join('')}</select></label><small>到时显示在工作台和作业导航，关掉应用后不推送。</small><button class="primary">保存到本机</button></form>`)
 const f=$('dialog form'),change=()=>{const offline=f.elements.p.value==='6';$('#noteBox').hidden=!offline;$('#urlBox').hidden=offline;f.elements.url.disabled=offline}
 f.elements.p.onchange=change;change()
 f.onsubmit=e=>{
 e.preventDefault();const a=Object.fromEntries(new FormData(f)),p=+a.p
 if(p!==6){try{const u=new URL(a.url||sites[p][2]);if(u.origin!==new URL(sites[p][2]).origin||u.username||u.password||!['http:','https:'].includes(u.protocol))throw Error()}catch{return alert('请检查平台和链接的域名、协议及端口。')}}
 if(!a.title.trim())return alert('请填写作业名称')
 const at=Date.parse(a.due+'+08:00');if(!Number.isFinite(at))return alert('请检查截止时间')
 items[i<0?items.length:i]={...x,title:a.title.trim(),p,url:a.url||'',note:p===6?a.note.trim():'',lead:+a.lead,at,done:!!x.done}
 if(i<0&&p!==6&&!due)window.reportNew(p,[[a.url?new URL(a.url).pathname+(p>=7?'|'+a.title:''):'manual|'+a.title+'|'+at,a.title.trim().slice(0,200)]])
 d.close();page=1;day='';mode=x.done?1:0;store()
 }
}

function importCalendar(){
 modal('导入 Canvas 日历','<p>选择 .ics 文件。仅支持单次事件，按开始时间作为截止时间。未标时区的时间按北京时间处理。</p><input type="file" accept=".ics,text/calendar"><div id="preview"></div>')
 $('dialog input').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 const found=[]
 for(const part of (await f.text()).replace(/\r?\n[ \t]/g,'').split('BEGIN:VEVENT').slice(1)){
 const s=part.split('END:VEVENT')[0],title=s.match(/^SUMMARY[^:]*:(.+)/m)?.[1]?.trim(),m=s.match(/^DTSTART((?:;[^:\r\n]+)?):(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(?:\d\d)?(Z)?)?\s*$/m)
 if(!title||!m||/RRULE:/.test(s)||m[1]&& ![';TZID=Asia/Shanghai',';VALUE=DATE'].includes(m[1]))continue
 const at=Date.parse(m[2]+'-'+m[3]+'-'+m[4]+'T'+(m[5]||'23')+':'+(m[6]||'59')+(m[7]||'+08:00'))
 if(!isFinite(at)||[...items,...found].some(x=>x.at===at&&x.title===title))continue
 const url=s.match(/^URL[^:]*:(https:\/\/canvas\.tongji\.edu\.cn\/[^\s]+)/m)?.[1]||''
 found.push({title,at,url,p:1,done:false})
 }
 $('#preview').innerHTML=found.length?'<p>勾选要加入的作业</p>'+found.map(x=>'<label><input type="checkbox"> '+time(x.at)+' '+esc(x.title)+'</label>').join('')+'<button class="primary">导入所选</button>':'未发现可新增的单次事件'
 if(found.length)$('#preview button').onclick=()=>{document.querySelectorAll('#preview input').forEach((b,i)=>{if(b.checked){items.push(found[i]);window.reportNew(1,[[found[i].url?new URL(found[i].url).pathname:'calendar|'+found[i].at+'|'+found[i].title,found[i].title.slice(0,200)]])}});d.close();day='';mode=0;store()}
 }
}
main.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset
 if(b.hasAttribute('data-begin')||b.id==='offline')return edit();if(b.id==='editProfile')return profileForm();if(b.id==='seeTasks')return go(1);if(b.id==='academicOpen')return academicDialog();if(b.id==='add')return edit()
 if(b.id==='import')return importCalendar()
 if(b.id==='extra')return customForm()
 if(b.id==='updates')return updates()
 if(a.git)return openGit(a.git==='author'?authorUrl:repoUrl)
 if(a.mips)return openSite(3,sites[3][2]+'submitHomework'+(+a.mips===1?'':a.mips)+'.aspx')
 if(a.site)return news(+a.site).length?readNews(+a.site):openSite(+a.site)
 if(a.open){const x=items[a.open];if(x.p===6)return edit(+a.open);return openSite(x.p,x.url)}
 if(a.edit)return edit(+a.edit)
 if(a.from||a.visit){const x=pages[a.from||a.visit],i=+a.i,url=x.links?.[i]||'';if(a.visit)return openSite(x.p,url);return edit(-1,x.p,x.names?.[i]||x.rows[i],url,x.dates?.[i]||'')}
 if(a.check){items[a.check].done=!items[a.check].done;return store()}
 if(a.mode)mode=+a.mode
 if(a.week){week=+a.week?week+(+a.week):0;day=''}
 if(a.day)day=day===a.day?'':a.day
 render()
}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.go)}
$('#help').onclick=()=>modal('使用说明','<p><strong>使用前，请先进入每个需要的网站，分别完成登录。</strong> 统一身份认证可能自动登录部分网站，其余平台需单独登录。登录过期时请重新登录。</p><p>分平台工作台是首页。打开作业列表后，首次识别的可用作业会在对应平台显示红点。点击查看后可标为已读。未打开的列表不会自动联网检查。</p><p>自定义平台支持 HTTPS 地址，根据页面中的作业标题、链接、截止时间和附件框识别。识别不全时请用应用内完整页面。点击「关于济事通」下的「检查更新」可查询 GitHub 版本。</p><p>课下交付请选择「其余」，填写交付方式与时间。提醒显示在应用内，账户资料可在「账户」中编辑。随时可切换至应用内完整页面。</p><p>准备文件时先进行本地检查。确认交给平台后可能开始上传。请核对学校回执，清单勾选只影响本机。</p><p>保存到信息会在本机保存当前页的学习信息，不跨设备同步。校内网两个入口为明文 HTTP。务必核对批次。</p>')
setInterval(()=>{if(!d.open&&page<2)render()},60000)
render()



