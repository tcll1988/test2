// A small file server that answers byte ranges, as GitHub Pages does (videos and sounds need them to jump).
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]),types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.mp4':'video/mp4','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.json':'application/json'};
http.createServer((q,r)=>{
  let f=path.join(root,path.normalize(decodeURIComponent(q.url.split('?')[0]))); if(f.endsWith('/')) f+='index.html';
  fs.stat(f,(e,s)=>{ if(e||!s.isFile()){r.writeHead(404);return r.end();}
    const h={'content-type':types[path.extname(f)]||'application/octet-stream','accept-ranges':'bytes','cache-control':'max-age=600'}, m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||'');
    if(m){const a=+m[1],b=Math.min(m[2]?+m[2]:s.size-1,s.size-1);r.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${s.size}`,'content-length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(r);}
    else{r.writeHead(200,{...h,'content-length':s.size});fs.createReadStream(f).pipe(r);} });
}).listen(8000,'127.0.0.1');
