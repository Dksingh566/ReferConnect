import express from 'express';
import cors from 'cors';

const statuses=['Pending','Under Review','Accepted','Rejected','Referred','Completed'];
const same=(a,b)=>String(a)===String(b);
const clean=(value)=>typeof value==='string' ? value.trim() : '';
const list=(value)=>Array.isArray(value) ? value.map(clean).filter(Boolean) : clean(value).split(',').map(clean).filter(Boolean);
export function createApp(store, broadcast=()=>{}) {
  const app=express();
  app.use(cors());
  app.use(express.json({limit:'12mb'}));
  const find=async(name,id)=>(await store.all(name)).find(row=>same(row._id,id));
  const notify=async(user,text)=>{
    await store.create('Notification',{user,text,read:false});
    broadcast('notification',{user});
  };
  const notifyAdmins=async(text)=>{
    for(const admin of (await store.all('User')).filter(u=>u.role==='admin'&&u.active!==false)) await notify(admin._id,text);
  };
  const changed=()=>broadcast('data-changed',{});
  const fail=(res,message,status=400)=>res.status(status).json({message});
  app.get('/api/health',(_req,res)=>res.json({status:'ok'}));
  app.get('/api/workspace',async(_req,res)=>{
    const names=['User','Profile','Job','Referral','Offer','Notification','SavedJob','Report'];
    const values=await Promise.all(names.map(name=>store.all(name)));
    res.json(Object.fromEntries(names.map((name,i)=>[name,values[i]])));
  });
  app.post('/api/users',async(req,res)=>{
    const {name,email,role}=req.body;
    if(!clean(name)||!clean(email)||!['seeker','employee'].includes(role)) return fail(res,'Name, email and a valid role are required.');
    if((await store.all('User')).some(u=>u.email.toLowerCase()===clean(email).toLowerCase())) return fail(res,'This email already has a workspace.');
    const user=await store.create('User',{name:clean(name),email:clean(email),role,active:true,verified:false});
    await store.create('Profile',{user:user._id,skills:[]});
    await notify(user._id,'Welcome to ReferConnect.');
    changed(); res.status(201).json(user);
  });
  app.patch('/api/users/:id',async(req,res)=>{
    const data={};
    if(typeof req.body.verified==='boolean') data.verified=req.body.verified;
    if(typeof req.body.active==='boolean') data.active=req.body.active;
    const user=await store.update('User',req.params.id,data);
    if(!user) return fail(res,'User not found.',404);
    changed();res.json(user);
  });
  app.put('/api/profiles/:user',async(req,res)=>{
    const user=await find('User',req.params.user);
    if(!user) return fail(res,'User not found.',404);
    const data={};
    for(const key of ['headline','location','company','designation','experience','education','projects','bio','resumeData','resumeName']) {
      if(typeof req.body[key]==='string') data[key]=clean(req.body[key]);
    }
    if(req.body.skills!==undefined) data.skills=list(req.body.skills);
    const profile=(await store.all('Profile')).find(p=>same(p.user,user._id));
    const result=profile ? await store.update('Profile',profile._id,data) : await store.create('Profile',{user:user._id,...data});
    changed();res.json(result);
  });
  app.get('/api/jobs',async(req,res)=>{
    let jobs=(await store.all('Job')).filter(j=>j.active!==false);
    const q=clean(req.query.q).toLowerCase();
    if(q) jobs=jobs.filter(j=>[j.title,j.company,j.location,...(j.skills||[])].join(' ').toLowerCase().includes(q));
    for(const field of ['company','location','level','type','skill']) {
      const value=clean(req.query[field]).toLowerCase();
      if(value) jobs=jobs.filter(j=>(field==='skill' ? (j.skills||[]).join(' ') : j[field]||'').toLowerCase().includes(value));
    }
    jobs.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
    const page=Math.max(1,Number(req.query.page)||1), limit=Math.min(50,Math.max(1,Number(req.query.limit)||20));
    res.json({items:jobs.slice((page-1)*limit,page*limit),total:jobs.length,page,limit});
  });
  app.get('/api/jobs/:id',async(req,res)=>{
    const job=await find('Job',req.params.id);
    return job ? res.json(job) : fail(res,'Job not found.',404);
  });
  app.post('/api/jobs',async(req,res)=>{
    const {title,company,location,level,type,description,owner}=req.body;
    if(![title,company,location,level,type,description].every(v=>clean(v))) return fail(res,'Complete all job fields.');
    const employee=await find('User',owner);
    if(!employee||employee.role!=='employee') return fail(res,'Choose an employee workspace.');
    const job=await store.create('Job',{title:clean(title),company:clean(company),location:clean(location),level:clean(level),type:clean(type),description:clean(description),skills:list(req.body.skills),owner,active:true});
    changed();res.status(201).json(job);
  });
  app.patch('/api/jobs/:id',async(req,res)=>{
    const job=await store.update('Job',req.params.id,{active:Boolean(req.body.active)});
    if(!job) return fail(res,'Job not found.',404);
    changed();res.json(job);
  });
  app.post('/api/referrals',async(req,res)=>{
    const {job:jobId,seeker,message,candidate}=req.body;
    const job=await find('Job',jobId), user=await find('User',seeker);
    if(!job||job.active===false||!user||user.role!=='seeker') return fail(res,'Choose an active job and a seeker workspace.');
    if((await store.all('Referral')).some(r=>same(r.job,jobId)&&same(r.seeker,seeker))) return fail(res,'A request already exists for this job.');
    if(!candidate||!['fullName','email','location','education','resumeName','resumeData'].every(k=>clean(candidate[k]))||!Array.isArray(candidate.skills)||!candidate.skills.length)
      return fail(res,'Complete the seeker details and attach a resume.');
    const {title,company,location,type,level,skills,description}=job;
    const referral=await store.create('Referral',{job:jobId,seeker,message:clean(message),candidate,
      posting:{title,company,location,type,level,skills,description},status:'Pending'});
    await notifyAdmins('New referral request for '+job.title+'.');
    await notify(seeker,'Referral request submitted for '+job.title+'.');
    changed();res.status(201).json(referral);
  });
  app.post('/api/offers',async(req,res)=>{
    const {job:jobId,employee,message}=req.body;
    const job=await find('Job',jobId), user=await find('User',employee);
    if(!job||job.active===false||!user||user.role!=='employee') return fail(res,'Choose an active job and an employee workspace.');
    const profile=(await store.all('Profile')).find(p=>same(p.user,employee));
    if(!clean(profile?.company)||clean(profile.company).toLowerCase()!==clean(job.company).toLowerCase()) return fail(res,'Your profile company must match the job company.');
    if((await store.all('Offer')).some(o=>same(o.job,jobId)&&same(o.employee,employee))) return fail(res,'You have already offered a referral for this job.');
    const offer=await store.create('Offer',{job:jobId,employee,message:clean(message)});
    await notifyAdmins('An employee offered a referral for '+job.title+'.');
    await notify(employee,'Your referral offer for '+job.title+' was sent to the admin.');
    changed();res.status(201).json(offer);
  });
  app.post('/api/referrals/:id/match',async(req,res)=>{
    const referral=await find('Referral',req.params.id), offer=await find('Offer',req.body.offer);
    if(!referral||!offer||!same(referral.job,offer.job)) return fail(res,'Choose an offer for the same job.');
    if(referral.offer) return fail(res,'This request is already matched.');
    const result=await store.update('Referral',referral._id,{employee:offer.employee,offer:offer._id,status:'Accepted'});
    const job=await find('Job',referral.job);
    await notify(referral.seeker,'Your request for '+(job?.title||'a job')+' has been matched by the admin.');
    await notify(offer.employee,'The admin matched your offer for '+(job?.title||'a job')+'.');
    changed();res.json(result);
  });
  app.patch('/api/referrals/:id',async(req,res)=>{
    const {status}=req.body;
    if(!statuses.includes(status)) return fail(res,'Choose a valid referral status.');
    const referral=await store.update('Referral',req.params.id,{status});
    if(!referral) return fail(res,'Request not found.',404);
    const job=await find('Job',referral.job);
    await notify(referral.seeker,'Your request for '+(job?.title||'a job')+' is now '+status+'.');
    changed();res.json(referral);
  });
  app.post('/api/saved-jobs',async(req,res)=>{
    const {user,job}=req.body;
    if(!await find('User',user)||!await find('Job',job)) return fail(res,'User or job not found.');
    const existing=(await store.all('SavedJob')).find(s=>same(s.user,user)&&same(s.job,job));
    if(existing){await store.remove('SavedJob',existing._id);changed();return res.json({saved:false});}
    await store.create('SavedJob',{user,job});changed();res.json({saved:true});
  });
  app.patch('/api/notifications/:id',async(req,res)=>{
    const row=await store.update('Notification',req.params.id,{read:true});
    if(!row) return fail(res,'Notification not found.',404);
    changed();res.json(row);
  });
  app.post('/api/reports',async(req,res)=>{
    const {user,job,reason}=req.body;
    if(!await find('User',user)||!await find('Job',job)||!clean(reason)) return fail(res,'Select a job and describe the issue.');
    const report=await store.create('Report',{user,job,reason:clean(reason),status:'Open'});
    changed();res.status(201).json(report);
  });
  app.patch('/api/reports/:id',async(req,res)=>{
    const report=await store.update('Report',req.params.id,{status:'Reviewed'});
    if(!report) return fail(res,'Report not found.',404);
    changed();res.json(report);
  });
  app.post('/api/contact',async(req,res)=>{
    const name=clean(req.body.name),message=clean(req.body.message);
    if(!name||!message) return fail(res,'Name and message are required.');
    await store.create('Contact',{name,message});res.status(201).json({recorded:true});
  });
  app.use((error,_req,res,_next)=>{
    console.error(error.message);
    res.status(500).json({message:'The request could not be completed.'});
  });
  return app;
}

