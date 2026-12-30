import 'dotenv/config';
import {connectDatabase,disconnectDatabase,makeStore} from './store.js';
import {seed} from './seed-data.js';
if(!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in backend/.env first.');
await connectDatabase(process.env.MONGODB_URI);
try { await seed(makeStore(true)); console.log('Development seed complete.'); }
finally { await disconnectDatabase(); }
