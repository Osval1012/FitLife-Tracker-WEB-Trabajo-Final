import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { connectDatabase } from '../src/db.js';
import { createApp } from '../src/app.js';

let db,server,base,cookie,otherCookie,userId,temp;
const secret='test-secret-at-least-32-characters-long';
const databaseOptions=()=>process.env.TEST_DATABASE_URL?{url:process.env.TEST_DATABASE_URL}:{directory:path.join(temp,'db')};
async function request(route,{method='GET',data,session=cookie,headers={}}={}) {
  const r=await fetch(base+route,{method,headers:{'Content-Type':'application/json',...(session?{Cookie:session}:{}),...headers},...(data!==undefined?{body:JSON.stringify(data)}:{})});
  return {status:r.status,body:r.status===204?null:await r.json(),cookie:r.headers.get('set-cookie')};
}
before(async()=>{
  await mkdir('.data',{recursive:true});
  temp=await mkdtemp(path.resolve('.data','test-'));
  db=await connectDatabase(databaseOptions());
  const app=createApp({db,secret,rateLimitEnabled:false});
  server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  base=`http://127.0.0.1:${server.address().port}/api`;
});
after(async()=>{if(server)await new Promise(r=>server.close(r));if(db)await db.close();if(temp)await rm(temp,{recursive:true,force:true});});
test('API rejects unauthenticated access',async()=>assert.equal((await request('/workouts',{session:null})).status,401));
test('Registration stores a hash and sets HttpOnly session',async()=>{
  const r=await request('/auth/register',{method:'POST',data:{name:'Ana Prueba',email:'ana@example.test',password:'Seguro12345!'}});
  assert.equal(r.status,201); assert.match(r.cookie,/HttpOnly/);assert.match(r.cookie,/SameSite=Strict/);
  cookie=r.cookie.split(';')[0]; userId=r.body.id;
  const {rows}=await db.query('SELECT password_hash FROM users WHERE id=$1',[userId]);
  assert.notEqual(rows[0].password_hash,'Seguro12345!');assert.equal(r.body.password_hash,undefined);
});
test('Reject invalid registration and duplicate email',async()=>{
  assert.equal((await request('/auth/register',{method:'POST',data:{name:'A',email:'bad',password:'x'}})).status,400);
  assert.equal((await request('/auth/register',{method:'POST',data:{name:'Ana',email:'ANA@example.test',password:'Seguro12345!'}})).status,409);
});
test('Login accepts correct password and rejects wrong password',async()=>{
  assert.equal((await request('/auth/login',{method:'POST',data:{email:'ana@example.test',password:'incorrecto'}})).status,401);
  const r=await request('/auth/login',{method:'POST',data:{email:'ana@example.test',password:'Seguro12345!'}});
  assert.equal(r.status,200);cookie=r.cookie.split(';')[0];
});
test('JWT tampering and expiration are rejected',async()=>{
  assert.equal((await request('/me',{session:'fitlife_session=invalid'})).status,401);
  const expired=jwt.sign({sub:userId},secret,{expiresIn:-1,issuer:'fitlife',audience:'fitlife-web'});
  assert.equal((await request('/me',{session:'fitlife_session='+expired})).status,401);
});
const samples={
  workouts:{title:'Caminata',date:'2026-10-20',minutes:30,intensity:'moderada',notes:'Parque'},
  meals:{title:'Avena con fruta',date:'2026-10-20',calories:350,category:'desayuno',notes:''},
  sleep:{date:'2026-10-20',hours:7.5,quality:'reparador',notes:'Descanso'}
};
for(const [type,data] of Object.entries(samples))test(`${type}: create, list, read, update, isolate and delete`,async()=>{
  if(!otherCookie){
    const r=await request('/auth/register',{method:'POST',data:{name:'Otro Usuario',email:'otro@example.test',password:'OtraClave123!'}});
    otherCookie=r.cookie.split(';')[0];
  }
  const r=await request('/'+type,{method:'POST',data});assert.equal(r.status,201);
  const id=r.body.id;
  assert.equal((await request('/'+type)).body.length,1);
  assert.equal((await request('/'+type+'/'+id)).status,200);
  assert.equal((await request('/'+type+'/'+id,{method:'PUT',data:{...data,notes:'Actualizado'}})).body.notes,'Actualizado');
  assert.equal((await request('/'+type,{session:otherCookie})).body.length,0);
  for(const method of ['GET','PUT','DELETE']) assert.equal((await request('/'+type+'/'+id,{method,session:otherCookie,...(method==='PUT'?{data}: {})})).status,404);
  assert.equal((await request('/'+type+'/'+id,{method:'DELETE'})).status,204);
  assert.equal((await request('/'+type+'/'+id)).status,404);
});
test('Validation rejects invalid dates, negative values, enums and fractional minutes',async()=>{
  for(const data of [{...samples.workouts,date:'2026-02-30'},{...samples.workouts,minutes:-1},{...samples.workouts,minutes:1.5},{...samples.workouts,intensity:'extrema'}])
    assert.equal((await request('/workouts',{method:'POST',data})).status,400);
  assert.equal((await request('/sleep',{method:'POST',data:{...samples.sleep,hours:25}})).status,400);
});
test('One sleep record per user and date',async()=>{
  assert.equal((await request('/sleep',{method:'POST',data:samples.sleep})).status,201);
  assert.equal((await request('/sleep',{method:'POST',data:samples.sleep})).status,409);
});
test('Profile goals persist and reject invalid values',async()=>{
  const r=await request('/me',{method:'PUT',data:{name:'Ana Nueva',exercise_goal:45,sleep_goal:8.5}});
  assert.equal(r.status,200);assert.equal((await request('/me')).body.exercise_goal,45);
  assert.equal((await request('/me',{method:'PUT',data:{name:'Ana',exercise_goal:0,sleep_goal:8}})).status,400);
});
test('Cross-origin writes and invalid identifiers are rejected',async()=>{
  assert.equal((await request('/workouts',{method:'POST',data:samples.workouts,headers:{Origin:'https://evil.example'}})).status,403);
  assert.equal((await request('/workouts/not-an-id')).status,400);
});
test('SQL injection content remains plain data',async()=>{
  const data={...samples.workouts,title:"'); DROP TABLE users; --"};
  const r=await request('/workouts',{method:'POST',data});assert.equal(r.status,201);assert.equal(r.body.title,data.title);
  assert.equal((await request('/me')).status,200);
});
test('Malformed JSON and oversized bodies return controlled errors',async()=>{
  const bad=await fetch(base+'/workouts',{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:'{'});
  assert.equal(bad.status,400);
  assert.equal((await request('/workouts',{method:'POST',data:{...samples.workouts,notes:'a'.repeat(20000)}})).status,413);
});
test('JSON arrays are rejected as invalid form bodies',async()=>{
  assert.equal((await request('/auth/register',{method:'POST',data:[]})).status,400);
  assert.equal((await request('/workouts',{method:'POST',data:[]})).status,400);
});
test('Production cookies require HTTPS and health checks query the database',async()=>{
  const production=createApp({db,secret,production:true,origin:'https://fitlife.example',rateLimitEnabled:false});
  const listener=await new Promise(resolve=>{const s=production.listen(0,'127.0.0.1',()=>resolve(s));});
  try{
    const root=`http://127.0.0.1:${listener.address().port}/api`;
    const login=await fetch(root+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://fitlife.example'},body:JSON.stringify({email:'ana@example.test',password:'Seguro12345!'})});
    assert.equal(login.status,200);assert.match(login.headers.get('set-cookie'),/Secure/);
    assert.equal((await fetch(root+'/health')).status,200);
  }finally{await new Promise(r=>listener.close(r));}
});
test('Logout clears the browser session cookie',async()=>{
  const r=await request('/auth/logout',{method:'POST',data:{}});
  assert.equal(r.status,204);assert.match(r.cookie,/Expires=Thu, 01 Jan 1970/);
});

test('Client-supplied owner and identifier cannot overwrite another account',async()=>{
  const r=await request('/workouts',{method:'POST',session:otherCookie,data:{...samples.workouts,id:userId,user_id:userId}});
  assert.equal(r.status,201);
  assert.notEqual(r.body.user_id,userId);
  assert.notEqual(r.body.id,userId);
  assert.equal((await request('/workouts/'+r.body.id)).status,404);
  const update=await request('/workouts/'+r.body.id,{method:'PUT',session:otherCookie,data:{...samples.workouts,user_id:userId}});
  assert.equal(update.body.user_id,r.body.user_id);
});

test('Security headers and sensitive project files are not exposed',async()=>{
  const response=await fetch(base.replace(/\/api$/,'/'));
  assert.equal(response.status,200);
  assert.match(response.headers.get('content-security-policy'),/script-src 'self'/);
  assert.match(response.headers.get('content-security-policy'),/frame-ancestors 'self'/);
  assert.equal(response.headers.get('x-content-type-options'),'nosniff');
  assert.equal(response.headers.get('x-powered-by'),null);
  const profile=await fetch(base+'/me',{headers:{Cookie:cookie}});
  assert.equal(profile.status,200);
  assert.equal(profile.headers.get('cache-control'),'no-store');
  for(const path of ['/.env','/.git/config','/backend/src/schema.sql','/.private/acceso-evaluacion.json']){
    const r=await fetch(base.replace(/\/api$/,'')+path);
    assert.equal(r.status,404,path);
  }
});

test('Cross-origin requests cannot register, update or delete',async()=>{
  const headers={Origin:'https://untrusted.example'};
  assert.equal((await request('/auth/register',{method:'POST',headers,data:{name:'Cross Origin',email:'cross@example.test',password:'Secure12345!'}})).status,403);
  assert.equal((await request('/me',{method:'PUT',headers,data:{name:'Modified',exercise_goal:40,sleep_goal:8}})).status,403);
  assert.equal((await request('/workouts/00000000-0000-0000-0000-000000000000',{method:'DELETE',headers})).status,403);
  assert.equal((await request('/auth/logout',{method:'POST',headers:{Origin:'null'},data:{}})).status,403);
});

test('Authentication request limit rejects excess attempts',async()=>{
  const limited=createApp({db,secret,rateLimitEnabled:true});
  const listener=await new Promise(resolve=>{const s=limited.listen(0,'127.0.0.1',()=>resolve(s));});
  try{
    const endpoint=`http://127.0.0.1:${listener.address().port}/api/auth/login`;
    for(let i=0;i<60;i++){
      const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'absent@example.test',password:'wrong'})});
      assert.equal(r.status,401);
    }
    const blocked=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'absent@example.test',password:'wrong'})});
    assert.equal(blocked.status,429);
    assert.ok(Number(blocked.headers.get('retry-after'))>0);
  }finally{await new Promise(r=>listener.close(r));}
});

test('Data survives database close and reopen',async()=>{
  await db.close();db=await connectDatabase(databaseOptions());
  const {rows}=await db.query('SELECT name FROM users WHERE id=$1',[userId]);assert.equal(rows[0].name,'Ana Nueva');
});
