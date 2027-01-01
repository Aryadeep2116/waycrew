import {createApp} from './app.js';
const port=Number(process.env.PORT??3000);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('PORT must be an integer between 1 and 65535');
const host=process.env.HOST??'0.0.0.0';
const {app,db}=createApp();
const server=app.listen(port,host,()=>console.log(`WAYCREW listening at http://${host}:${port}`));
const cleanup=setInterval(()=>{try{db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(new Date().toISOString());}catch{/* database closing */}},6*3600000);
cleanup.unref?.();
for(const signal of ['SIGINT','SIGTERM'] as const)process.on(signal,()=>{clearInterval(cleanup);server.close(()=>{db.close();process.exit(0);});});
