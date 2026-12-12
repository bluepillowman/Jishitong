const fs=require('fs'),assert=require('node:assert/strict')
module.exports=async function(win,attach,code){
 fs.mkdirSync('build',{recursive:true});const results=[]
 const local=win.webContents
 assert.equal(await local.executeJavaScript("typeof window.JST.open"),'function')
 await local.executeJavaScript("document.querySelectorAll('[data-go]')[0].click()")
 assert.equal(await local.executeJavaScript("document.querySelectorAll('[data-site]').length"),6)
 for(const [p,html] of require('./samples.cjs').entries()){
  if(!html)continue;
  console.log("checking",p);const v=attach('https://canvas.tongji.edu.cn/'),w=v.webContents
  v.setBounds({x:0,y:64,width:1150,height:720})
  await w.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent('<!doctype html><title>示例作业</title><body>'+html))
  const src=code.replace('const p=typeof customSlot==="number"?customSlot:hosts.indexOf(location.host)','const p='+p).replace('root=shell.attachShadow','root=window.testRoot=shell.attachShadow').replaceAll('workflow(document,location,p)',"workflow(document,{hostname:'示例平台',pathname:'/courses/1/assignments/2'},p)")
  await w.executeJavaScript("(()=>{"+src+"\n})()")
  const run=s=>w.executeJavaScript(s)
  const result=await run("window.testRoot.querySelector('h2').innerText")
  assert.ok(result.length)
  if(p===7){assert.equal(await run('jstFresh().length'),1);assert.equal(await run('jstRead().dates[0]'),'2027-01-15 17:00')}
  results.push(result)
  if(p===2||p===1||p===4){
   await run("window.q=s=>testRoot.querySelector(s);window.ok=false;window.confirm=()=>window.ok;window.sent=0;document.addEventListener('submit',e=>{e.preventDefault();sent++});q('section button.primary').click();window.pick=(name,n)=>{let f=q('aside input'),dt=new DataTransfer();dt.items.add(new File(['x'.repeat(n)],name));f.files=dt.files;f.dispatchEvent(new Event('change'));return q('aside .primary').disabled};true")
   assert.equal(await run("pick('wrong.txt',10)"),true)
   const name=['','demo.pdf','main.cpp','','main.cpp'][p]
   if(p===2)assert.equal(await run("pick('main.cpp',262145)"),true)
   assert.equal(await run("pick('"+name+"',16)"),false)
   assert.equal(await run("q('aside .primary').click();document.querySelector('input[type=file]').files.length"),0)
   assert.equal(await run("ok=true;q('aside .primary').click();document.querySelector('input[type=file]').files.length"),1)
   assert.equal(await run("ok=false;q('aside .primary:not(:disabled)').click();sent"),0)
   assert.equal(await run("ok=true;q('aside .primary:not(:disabled)').click();sent"),1)
   if(p===2)assert.equal(await run("document.querySelectorAll('input[type=file]')[1].files.length"),0)
  }
  w.close()
 }
 fs.writeFileSync('build/check.json',JSON.stringify(results))
}




