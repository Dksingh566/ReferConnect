import seed from './showcase-seed.json';

// A disposable, browser-only walkthrough. No visitor information is sent anywhere.
export function createShowcaseApi(){
const db=structuredClone(seed);
let sequence=0;
const clone=value=>structuredClone(value);
const add=(collection,values)=>{
  const row={...values,_id:'preview-'+(++sequence),createdAt:new Date().toISOString()};
  db[collection].push(row);
  return row;
};
const lookup=(collection,id)=>db[collection].find(row=>row._id===id);
const fail=message=>{const error=new Error(message);error.response={data:{message}};throw error;};
const split=value=>Array.isArray(value)?value:String(value||'').split(',').map(s=>s.trim()).filter(Boolean);
function notify(user,text){add('Notification',{user,text,read:false});}
async function get(path){
  const url=new URL(path,'https://preview.invalid');
  if(url.pathname==='/workspace')return {data:clone(db)};
  if(url.pathname==='/jobs'){
    let rows=db.Job.filter(j=>j.active!==false);
    const q=(url.searchParams.get('q')||'').toLowerCase();
    if(q)rows=rows.filter(j=>[j.title,j.company,j.location,...j.skills].join(' ').toLowerCase().includes(q));
    for(const field of ['company','location','level','type','skill']){
      const value=(url.searchParams.get(field)||'').toLowerCase();
      if(value)rows=rows.filter(j=>(field==='skill'?j.skills.join(' '):j[field]||'').toLowerCase().includes(value));
    }
    rows=[...rows].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    const page=Math.max(1,Number(url.searchParams.get('page'))||1),limit=Math.min(50,Math.max(1,Number(url.searchParams.get('limit'))||20));
    return {data:clone({items:rows.slice((page-1)*limit,page*limit),total:rows.length,page,limit})};
  }
  if(url.pathname.startsWith('/jobs/'))return {data:clone(lookup('Job',url.pathname.split('/')[2]))};
  fail('This preview action is unavailable.');
}
async function post(path,body={}){
  let result;
  if(path==='/users'){
    if(db.User.some(u=>u.email.toLowerCase()===body.email.toLowerCase()))fail('This example email already has a workspace.');
    result=add('User',{name:body.name,email:body.email,role:body.role,active:true,verified:false});
    add('Profile',{user:result._id,skills:[]});notify(result._id,'Welcome to the preview.');
  }else if(path==='/jobs'){
    result=add('Job',{...body,skills:split(body.skills),active:true});
  }else if(path==='/referrals'){
    const job=lookup('Job',body.job);
    if(!job)fail('Job not found.');
    if(db.Referral.some(r=>r.job===body.job&&r.seeker===body.seeker))fail('A request already exists for this job.');
    const c=body.candidate;
    if(!c||!['fullName','email','location','education','resumeName','resumeData'].every(k=>typeof c[k]==='string'&&c[k].trim())||!Array.isArray(c.skills)||!c.skills.length)fail('Complete the seeker details and attach a resume.');
    const {title,company,location,type,level,skills,description}=job;
    result=add('Referral',{...body,posting:{title,company,location,type,level,skills,description},status:'Pending'});
    for(const admin of db.User.filter(u=>u.role==='admin'))notify(admin._id,'New referral request for '+job.title+'.');
    notify(body.seeker,'Referral request submitted for '+job.title+'.');
  }else if(path==='/offers'){
    const job=lookup('Job',body.job),profile=db.Profile.find(p=>p.user===body.employee);
    if(!job||!profile?.company||profile.company.trim().toLowerCase()!==job.company.trim().toLowerCase())fail('Your profile company must match the job company.');
    if(db.Offer.some(o=>o.job===body.job&&o.employee===body.employee))fail('You have already offered a referral for this job.');
    result=add('Offer',body);
    for(const admin of db.User.filter(u=>u.role==='admin'))notify(admin._id,'An employee offered a referral for '+job.title+'.');
    notify(body.employee,'Your referral offer was sent to the admin.');
  }else if(/^\/referrals\/[^/]+\/match$/.test(path)){
    const referral=lookup('Referral',path.split('/')[2]),offer=lookup('Offer',body.offer);
    if(!referral||!offer||referral.job!==offer.job||referral.offer)fail('Choose an available offer for the same job.');
    Object.assign(referral,{employee:offer.employee,offer:offer._id,status:'Accepted'});
    result=referral;
    notify(referral.seeker,'Your referral request has been matched by the admin.');
    notify(offer.employee,'The admin matched your referral offer.');
  }else if(path==='/saved-jobs'){
    const index=db.SavedJob.findIndex(s=>s.user===body.user&&s.job===body.job);
    if(index>=0){db.SavedJob.splice(index,1);result={saved:false};}
    else{add('SavedJob',body);result={saved:true};}
  }else if(path==='/reports')result=add('Report',{...body,status:'Open'});
  else if(path==='/contact')result={recorded:false,preview:true};
  else fail('This preview action is unavailable.');
  return {data:clone(result)};
}
async function patch(path,body={}){
  const [,collection,id]=path.split('/');
  const names={users:'User',jobs:'Job',referrals:'Referral',notifications:'Notification',reports:'Report'};
  const row=lookup(names[collection],id);
  if(!row)fail('Record not found.');
  if(collection==='notifications')row.read=true;
  else if(collection==='reports')row.status='Reviewed';
  else Object.assign(row,body);
  if(collection==='referrals'){
    const job=lookup('Job',row.job);
    notify(row.seeker,'Your request for '+(job?.title||'a job')+' is now '+row.status+'.');
  }
  return {data:clone(row)};
}
async function put(path,body={}){
  const user=path.split('/')[2];
  let profile=db.Profile.find(p=>p.user===user);
  if(!profile)profile=add('Profile',{user});
  for(const key of ['headline','location','company','designation','experience','education','projects','bio','resumeData','resumeName']){
    if(typeof body[key]==='string')profile[key]=body[key];
  }
  if(body.skills!==undefined)profile.skills=split(body.skills);
  return {data:clone(profile)};
}
return {get,post,patch,put};
}

