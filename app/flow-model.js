// Build read-only action descriptions from visible school controls.
function workflow(doc,loc,p){
 const entries=[],rows=[],files=[],links=[]
 const all=(s,r=doc)=>[...r.querySelectorAll(s)]
 const live=e=>!!e?.getClientRects().length
 const show=s=>all(s).filter(live)
 const text=e=>(e?.innerText||e?.textContent||'').trim().replace(/\s+/g,' ')
 const add=(list,title,detail='',node=null,label='查看')=>{if(title)list.push({title,detail,node,label})}
 const file=(field,title,detail,opts={})=>files.push({field,title,detail,...opts})
 const className=p>=7?'作业中心 · '+loc.hostname:['教务 · 日程与公告','Canvas · 课程作业','编程 · 分题提交','MIPS246 · 实验中心','同济 OJ · 评测','文档 · 作业批次'][p]
 const table=show('tr').filter(tr=>!tr.querySelector('tr'))
 const heading=text(doc.querySelector('h1'))||doc.title.split(' - ')[0]
 if(p===0){
  for(const e of show('.approvalTask .stepsBox'))add(entries,'当日课程',text(e))
  for(const e of show('.approvalTask a'))if(text(e)==='查看课表')add(links,'个人课表','',e)
  for(const e of show('.announcement-info'))add(rows,text(e.querySelector('.info-content'))||text(e),text(e).replace(text(e.querySelector('.info-content')),''),e,'阅读')
 }
 if(p===1){
  for(const a of show('.ic-DashboardCard__link')){
   const card=a.closest('.ic-DashboardCard'),dest=card?.querySelector('a.assignments')
   add(entries,text(a.querySelector('.ic-DashboardCard__header-title'))||text(a).split(' 20')[0],dest?'查看课程作业':'打开课程主页',dest||a,dest?'作业':'课程')
  }
  for(const el of show('.assignment')){
   const a=el.querySelector('a[href*="/assignments/"]')
   if(a)add(entries,text(a),text(el).replace(text(a),'').replace(/^作业\s*/,''),a,'详情')
  }
  if(/\/courses\/\d+\/assignments\/\d+/.test(loc.pathname)){
   const status=show('.header').map(text).find(t=>/^(已提交！|未提交|Submitted!)/.test(t))||'请核对提交状态'
   const rule=text(doc.querySelector('.student-assignment-overview, .assignment-overview'))
   const start=show('.submit_assignment_link')[0]
   add(entries,heading,status+'　'+rule,start,text(start)||'查看')
   for(const e of show('a'))if(/提交作业详细信息|Submission Details/i.test(text(e)))add(links,'提交回执','',e)
   const f=show('#submit_online_upload_form input[type=file]:not(:disabled)')[0]
   if(f)file(f,heading,rule,{suffix:/文件类型\s*pdf(?:\s|$)/i.test(rule)?'.pdf':''})
  }
 }
 if(p===2){
  for(const a of all('left li a'))if(/\/\d+\/\d+$/.test(text(a))||/^(提交日志|当前成绩)$/.test(text(a)))add(links,text(a),'',a)
  for(const tr of table){
   const c=[...tr.cells].map(text),f=tr.querySelector('input[type=file]:not(:disabled)')
   if(c.length<8||!/^\d+$/.test(c[0]))continue
   const detail=[c[2],'截止 '+c[5],c[6],c[7]].filter(Boolean).join('　')
   if(f)file(f,c[1],detail,{kb:Number(c[3])||0,expected:c[1]})
   else add(rows,c[1],detail)
  }
 }
 if(p===3){
  for(const a of all('a[href*="submitHomework"]'))if(/^\/submitHomework\d*\.aspx$/i.test(a.pathname))add(links,text(a),'',a)
  const headers=table.find(r=>text(r).includes('学号')&&text(r).includes('姓名'))
  for(const tr of table){
   const c=[...tr.cells].map(text)
   for(const a of all('a[href*="uploadHomework"]',tr)){
    const ix=a.closest('td')?.cellIndex
    const name=text(headers?.cells[ix])
    if(name)add(entries,'实验 '+name,text(a)==='重新提交'?'已有提交入口，请核对历史结果':'选择实验文件',a,text(a))
   }
   if(c.length===4&&/^\d+$/.test(c[0]))add(rows,'实验 '+c[0]+'　'+c[1],c[2])
  }
 }
 if(p===4){
  for(const a of show('h2 a'))add(links,text(a),'',a)
  for(const tr of table){
   const c=[...tr.cells].map(text),a=tr.querySelector('a[href*="/assignments/problems_list/"]'),b=tr.querySelector('a[href*="/problems/"]')
   if(a)add(entries,c[0],[c[2],c[6]?'结束 '+c[6]:'',c[7]].join('　'),a,'选题')
   else if(b&&/^\/index\.php\/problems\/\d+\/\d+/.test(b.pathname))add(entries,c[0]+'. '+text(b),'提交次数 '+c[4],b,'解题')
  }
  for(const a of show('a'))if(/^(Final Submissions|All Submissions|My Submissions)$/.test(text(a)))add(links,text(a)==='Final Submissions'?'最终提交':text(a),'',a)
  for(const f of show('input[type=file]:not(:disabled)')){
   const lang=f.form?.querySelector('select')
   file(f,doc.title.split(' - ')[0]||heading,'提交前请核对语言和题目',{lang})
  }
 }
 if(p===5){
  for(const e of show('.exam-grid .card')){
   const title=text(e.querySelector('.card-title')),a=e.querySelector('button')
   add(entries,title,text(e).replace(title,'').replace('前往作业',''),a,/已结束/.test(text(e))?'查看记录':'进入作业')
  }
 }
 if([3,5].includes(p))for(const f of show('input[type=file]:not(:disabled)'))file(f,text(f.labels?.[0])||heading,text(f.closest('tr'))||f.accept)
 if(p>=7){
  const work=/作业|习题|实验|测验|assignment|homework|exercise|coursework|quiz|任务/i
  const due=/截止|结束时间|提交时间|到期|deadline|due\b|closing date/i
  const danger=/删除|撤回|重置|提交答案|确认提交|退出|logout|delete|withdraw|reset|cancel|remove|submit now/i
  const known=new Set()
  const page=work.test(doc.title+' '+loc.pathname+' '+heading)
  const safe=a=>a&&a.origin===loc.origin&&a.protocol==='https:'&&!danger.test(text(a)+' '+a.pathname+a.search)&&!a.username&&!a.password
  for(const row of show('tr,article,li,[role=row],.assignment,.homework,.task-item,.assignment-item,[data-assignment-id],.coursework,.card')){
   if(entries.length>=100||row.querySelector('tr,li,article')||row.querySelector('input[type=password]'))continue
   const content=text(row)
   if(!content||content.length>750||row.closest('thead')||row.matches('tr')&&!row.querySelector('td'))continue
   const header=text(row.closest('table')?.querySelector('thead,tr'))
   const a=all('a[href]',row).find(safe)
   const date=content.match(/20\d\d[-/.年]\d{1,2}[-/.月]\d{1,2}日?(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?/)?.[0]
   if(!(work.test(content+' '+header+' '+(a?.pathname||''))||page)||!(date||due.test(content+' '+header)||a&&work.test(a.pathname)))continue
   const title=text(row.querySelector('h2,h3,h4,.title,[data-title]'))||text(a)||text(row.querySelector('td'))||content.slice(0,65)
   if(!title||known.has(title))continue
   known.add(title)
   add(entries,title,content.replace(title,'').trim(),a||null,'查看')
  }
  for(const a of show('a[href]')){
   if(links.length>=18||!safe(a)||!work.test(text(a)+' '+a.pathname)||!text(a)||text(a).length>70||known.has(text(a)))continue
   known.add(text(a));add(links,text(a),'',a)
  }
  for(const f of show('input[type=file]:not(:disabled)')){
   const context=text(f.closest('form,article,tr')||f.parentElement).slice(0,300)
   if(page||work.test(context))file(f,text(f.labels?.[0])||heading,context)
  }
 }


 return {entries,rows,files,links,className}
}
function fileIssue(item,f){
 if(!f.size)return '文件为空，请重新选择。'
 if(item.expected&&f.name!==item.expected)return '文件名应为 '+item.expected
 if(item.kb&&f.size>item.kb*1024)return '超过 '+item.kb+' KB 限制。'
 const ext=(item.suffix||item.field.accept||'').split(',').map(x=>x.trim().toLowerCase())
 if(ext.every(x=>x.startsWith('.'))&&!ext.some(x=>f.name.toLowerCase().endsWith(x)))return '文件类型应为 '+ext.join('、')
 return ''
}

