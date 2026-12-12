require('./make-demo.cjs')
const fs=require('node:fs')
require('node:http').createServer((req,res)=>{if(req.url!=='/'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(__dirname+'/build/demo.html'))}).listen(48128,'127.0.0.1')
