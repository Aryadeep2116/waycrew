import {existsSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const entry=resolve(root,'dist-server','server','index.js');
if(!existsSync(entry)){
 console.error('WAYCREW server is not built. Run "npm run build" before "npm start".');
 process.exit(1);
}
await import(entry);
