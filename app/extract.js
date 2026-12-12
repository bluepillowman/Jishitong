function jstExtract(doc,loc,p){
 const rows=[],links=[],dates=[],names=[],keys=new Set()
 const all=(s,root=doc)=>[...root.querySelectorAll(s)].filter(e=>e.getClientRects().length)
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
 const label=e=>clean(e?.innerText)
 const stamp=s=>clean(s).match(/20\d\d-\d\d-\d\d \d\d:\d\d(:\d\d)?/)?.[0]||''
 function add(text,link='',date='',name=''){
  text=clean(text).slice(0,580)
  if(!text||keys.has(text)||rows.length>=150)return
  keys.add(text);rows.push(text);links.push(link);dates.push(date);names.push(clean(name).slice(0,180))
 }
 const result=()=>({p,rows,links,dates,names,at:Date.now(),section})
 let section=loc.pathname
 if(all('input[type=password]').length)return result()
 if(p===0){
  all('.announcement-info').forEach(e=>add(label(e)))
  all('.approvalTask .stepsBox').forEach(e=>add('当日课表 · '+label(e)))
 }
 if(p===1){
  for(const a of all('a.ic-DashboardCard__link')){
   if(!/^\/courses\/\d+$/.test(a.pathname))continue
   const card=a.closest('.ic-DashboardCard')
   const dest=card?.querySelector('a.assignments')?.pathname||a.pathname
   add('课程 · '+label(a),loc.origin+dest)
  }
  for(const e of all('.assignment')){
   const a=e.querySelector('a[href*="/assignments/"]')
   if(a&&/^\/courses\/\d+\/assignments\/\d+$/.test(a.pathname))add(label(e),loc.origin+a.pathname,'',label(a))
  }
  if(/^\/courses\/\d+\/assignments\/\d+$/.test(loc.pathname)){
   const title=label(doc.querySelector('h1'))
   const status=all('.header').map(label).find(t=>/^(已提交！|未提交|Submitted!)/.test(t))||'请在原站核对提交状态'
   add(title+' · '+status,loc.origin+loc.pathname,'',title)
  }
 }
 if(p===2){
  const action=/^\?action=(?:%[A-Fa-f0-9]{2}|[0-9A-Za-z.-]){1,96}$/.test(loc.search)?loc.search:''
  section+=action
  for(const a of all('left li a'))if(/\/\d+\/\d+$/.test(label(a)))add('章节 · '+label(a),/^\?action=(?:%[A-Fa-f0-9]{2}|[0-9A-Za-z.-]){1,96}$/.test(a.search)?loc.origin+a.pathname+a.search:'')
  for(const tr of all('tr')){
   const c=[...tr.cells].map(label)
   if(c.length<8||!/^\d+$/.test(c[0])||!stamp(c[5]))continue
   add(c[1]+' · '+c[2]+' · 截止 '+c[5]+' · '+(c[6]||'提交情况待核对'),loc.origin+loc.pathname+action,stamp(c[5]),c[1]+' '+c[2])
  }
 }
 if(p===3){
  for(const a of all('a[href*="submitHomework"]'))if(/^\/submitHomework\d*\.aspx$/i.test(a.pathname))add(label(a),loc.origin+a.pathname)
  for(const tr of all('tr')){
   const c=[...tr.cells].map(label)
   if(c.length===4&&/^\d+$/.test(c[0])&&c[1].length<24)add('实验 '+c[0]+' · '+c[1]+' · '+c[2],loc.origin+loc.pathname)
  }
 }
 if(p===4){
  for(const tr of all('tr')){
   const c=[...tr.cells].map(label)
   const a=tr.querySelector('a[href*="/assignments/problems_list/"]')
   if(!a||!/^\/index\.php\/assignments\/problems_list\/\d+$/.test(a.pathname))continue
   const end=c.map(stamp).filter(Boolean).at(-1)
   add(c[0]+' · '+(end?'结束 '+end:'请查看原站')+' · '+(c[7]||''),loc.origin+a.pathname,end,c[0])
  }
 }
 if(p===5){
  for(const e of all('.exam-grid .card')){
   const title=label(e.querySelector('.card-title')),s=label(e)
   const match=s.split('~').at(1)?.match(/(\d{4})年(\d+)月(\d+)日\s*(\d+:\d+)/)
   add(s,loc.origin+'/#/exam',match?[match[1],match[2].padStart(2,'0'),match[3].padStart(2,'0')].join('-')+' '+match[4]:'',title)
  }
 }
 if(!rows.length)for(const e of all('tr,li,article,[role=row],.announcement,h1,h2,h3')){
  if(e.querySelector('input,textarea,[contenteditable=true],tr,li')||/学号|姓名|密码|退出登录/.test(label(e)))continue
  if(label(e).length<=500)add(label(e))
 }
 return result()
}
