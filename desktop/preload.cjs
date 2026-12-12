const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('JST',{
 custom:(url,id)=>ipcRenderer.send('study','custom',url,id),
 open:url=>ipcRenderer.send('study','open',url),
 command:cmd=>ipcRenderer.send('study',cmd),
 listen:fn=>ipcRenderer.on('status',(_,data)=>fn(data))
})
