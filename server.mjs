// node server.mjs job.json   or   node server.mjs '{"range":[0,60],"N":8,"scale":1,"out":"film.mp4"}'
// Opens headless Chrome, draws every frame with WebGL2, pipes them to ffmpeg.
import http from 'http';import fs from 'fs';import path from 'path';import {spawn,spawnSync} from 'child_process';import {fileURLToPath} from 'url';
const arg=process.argv[2]||'jobs/still.json';const job=JSON.parse(arg.trim().startsWith('{')?arg:fs.readFileSync(arg,'utf8'));const W=Math.round(1920*(job.scale||1)/2)*2,H=Math.round(1080*(job.scale||1)/2)*2;
const root=path.dirname(fileURLToPath(import.meta.url));
const CHROME=process.env.CHROME_PATH||{win32:['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'],darwin:['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],linux:['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser']}[process.platform]?.find(p=>fs.existsSync(p));
if(!CHROME){console.error('Chrome not found: set CHROME_PATH');process.exit(1)}
const ANGLE={win32:'d3d11',darwin:'metal'}[process.platform]||'gl';
let ff=null,n=0,t0=Date.now(),chrome;
const total=job.times?job.times.length:Math.round((job.range[1]-job.range[0])*(job.fps||60));
if(!job.times)ff=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',`${W}x${H}`,'-r',String(job.fps||60),'-i','-','-vf','vflip,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset',job.preset||'medium','-crf',String(job.crf||13),'-tune','grain','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',job.out],{stdio:['pipe','inherit','inherit']});
const done=c=>{chrome.kill();srv.closeAllConnections();srv.close();setTimeout(()=>process.exit(c),300)};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/job'){r.end(JSON.stringify({...job,W,H}));return}
 if(u.pathname==='/log'){let b='';q.on('data',d=>b+=d).on('end',()=>{console.log(b);r.end();if(b.startsWith('FATAL'))done(1)});return}
 if(u.pathname==='/frame'){const cs=[];q.on('data',d=>cs.push(d)).on('end',async()=>{const b=Buffer.concat(cs);n++;
   if(ff){if(!ff.stdin.write(b))await new Promise(z=>ff.stdin.once('drain',z));r.end();if(n%120==0||n==total)console.log(n+'/'+total,((Date.now()-t0)/n|0)+'ms/f');if(n==total){ff.stdin.end();ff.on('close',()=>done(0))}}
   else{spawnSync('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',`${W}x${H}`,'-i','-','-vf','vflip','-frames:v','1',job.out+'/'+Number(u.searchParams.get('t')).toFixed(3)+'.png'],{input:b,stdio:['pipe','inherit','inherit']});r.end();if(n==total){console.log('done',Date.now()-t0,'ms');done(0)}}});return}
 const f=path.join(root,u.pathname==='/'?'gl/index.html':u.pathname);if(!fs.existsSync(f)){r.statusCode=404;r.end();return}
 r.setHeader('content-type',f.endsWith('html')?'text/html; charset=utf-8':f.endsWith('js')?'text/javascript; charset=utf-8':'application/octet-stream');fs.createReadStream(f).pipe(r)});
if(job.times)fs.mkdirSync(job.out,{recursive:true});
srv.listen(0,'127.0.0.1',()=>{chrome=spawn(CHROME,['--headless=new','--use-angle='+ANGLE,'--enable-gpu','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-gpu-watchdog','--no-first-run','--user-data-dir='+path.join(root,'.chrome'+(job.prof||0)),'http://127.0.0.1:'+srv.address().port+'/'],{stdio:'ignore'});});

setTimeout(()=>{if(!n){console.log('no frames');done(1)}},700000);
