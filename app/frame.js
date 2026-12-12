if(window.JST?.listen){
 const bar=document.createElement('div')
 bar.id='frame';document.body.append(bar)
 bar.innerHTML='<button data-c="home">‹ 济事通</button><strong></strong><button data-c="back">返回</button><button data-c="start">入口</button><button data-c="reload">刷新</button><button data-c="flow" class="primary">工作台</button><button data-c="raw">完整页面</button><button data-c="save">保存到信息</button>'
 bar.onclick=e=>{if(e.target.dataset.c)JST.command(e.target.dataset.c)}
 JST.listen(data=>{
  if(data.home)bar.className=''
  if(data.site){bar.className='active';bar.querySelector('strong').textContent=data.site+(data.loading?'　加载中…':'')}
  if(data.error)bar.querySelector('strong').textContent=data.error
  if(data.records)window.reportNew(data.p,data.records)
  if('student' in data)window.fillStudent(data.student)
  if(data.info)window.receive(data.info)
 })
}
