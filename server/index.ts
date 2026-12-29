import {createApp} from './app.js';
const {app,db}=createApp();
const port=Number(process.env.PORT??3000);
const server=app.listen(port,process.env.HOST??'0.0.0.0',()=>console.log(`WAYCREW listening at http://localhost:${port}`));
for(const signal of ['SIGINT','SIGTERM'] as const)process.on(signal,()=>server.close(()=>{db.close();process.exit(0);}));
