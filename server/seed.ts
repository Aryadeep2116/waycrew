import {openDatabase,seedContent} from './db.js';
const db=openDatabase(process.env.DATABASE_PATH??'data/waycrew.sqlite');seedContent(db);console.log('Migration 1 applied. Launch content seeded without changing guest data.');db.close();
