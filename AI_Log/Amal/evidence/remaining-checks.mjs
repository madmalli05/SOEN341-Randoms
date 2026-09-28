// Run from the repository root after npm install && npm run build.
// API checks only; no browser/manual-test claims.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
const port = 3107;
const base = `http://127.0.0.1:${port}`;
let server;
const results=[];
async function start() {
  server=spawn(process.execPath,['server/dist/index.js'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server exited');})]);
}
async function stop(){server.kill();await once(server,'exit');}
async function req(path,options){let r=await fetch(base+path,options);return {status:r.status,body:await r.json().catch(()=>null)};}
function check(id,expected,actual,ok){results.push({id,expected,actual,result:ok?'PASS':'FAIL'});}
async function upload(name,bytes,type){let f=new FormData();f.append('resume',new Blob([bytes],{type}),name);return req('/api/resumes',{method:'POST',body:f});}
try {
await start();
const health=await req('/api/health');check('A01','200, status ok',health,health.status===200&&health.body.status==='ok');
const initial=await req('/api/profile');
const updated={fullName:'Synthetic QA Person',headline:'Reload marker',location:'Test City',skills:['Java','QA']};
const put=await req('/api/profile',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(updated)});
if(put.status!==200)throw Error('Could not seed profile for persistence check');
const invalid=await req('/api/profile',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...updated,fullName:' '.repeat(3)})});
check('A02','400 for whitespace-only name',invalid,invalid.status===400);
const long=await req('/api/profile',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...updated,headline:'x'.repeat(121)})});
check('A03','400 for 121-character headline',long,long.status===400);
const pdf=await readFile('AI_Log/Amal/evidence/synthetic.pdf');
const seeded=await upload('synthetic.pdf',pdf,'application/pdf');
if(seeded.status!==201)throw Error('Could not seed resume for persistence check');
let list=await req('/api/resumes');check('A04','List includes seed filename, size, MIME, ID, timestamp',list,list.body.some(r=>r.id===seeded.body.id&&r.size===pdf.length&&r.originalName==='synthetic.pdf'&&r.mimeType==='application/pdf'&&r.uploadedAt));
const txt=await upload('unsupported.txt',Buffer.from('Synthetic QA only'),'text/plain');check('A05','400 and PDF/DOCX error',txt,txt.status===400&&txt.body.error.includes('Only PDF and DOCX'));
for(const [id,size,expected] of [['A06',5242879,201],['A07',5242880,201],['A08',5242881,413]]){
 const bytes=Buffer.alloc(size,32);pdf.copy(bytes);const r=await upload(`synthetic-${size}.pdf`,bytes,'application/pdf');check(id,`${expected} for ${size} bytes`,r,r.status===expected);
}
const reloadP=await req('/api/profile'),reloadR=await req('/api/resumes');
check('A09','New GET retains seeded profile and resume (API reload analogue)',{profile:reloadP,resumes:reloadR},reloadP.body.headline===updated.headline&&reloadR.body.some(x=>x.id===seeded.body.id));
await stop();await start();
const restartedP=await req('/api/profile'),restartedR=await req('/api/resumes');
check('A10','After actual server process restart: default profile and empty resume list',{profile:restartedP,resumes:restartedR},restartedP.body.fullName===initial.body.fullName&&restartedP.body.headline===initial.body.headline&&restartedR.body.length===0);
await stop();
console.log(JSON.stringify({testedSha:'0f5f813a0f2d4447deedaf1c511ef5c595a01a9d',executedAt:new Date().toISOString(),layer:'HTTP API against compiled unchanged application',results},null,2));
}catch(e){if(server)server.kill();console.error(e);process.exitCode=1;}
