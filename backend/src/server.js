import { randomBytes } from 'node:crypto';
import { connectDatabase } from './db.js';
import { createApp } from './app.js';

const production = process.env.NODE_ENV === 'production';
const origin = process.env.APP_ORIGIN || process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 3000}`;
const secret = process.env.JWT_SECRET || (production ? '' : randomBytes(48).toString('hex'));
if(secret.length < 32 || (production && secret.startsWith('replace-'))) throw new Error('Configura JWT_SECRET aleatorio de al menos 32 caracteres.');
if(production && (!process.env.DATABASE_URL || !origin.startsWith('https://'))) throw new Error('Producción requiere DATABASE_URL y un origen público HTTPS.');
const db = await connectDatabase({url:process.env.DATABASE_URL,directory:process.env.DATA_DIR || '.data',ssl:process.env.DATABASE_SSL === 'true'});
const port = Number(process.env.PORT || 3000);
const app = createApp({db,secret,production,origin});
const server = app.listen(port,()=>console.log(`FitLife Tracker: http://localhost:${port}`));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(async()=>{await db.close();process.exit(0);}));
