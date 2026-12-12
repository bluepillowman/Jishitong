(()=>{
const sites=['1.tongji.edu.cn','canvas.tongji.edu.cn','192.0.2.1','mips246.tongji.edu.cn','oj.tongji.edu.cn','192.0.2.1:2080']
const p=sites.indexOf(location.host)
if(p<0||/\/(login|oauth|authserver)/i.test(location.pathname))return;
const style=document.createElement('style')
style.textContent='table{border-collapse:collapse!important;font:15px/1.6 "Microsoft YaHei",sans-serif!important}td,th{padding:9px!important;border-color:#d9e2f0!important}th{background:#eaf1ff!important;color:#083da6!important}tr:hover>td{background:#eef5ff!important;color:#152641!important}input[type=submit],button[type=submit]{background:#083da6!important;color:white!important;border-radius:8px!important;padding:9px 16px!important}input,select,textarea{font-size:16px!important}a{line-height:1.7!important}'
// Only collect visible text, never fields, HTML, cookies or session parameters.
function locate(){
 const fields=[...document.querySelectorAll('input[type=file]:not(:disabled),textarea:not(:disabled),[contenteditable=true],button,a,input[type=submit]')]
 const visible=fields.filter(x=>x.getClientRects().length)
 const uploads=visible.filter(x=>x.type==='file')
 if(uploads.length>1){
  const picker=document.createElement('dialog')
  picker.style='width:min(400px,88vw);max-height:75vh;border:1px solid #d7e1f1;border-radius:14px;padding:18px;background:white;color:#17243b'
  const head=document.createElement('h3');head.textContent='选择要定位的题目';picker.append(head)
  function option(text,fn){
   const el=document.createElement('button');el.type='button';el.textContent=text
   el.style='display:block;width:100%;text-align:left;white-space:normal;line-height:1.5;padding:12px;background:#eef4ff;color:#083da6;border:0;border-radius:8px;margin-top:8px;cursor:pointer'
   el.onclick=()=>{picker.close();fn?.()};picker.append(el)
  }
  uploads.forEach((field,i)=>{
   const cells=field.closest('tr')?.cells
   const title=cells?.[1]?.innerText||field.labels?.[0]?.innerText||'附件 '+(i+1)
   option(title+' '+(cells?.[2]?.innerText||''),()=>focusField(field))
  })
  option('取消');picker.onclose=()=>picker.remove();document.body.append(picker);picker.showModal();return
 }

 const field=visible.find(x=>x.type==='file')||visible.find(x=>/提交作业|上传文件|添加附件|Submit Assignment|开始作业|Start Assignment/i.test(x.innerText||x.value||''))||visible.find(x=>x.matches('textarea,[contenteditable=true]'))||visible.find(x=>/提交|上传|Submit|Upload/i.test(x.innerText||x.value||''))
 if(!field){alert('当前页没有找到提交控件，请先打开具体作业。');return}
 focusField(field)
}
function focusField(field){
 field.scrollIntoView({block:'center',inline:'center'})
 field.animate([{outline:'4px solid #083DA6'},{outline:'4px solid transparent'}],{duration:1300,iterations:3})
}

function read(){return jstExtract(document,location,p)}
if(!globalThis.chrome?.storage?.local){window.jstRead=read;window.jstLocate=locate;window.jstStyle=()=>style.isConnected?style.remove():document.head.append(style);return}
const bar=document.createElement('div')
bar.style='position:fixed;bottom:16px;right:16px;z-index:2147483647'
const root=bar.attachShadow({mode:'closed'})
function btn(name,fn){const b=document.createElement('button');b.style='background:#083da6;border:1px solid #ffffff55;padding:10px;color:white;border-radius:8px;cursor:pointer;font:14px sans-serif';b.textContent=name;b.onclick=fn;root.append(b)}
btn('济事通 · 摘录',async e=>{
 if(!e.isTrusted||!confirm('将本页可见的表格和列表文字保存到本机？可能包含个人信息。'))return
 const data=read();if(!data.rows.length)return alert('当前没有可以摘录的记录')
 await chrome.storage.local.set({['page'+p+':'+data.section]:data})
 alert('已保存 '+data.rows.length+' 条文字，回到济事通的「信息」查看。')
})
btn('定位提交',locate)
btn('切换排版',()=>style.isConnected?style.remove():document.head.append(style))
btn('×',()=>bar.remove())
document.body.append(bar)
})()


