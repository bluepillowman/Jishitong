const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('app/extract.js','utf8')+'\n;'+fs.readFileSync('app/portal.js','utf8')
for (const [p,host] of ['1.tongji.edu.cn','canvas.tongji.edu.cn','192.0.2.1','mips246.tongji.edu.cn','oj.tongji.edu.cn','192.0.2.1:2080'].entries()){
 let located=false,styled=false
 const origin=(host.startsWith('192.')?'http://':'https://')+host
 const row={innerText:'课程 作业一',querySelector:()=>null,getClientRects:()=>[1],querySelectorAll:()=>[new URL(origin+'/courses/1/assignments/2')]}
 const input={type:'file',getClientRects:()=>[1],scrollIntoView(){located=true},animate(){},click(){throw Error('unexpected click')}}
 const window={},document={head:{append(){styled=true}},querySelector:()=>null,createElement:()=>({}),querySelectorAll:s=>s.includes('password')?[]:s.startsWith('tr,')?[row,row]:s.startsWith('input[type=file]')?[input]:[]}
 vm.runInNewContext(src,{document,window,location:{host,origin,pathname:'/'}})
 const a=window.jstRead()
 assert.equal(a.p,p);assert.equal(a.rows.length,1);assert.equal(a.rows[0],'课程 作业一')
 window.jstLocate();assert.ok(located);window.jstStyle();assert.ok(styled)
}
console.log('6 mock portal checks passed')
const parse=vm.runInNewContext(fs.readFileSync('app/academic.js','utf8')+';academicRows')
assert.deepEqual([...parse({code:'A00000',data:[{courseName:'实验',timeTableList:[{timeAndRoom:'周一 1-2节 教室'}]}]})],['实验 · 周一 1-2节 教室'])
assert.deepEqual([...parse({code:'A00000',data:{term:[{termName:'秋',creditInfo:[{courseName:'算法',scoreName:'良'}]}]}})],['秋 · 算法 · 良'])
assert.throws(()=>parse({code:'error'}))
console.log('Academic fixtures passed')

