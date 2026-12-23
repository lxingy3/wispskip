// Local-only static file server for playing and reviewing the build.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,extname} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp'};
const port=Number(process.env.PORT||4173);
createServer(async (req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    const p=decodeURIComponent(url.pathname.slice(1))||'index.html';
    const filename=resolve(root,p),mime=types[extname(filename)];
    if(!filename.startsWith(resolve(root)+sep)||!mime||!(/^(?:index\.html|(?:src|art)\/[\w.-]+)$/.test(p)))throw Error();
    const content=await readFile(filename);
    res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store'});
    res.end(content);
  }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('Wispskip at http://127.0.0.1:'+port+'/'));
