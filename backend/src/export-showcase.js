import {writeFile} from 'node:fs/promises';
import {makeStore} from './store.js';
import {seed} from './seed-data.js';
const store=makeStore();
await seed(store);
const names=['User','Profile','Job','Referral','Notification','SavedJob','Report','Message'];
const snapshot=Object.fromEntries(await Promise.all(names.map(async name=>[name,await store.all(name)])));
await writeFile(new URL('../../frontend/src/showcase-seed.json',import.meta.url),JSON.stringify(snapshot,null,2)+'\n');
