import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {makeStore} from './store.js';
import {seed} from './seed-data.js';
import {createApp} from './app.js';

test('local referral workflow',async(t)=>{
  const store=makeStore();
  await seed(store);
  const events=[];
  const server=createServer(createApp(store,(event)=>events.push(event)));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port+'/api';
  async function request(path,method='GET',body){
    const response=await fetch(base+path,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
    return {status:response.status,data:await response.json()};
  }
  const workspace=(await request('/workspace')).data;
  const seeker=workspace.User.find(u=>u.role==='seeker');
  const job=workspace.Job[0];
  const search=await request('/jobs?company=Microsoft&limit=1');
  assert.equal(search.status,200);
  assert.equal(search.data.items.length,1);
  assert.ok(search.data.total>=1);
  const referral=await request('/referrals','POST',{job:job._id,seeker:seeker._id,message:'I am interested.'});
  assert.equal(referral.status,201);
  assert.equal(referral.data.status,'Pending');
  const updated=await request('/referrals/'+referral.data._id,'PATCH',{status:'Accepted'});
  assert.equal(updated.data.status,'Accepted');
  const saved=await request('/saved-jobs','POST',{user:seeker._id,job:job._id});
  assert.equal(saved.data.saved,true);
  const removed=await request('/saved-jobs','POST',{user:seeker._id,job:job._id});
  assert.equal(removed.data.saved,false);
  const duplicate=await request('/referrals','POST',{job:job._id,seeker:seeker._id,message:'Again'});
  assert.equal(duplicate.status,400);
  const final=(await request('/workspace')).data;
  assert.ok(final.Notification.filter(n=>n.user===seeker._id).length>=2);
  assert.ok(events.includes('notification'));
});
