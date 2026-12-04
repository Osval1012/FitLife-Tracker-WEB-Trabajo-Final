import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { credentials, profile, resources, InputError } from './validation.js';

const publicUser = 'id,name,email,exercise_goal,sleep_goal';
export function createApp({ db, secret, production = false, origin = 'http://localhost:3000', rateLimitEnabled = true }) {
  const app = express();
  app.disable('x-powered-by');
  if (production) app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: { directives: { 'script-src': ["'self'"], 'img-src': ["'self'","data:"], 'upgrade-insecure-requests': production ? [] : null } } }));
  app.use(express.json({ limit: '16kb' }));
  app.use('/api', (req,res,next) => {
    res.set('Cache-Control','no-store');
    if (!['GET','HEAD','OPTIONS'].includes(req.method) && req.headers.origin && req.headers.origin !== origin)
      return res.status(403).json({ error: 'Origen de solicitud no permitido.' });
    if (['POST','PUT','PATCH'].includes(req.method) && !req.is('application/json'))
      return res.status(415).json({error:'Usa application/json.'});
    if (['POST','PUT','PATCH'].includes(req.method) && (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)))
      return res.status(400).json({error:'Envía un objeto JSON válido.'});
    next();
  });
  if (rateLimitEnabled) app.use('/api/auth', rateLimit({ windowMs: 15*60*1000, limit: 60, standardHeaders:'draft-8', legacyHeaders:false, message:{error:'Demasiados intentos. Espera 15 minutos.'} }));
  const cookieOptions = { httpOnly:true, secure:production, sameSite:'strict', path:'/', maxAge:8*60*60*1000 };
  const issueSession = (res,id) => res.cookie('fitlife_session', jwt.sign({sub:id},secret,{expiresIn:'8h',issuer:'fitlife',audience:'fitlife-web'}),cookieOptions);
  const authenticate = (req,res,next) => {
    try {
      const token = req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('fitlife_session='))?.slice(16);
      req.userId = jwt.verify(token,secret,{algorithms:['HS256'],issuer:'fitlife',audience:'fitlife-web'}).sub;
      next();
    } catch { res.status(401).json({error:'Inicia sesión para continuar.'}); }
  };
  app.get('/api/health', async(req,res) => { await db.query('SELECT 1'); res.json({status:'ok'}); });
  app.post('/api/auth/register', async(req,res) => {
    const {name,email,password} = credentials(req.body,true);
    const hash = await bcrypt.hash(password,12);
    const {rows} = await db.query(`INSERT INTO users(id,name,email,password_hash) VALUES($1,$2,$3,$4) RETURNING ${publicUser}`,[randomUUID(),name,email,hash]);
    issueSession(res,rows[0].id);
    res.status(201).json(rows[0]);
  });
  app.post('/api/auth/login', async(req,res) => {
    const {email,password} = credentials(req.body,false);
    const {rows} = await db.query('SELECT * FROM users WHERE email=$1',[email]);
    if (!rows[0] || !await bcrypt.compare(password,rows[0].password_hash)) return res.status(401).json({error:'Correo o contraseña incorrectos.'});
    issueSession(res,rows[0].id);
    const {password_hash,created_at,...user} = rows[0];
    res.json(user);
  });
  app.post('/api/auth/logout',(req,res) => {
    res.clearCookie('fitlife_session',{httpOnly:true,secure:production,sameSite:'strict',path:'/'});
    res.status(204).end();
  });
  app.use('/api',authenticate);
  app.get('/api/me',async(req,res) => {
    const {rows} = await db.query(`SELECT ${publicUser} FROM users WHERE id=$1`,[req.userId]);
    if(!rows[0]) return res.status(401).json({error:'La cuenta ya no está disponible.'});
    res.json(rows[0]);
  });
  app.put('/api/me',async(req,res) => {
    const p = profile(req.body);
    const {rows} = await db.query(`UPDATE users SET name=$1,exercise_goal=$2,sleep_goal=$3 WHERE id=$4 RETURNING ${publicUser}`,[p.name,p.exercise_goal,p.sleep_goal,req.userId]);
    res.json(rows[0]);
  });
  for(const [route,{table,validate}] of Object.entries(resources)) {
    app.get(`/api/${route}`,async(req,res) => {
      const {rows} = await db.query(`SELECT * FROM ${table} WHERE user_id=$1 ORDER BY date DESC,created_at DESC`,[req.userId]);
      res.json(rows);
    });
    app.post(`/api/${route}`,async(req,res) => {
      const data = validate(req.body), keys = Object.keys(data);
      const params = [randomUUID(),req.userId,...Object.values(data)];
      const {rows} = await db.query(`INSERT INTO ${table}(id,user_id,${keys.join(',')}) VALUES(${params.map((_,i)=>'$'+(i+1)).join(',')}) RETURNING *`,params);
      res.status(201).json(rows[0]);
    });
    app.param('id',(req,res,next,id) => {
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return res.status(400).json({error:'Identificador inválido.'});
      next();
    });
    app.get(`/api/${route}/:id`,async(req,res) => {
      const {rows} = await db.query(`SELECT * FROM ${table} WHERE id=$1 AND user_id=$2`,[req.params.id,req.userId]);
      rows[0] ? res.json(rows[0]) : res.status(404).json({error:'Registro no encontrado.'});
    });
    app.put(`/api/${route}/:id`,async(req,res) => {
      const data = validate(req.body), keys = Object.keys(data), n=keys.length;
      const {rows} = await db.query(`UPDATE ${table} SET ${keys.map((k,i)=>`${k}=$${i+1}`).join(',')} WHERE id=$${n+1} AND user_id=$${n+2} RETURNING *`,[...Object.values(data),req.params.id,req.userId]);
      rows[0] ? res.json(rows[0]) : res.status(404).json({error:'Registro no encontrado.'});
    });
    app.delete(`/api/${route}/:id`,async(req,res) => {
      const {rows} = await db.query(`DELETE FROM ${table} WHERE id=$1 AND user_id=$2 RETURNING id`,[req.params.id,req.userId]);
      rows[0] ? res.status(204).end() : res.status(404).json({error:'Registro no encontrado.'});
    });
  }
  app.use('/api',(req,res)=>res.status(404).json({error:'Ruta no encontrada.'}));
  app.use(express.static(fileURLToPath(new URL('../../frontend',import.meta.url))));
  app.use((err,req,res,next) => {
    if(err instanceof InputError || err.type === 'entity.parse.failed') return res.status(400).json({error:err instanceof InputError ? err.message : 'JSON inválido.'});
    if(err.code === '23505') return res.status(409).json({error:'El correo o el registro de sueño de esa fecha ya existe.'});
    if(err.type === 'entity.too.large') return res.status(413).json({error:'Solicitud demasiado grande.'});
    console.error('Request failed:',err.code || err.name);
    res.status(500).json({error:'No se pudo completar la operación. Inténtalo de nuevo.'});
  });
  return app;
}
