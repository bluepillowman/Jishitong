const fs=require('node:fs'),read=n=>fs.readFileSync('app/'+n,'utf8')
const html=read('index.html').replace('<link rel="stylesheet" href="ui.css">','<style>'+read('ui.css').replace('campus.svg','data:image/svg+xml;base64,'+Buffer.from(read('campus.svg')).toString('base64'))+'</style>').replace('使用说明','演示说明').replace('济事通</strong>','济事通 · 演示</strong>')
const code=read('flow-model.js')+'\n;'+read('flow.js').replace('window!==top','false').replace('const p=typeof customSlot==="number"?customSlot:hosts.indexOf(location.host)','const p=window.mode').replaceAll('workflow(document,location,p)',"workflow(document,{hostname:'示例平台',pathname:'/courses/1/assignments/2'},p)").replaceAll('location.host+','"演示表单"+').replaceAll('可能触发上传','仅在本机模拟，不上传').replace('if(a.tagName===','if(false&&a.tagName===')
function demo(samples,script){
 window.previewFlow=i=>{
  const cover=document.createElement('div')
  cover.style='position:fixed;inset:0;z-index:2000;background:white;display:flex;flex-direction:column'
  cover.innerHTML='<div style="display:flex;align-items:center;padding:10px;font-size:14px"><button>‹ 返回</button>　离线演示 · 不会上传文件</div><iframe title="工作台预览" style="flex:1;border:0"></iframe>'
  document.body.append(cover)
  cover.querySelector('button').onclick=()=>cover.remove()
  const frame=cover.querySelector('iframe')
  frame.title='纯本地模拟表单'
  frame.srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;;style-src &#39;unsafe-inline&#39;;script-src &#39;unsafe-inline&#39;;form-action &#39;none&#39;"><title>示例作业</title><body>'+samples[i]+'<script>window.mode='+i+';document.addEventListener("submit",e=>{e.preventDefault();document.body.innerHTML="<h2>模拟提交完成</h2><p>离线示例，未上传任何文件。</p>"})\n'+script+'</script>'
 }
 const help=document.querySelector('#help');help.textContent='使用说明';const original=help.onclick;help.onclick=()=>{original();document.querySelector('dialog').insertAdjacentHTML('beforeend','<p>本演示使用虚构数据，无法登录或上传。可选 main.cpp 测试本地文件检查。</p>')}
 window.reportNew(2,[['demo-1','排序算法实现（示例）']])
}
const scripts=read('academic.js')+'\n;'+read('ui.js')+'\n;('+demo.toString()+')('+JSON.stringify(require('./fixtures/samples.cjs'))+','+JSON.stringify(code)+')'
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/demo.html',html.replace(/<script src="academic.js"[\s\S]*$/,()=>'<script>'+scripts.replaceAll('</script>','<\\/script>')+'</script></html>'))

