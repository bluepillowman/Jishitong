function academicRows(payload){
 if(payload?.code!=='A00000')throw Error('需要成功的开放平台响应')
 const data=payload.data
 if(Array.isArray(data))return data.filter(x=>x?.courseName).flatMap(x=>{
 const rows=x.timeTableList?.length?x.timeTableList:[{}]
 return rows.map(t=>[x.courseName,t.timeAndRoom||[t.timeTab||x.classTime,x.classRoomName].filter(Boolean).join(' ')||'时间待定',x.teacherName].filter(Boolean).join(' · '))
 })
 if(Array.isArray(data?.term))return data.term.flatMap(t=>(t.creditInfo||[]).filter(c=>c.courseName).map(c=>[t.termName,c.courseName,c.scoreName??'暂无成绩'].join(' · ')))
 throw Error('未知格式')
}
function academicDialog(){
 modal('本地查看教务数据','<p>选择同济开放平台课表或本科成绩接口的 JSON 响应。只在此窗口查看，不上传或保存。未接入在线查询。</p><input type="file" accept=".json,application/json"><input type="search" placeholder="按课程、教室或学期筛选"><div id="academic"></div>')
 const search=$('dialog input[type=search]'),list=$('#academic')
 $('dialog input[type=file]').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  search.oninput=null
  try{
   if(file.size>5000000)throw Error()
   const rows=academicRows(JSON.parse(await file.text()))
   search.oninput=()=>{list.innerHTML=rows.filter(s=>s.includes(search.value.trim())).map(s=>'<div class="row">'+esc(s)+'</div>').join('')||'<p>暂无匹配记录</p>'}
   search.oninput()
  }catch{list.textContent='无法读取，请选择 5 MB 以内、符合接口格式的 JSON 文件。'}
 }
 d.addEventListener('close',()=>d.replaceChildren(),{once:true})
}
