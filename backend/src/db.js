import { readFile, mkdir, writeFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

export async function connectDatabase({ url, directory = '.data', ssl = false } = {}) {
  const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  if (url) {
    const engine = new pg.Pool({ connectionString: url, ssl: ssl ? { rejectUnauthorized: true } : false });
    await engine.query(sql);
    return {query:(sql,params=[])=>engine.query(sql,params),close:()=>engine.end()};
  }
  // Portable local PostgreSQL: persist a complete snapshot after each write.
  // Production uses the PostgreSQL server above, not this single-process adapter.
  await mkdir(directory,{recursive:true});
  const snapshot=path.join(directory,'database.tar'),lock=path.join(directory,'process.lock');
  try { await writeFile(lock,String(process.pid),{flag:'wx'}); }
  catch(err) {
    if(err.code!=='EEXIST')throw err;
    const pid=Number(await readFile(lock,'utf8'));
    let running=false;
    if(Number.isInteger(pid)&&pid>0){try{process.kill(pid,0);running=true;}catch(e){if(e.code!=='ESRCH')throw e;}}
    if(running)throw new Error('La base de datos local ya está abierta por otro proceso.');
    await unlink(lock);await writeFile(lock,String(process.pid),{flag:'wx'});
  }
  let bytes;
  try {bytes=await readFile(snapshot);}catch(err){if(err.code!=='ENOENT'){await unlink(lock);throw err;}}
  let engine;
  try{
    engine=new PGlite(bytes?{loadDataDir:new Blob([bytes])}:{});
    await engine.exec(sql);
  }catch(err){await unlink(lock);throw err;}
  const persist=async()=>{
    const blob=await engine.dumpDataDir('none');
    await writeFile(snapshot+'.tmp',Buffer.from(await blob.arrayBuffer()));
    await rename(snapshot+'.tmp',snapshot);
  };
  await persist();
  let queue=Promise.resolve();
  return {
    query(sql,params=[]){
      const operation=queue.then(async()=>{
        const result=await engine.query(sql,params);
        if(!/^\s*SELECT\b/i.test(sql))await persist();
        return result;
      });
      queue=operation.catch(()=>{});
      return operation;
    },
    async close(){await queue;await engine.close();await unlink(lock);}
  };
}
