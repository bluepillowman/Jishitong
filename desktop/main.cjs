const {app,BrowserWindow,WebContentsView,ipcMain,session,dialog}=require('electron')
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..','app')
const code=['extract','portal','flow-model','flow'].map(name=>fs.readFileSync(path.join(root,name+'.js'),'utf8')).join('\n;\n')
const origins=['https://1.tongji.edu.cn','https://canvas.tongji.edu.cn','http://192.0.2.1','https://mips246.tongji.edu.cn','https://oj.tongji.edu.cn','http://192.0.2.1:2080']
function good(url,login=true){
 try{
  const u=new URL(url)
  return !u.username&&!u.password&&(origins.includes(u.origin)||(login&&u.protocol==='https:'&&!u.port&&u.hostname.endsWith('.tongji.edu.cn')))
 }catch{return false}
}
function slot(v){return v.custom??origins.indexOf(new URL(v.webContents.getURL()).origin)}
function permitted(v,url){try{const u=new URL(url);return v.custom!==undefined?u.protocol==="https:"&&!u.username&&!u.password&&u.origin===v.origin:good(url)}catch{return false}}
let win,current,views=new Map()
function status(data){if(!win.isDestroyed())win.webContents.send('status',data)}
function layout(){if(current){const [width,h]=win.getContentSize();current.setBounds({x:0,y:64,width,height:h-64})}}
async function poll(v){
 const w=v.webContents
 if(w.isDestroyed()||!w.getURL()||v.custom===-1||!(v.custom>=7?permitted(v,w.getURL()):good(w.getURL(),false)))return
 const p=slot(v)
 const records=await w.executeJavaScript('window.jstFresh?.()').catch(()=>null)
 if(Array.isArray(records)&&records.length&&records.length<=200)status({p,records})
}
function home(){if(current){poll(current);current.setVisible(false)}current=null;status({home:true})}
function note(view){if(view===current)status({site:new URL(view.webContents.getURL()||view.start).host,loading:view.webContents.isLoading()})}
function notify(message){dialog.showMessageBox(win,{message,title:'济事通'})}
function attach(start,custom){
 const v=new WebContentsView({webPreferences:{partition:custom===undefined?'persist:school':'persist:custom-'+require('node:crypto').createHash('sha256').update(new URL(start).origin).digest('hex'),sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true}})
 const w=v.webContents;v.start=start;v.custom=custom;v.origin=new URL(start).origin; if(custom!==undefined){w.session.setPermissionRequestHandler((wc,p,cb)=>cb(false));w.session.setPermissionCheckHandler(()=>false);if(!w.session.jstBlocked){w.session.jstBlocked=true;w.session.on("will-download",e=>e.preventDefault())}}
 win.contentView.addChildView(v)
 w.setWindowOpenHandler(({url,postBody})=>{
  if(permitted(v,url)&&!postBody)setImmediate(()=>w.loadURL(url).catch(()=>{}))
  else notify('这个弹窗无法在应用内安全打开。')
  return {action:'deny'}
 })
 for(const event of ['will-navigate','will-redirect'])w.on(event,(e,url)=>{if(!permitted(v,url)){e.preventDefault();notify('已阻止离开支持的学校站点。')}})
 w.on('will-navigate',()=>poll(v))
 w.on('did-start-loading',()=>note(v))
 w.on('did-stop-loading',()=>note(v))
 w.on('did-navigate',()=>note(v))
 w.on('dom-ready',async()=>{
  if(custom!==undefined){if(custom>=7&&permitted(v,w.getURL()))await w.executeJavaScript('(()=>{const customSlot='+custom+';'+code+'\n})()').catch(()=>{});return}
  if(good(w.getURL(),false))try{await w.executeJavaScript('(()=>{'+code+'\n})()')}catch{if(current===v)status({error:'请使用完整页面'})}
 })
 w.on('did-fail-load',(_,err,msg,url,main)=>{if(main&&err!==-3&&v===current)status({error:'连接失败，请检查网络后重试'})})
 return v
}
async function open(url,custom){
 if(custom!==undefined){
  try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||!Number.isSafeInteger(custom)||!(custom>=7||custom===-1&&u.hostname==='github.com'))return}catch{return}
 }else if(!good(url,false))return
 const key=(custom===undefined?'':custom+'|')+new URL(url).origin
 let v=views.get(key)
 if(!v){v=attach(url,custom);views.set(key,v)}
 if(current&&current!==v)current.setVisible(false)
 current=v;layout();v.setVisible(true)
 const w=v.webContents;note(v)
 if(!w.getURL()||w.getURL()==='about:blank'){await w.loadURL(url).catch(()=>{});return}
 if(url===v.start||url===w.getURL())return
 if(await w.executeJavaScript('Boolean(window.jstPending?.())').catch(()=>false)){
  if(dialog.showMessageBoxSync(win,{message:'切换页面可能丢失当前附件，是否继续？',buttons:['留在此页','切换'],cancelId:0})!==1)return
 }
 v.start=url;await w.loadURL(url).catch(()=>{})
}
ipcMain.on('study',async(e,cmd,url,id)=>{
 if(e.sender!==win.webContents||e.senderFrame!==win.webContents.mainFrame)return
 if(cmd==='custom'&&typeof url==='string')return open(url,id)
 if(cmd==='open'&&typeof url==='string')return open(url)
 if(cmd==='student'){
  const w=views.get(origins[2])?.webContents
  const student=w&&!w.isDestroyed()&&w.getURL().startsWith(origins[2]+'/')?await w.executeJavaScript('window.jstStudent?.()').catch(()=>null):null
  status({student:student||null});return
 }
 if(!current)return
 const w=current.webContents
 if(cmd==='home')return home()
 if(cmd==='back'||cmd==='reload'||cmd==='start'){
  if(await w.executeJavaScript('Boolean(window.jstPending?.())').catch(()=>false)){
   if(dialog.showMessageBoxSync(win,{message:'此操作可能丢失未提交的附件。',buttons:['取消','继续'],cancelId:0})!==1)return
  }
  if(cmd==='back'){if(w.navigationHistory.canGoBack())w.navigationHistory.goBack();else home()}
  if(cmd==='reload')w.reload()
  if(cmd==='start')w.loadURL(current.start).catch(()=>{})
  return
 }
 if(current.custom===-1)return notify('当前为 GitHub 页面。')
 if(!(current.custom>=7?permitted(current,w.getURL()):good(w.getURL(),false)))return notify('请先完成校方认证。')
 const ops={raw:'window.jstRaw?.()',flow:'window.jstFlow?.()',save:'window.jstRead?.()'}
 if(!Object.hasOwn(ops,cmd))return
 if(cmd==='save'&&dialog.showMessageBoxSync(win,{message:'将本页可见的学习信息保存到本机？',buttons:['取消','保存'],cancelId:0})!==1)return
 const info=await w.executeJavaScript(ops[cmd]).catch(()=>null)
 if(cmd==='save'){
  if(!info||info.p!==slot(current)||!Array.isArray(info.rows)||!info.rows.length||JSON.stringify(info).length>200000)return notify('该页面暂无可保存内容。')
  status({info});notify('已保存到「信息」。')
 }
})
app.whenReady().then(async()=>{
 const ses=session.fromPartition('persist:school')
 ses.setPermissionRequestHandler((wc,p,cb)=>cb(false))
 ses.setPermissionCheckHandler(()=>false)
 ses.on('will-download',(e)=>{e.preventDefault();notify('本版本暂不支持下载附件。')})
 win=new BrowserWindow({width:1330,height:900,minWidth:920,minHeight:620,autoHideMenuBar:true,show:false,title:'济事通',webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
 win.removeMenu()
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',e=>e.preventDefault())
 win.on('resize',layout)
 win.on('closed',()=>{for(const v of views.values())if(!v.webContents.isDestroyed())v.webContents.close()})
 const interval=setInterval(()=>{for(const v of views.values())poll(v)},12000)
 win.on('closed',()=>clearInterval(interval))
 await win.loadFile(path.join(root,'index.html'))
 if(process.argv.includes('--jst-test')&&!app.isPackaged){try{await require('../fixtures/check.cjs')(win,attach,code);app.exit(0)}catch(e){console.error(e);app.exit(1)}}
 else win.show()
})
app.on('window-all-closed',()=>app.quit())
