const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const assets = {
  'index.html':'text/html', 'app.js':'text/javascript', 'icons.js':'text/javascript',
  'priority.js':'text/javascript', 'catalog.js':'text/javascript', 'style.css':'text/css', 'coast.svg':'image/svg+xml',
  'vazir.woff2':'font/woff2'
}
http.createServer((req,res)=>{
  const file=req.url.split('?')[0].slice(1)||'index.html'
  if(!Object.hasOwn(assets,file)) return res.writeHead(404).end()
  fs.readFile(path.join(__dirname,file),(error,data)=>{
    if(error) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':assets[file],'Cache-Control':'no-cache'}).end(data)
  })
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'))

