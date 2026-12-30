import React,{useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {Activity,ArrowRight,BarChart3,Bell,Bookmark,BriefcaseBusiness,CheckCircle2,ClipboardList,FileText,LayoutDashboard,MessageSquare,Plus,Settings,ShieldCheck,UserRound,Users,Upload} from 'lucide-react';
import {useWorkspace} from './context';
import {CompanyMark,Empty,JobCard,PageTitle} from './components';
const statuses=['Pending','Under Review','Accepted','Rejected','Referred','Completed'];
function Metric({icon:Icon,label,value}){
  return <div className="metric"><span className="metric-icon"><Icon size={20}/></span><strong>{value}</strong><span>{label}</span></div>;
}
function completion(profile){
  if(!profile)return 0;
  return Math.round(['headline','location','skills','education','projects','bio','resumeName'].filter(k=>Array.isArray(profile[k])?profile[k].length:profile[k]).length/7*100);
}
export function Workspace(){
  const {data,user}=useWorkspace(),location=useLocation(),navigate=useNavigate();
  if(!user)return <main className="container page narrow"><Empty title="Choose a workspace">Open a development workspace to continue.</Empty><Link className="primary" to="/login" state={{returnTo:location.pathname}}>Choose workspace <ArrowRight size={16}/></Link></main>;
  const role=user.role;
  const links=[
    ['/dashboard',LayoutDashboard,'Overview'],
    ...(role==='seeker'?[['/applications',ClipboardList,'My applications'],['/saved',Bookmark,'Saved jobs']]:[]),
    ...(role==='employee'?[['/requests',ClipboardList,'Referral requests'],['/my-jobs',BriefcaseBusiness,'Posted jobs'],['/post-job',Plus,'Post a job']]:[]),
    ...(role==='admin'?[['/manage',Users,'Manage users'],['/moderation',ShieldCheck,'Moderation']]:[]),
    ['/profile',UserRound,'My profile'],['/notifications',Bell,'Notifications'],['/messages',MessageSquare,'Messages']
  ];
  const section=location.pathname.slice(1);
  return <div className="workspace container">
    <aside className="sidebar"><div className="sidebar-person"><span className="avatar">{user.name.slice(0,2).toUpperCase()}</span><div><b>{user.name}</b><small>{role==='seeker'?'Job seeker':role==='employee'?'Employee':'Administrator'}</small></div></div>
      <div className="sidebar-label">WORKSPACE</div><div className="side-links">{links.map(([path,Icon,label])=><Link className={location.pathname===path?'selected':''} key={path} to={path}><Icon size={18}/>{label}{path==='/notifications'&&<span className="side-count">{data.Notification.filter(n=>n.user===user._id&&!n.read).length||''}</span>}</Link>)}</div>
    </aside>
    <main className="workspace-main">
      {section==='dashboard'?<Overview/>:section==='profile'?<Profile/>:section==='applications'||section==='requests'?<Referrals/>:section==='saved'?<Saved/>:section==='notifications'?<Notifications/>:section==='post-job'?<PostJob/>:section==='my-jobs'?<PostedJobs/>:section==='manage'?<Manage/>:section==='moderation'?<Moderation/>:section==='messages'?<Messages/>:<Empty title="Page unavailable"/>}
    </main>
  </div>;
}
function Overview(){
  const {data,user}=useWorkspace();
  const own=data.Referral.filter(r=>user.role==='employee'?r.employee===user._id:r.seeker===user._id);
  const profile=data.Profile.find(p=>p.user===user._id);
  let metrics;
  if(user.role==='admin')metrics=[[Users,'Registered users',data.User.length],[UserRound,'Job seekers',data.User.filter(u=>u.role==='seeker').length],[ShieldCheck,'Employees',data.User.filter(u=>u.role==='employee').length],[BriefcaseBusiness,'Job postings',data.Job.length],[ClipboardList,'Referral requests',data.Referral.length]];
  else if(user.role==='employee')metrics=[[ClipboardList,'Requests received',own.length],[Activity,'Pending',own.filter(r=>r.status==='Pending').length],[CheckCircle2,'Accepted',own.filter(r=>['Accepted','Referred','Completed'].includes(r.status)).length],[BriefcaseBusiness,'Posted jobs',data.Job.filter(j=>j.owner===user._id).length]];
  else metrics=[[ClipboardList,'Total requests',own.length],[Activity,'Pending',own.filter(r=>r.status==='Pending'||r.status==='Under Review').length],[CheckCircle2,'Accepted',own.filter(r=>['Accepted','Referred','Completed'].includes(r.status)).length],[FileText,'Rejected',own.filter(r=>r.status==='Rejected').length]];
  return <><PageTitle eyebrow="YOUR WORKSPACE" title={'Welcome, '+user.name.split(' ')[0]} description="Here’s what’s happening in your workspace."/>
    <div className="metrics">{metrics.map(([icon,label,value])=><Metric key={label} {...{icon,label,value}}/>)}</div>
    {user.role==='seeker'&&<div className="panel completion"><div><h3>Profile completion</h3><p>Complete your profile to help referrers learn about you.</p></div><strong>{completion(profile)}%</strong><div className="progress"><i style={{width:completion(profile)+'%'}}/></div><Link className="inline-link" to="/profile">Edit profile <ArrowRight size={15}/></Link></div>}
    {user.role==='admin'?<div className="panel"><h3>Referral activity</h3><div className="chart">{statuses.map(status=>{const n=data.Referral.filter(r=>r.status===status).length;return <div key={status}><span>{status}</span><i style={{width:Math.max(n?5:0,n/Math.max(1,data.Referral.length)*100)+'%'}}/><b>{n}</b></div>;})}</div></div>:
    <div className="panel"><div className="panel-heading"><h3>Recent activity</h3><Link className="inline-link" to={user.role==='employee'?'/requests':'/applications'}>View all <ArrowRight size={15}/></Link></div><ReferralList rows={own.slice(-5).reverse()}/></div>}
    {user.role==='admin'&&<div className="panel"><h3>Referral records</h3><ReferralList rows={[...data.Referral].reverse()} admin/></div>}
    {user.role==='seeker'&&<><div className="panel-heading space-top"><h2>Recommended jobs</h2><Link className="inline-link" to="/jobs">All jobs <ArrowRight size={15}/></Link></div><div className="job-grid">{data.Job.filter(j=>j.active!==false).slice(0,3).map(j=><JobCard key={j._id} job={j}/>)}</div></>}
  </>;
}
function ReferralList({rows,review=false,admin=false}){
  const {data,mutate}=useWorkspace();
  if(!rows.length)return <Empty title="No referral requests yet">Requests will appear here when they are submitted.</Empty>;
  return <div className="referral-list">{rows.map(r=>{
    const job=data.Job.find(j=>j._id===r.job),seeker=data.User.find(u=>u._id===r.seeker),profile=data.Profile.find(p=>p.user===r.seeker);
    return <article className="referral-item" key={r._id}><div className="panel-heading"><div><Link className="job-title" to={'/jobs/'+r.job}>{job?.title||'Job'}</Link><p>{job?.company} · {seeker?.name}</p></div><span className={'status status-'+r.status.toLowerCase().replace(' ','-')}>{r.status}</span></div>
      {admin&&<p><b>Employee</b> · {data.User.find(u=>u._id===r.employee)?.name||'Unknown'}</p>}
      {review&&<><p>{r.message}</p><p><b>Skills</b> · {profile?.skills?.join(', ')||'Not provided'}</p><p><b>Education</b> · {profile?.education||'Not provided'}</p>
        {profile?.resumeData&&<a className="inline-link" href={profile.resumeData} download={profile.resumeName||'resume.pdf'}>Download resume</a>}
        <div className="inline-actions">{statuses.filter(s=>s!==r.status).map(s=><button className="subtle" key={s} onClick={()=>mutate('patch','/referrals/'+r._id,{status:s},'Status updated').catch(()=>{})}>{s}</button>)}</div>
      </>}
    </article>;
  })}</div>;
}
function Referrals(){
  const {data,user}=useWorkspace(),review=user.role==='employee';
  const rows=data.Referral.filter(r=>review?r.employee===user._id:r.seeker===user._id).reverse();
  return <><PageTitle eyebrow="REFERRAL WORKFLOW" title={review?'Referral requests':'My applications'} description={review?'Review candidates and update referral progress.':'Track the status of your referral requests.'}/><div className="panel"><ReferralList rows={rows} review={review}/></div></>;
}
function Saved(){
  const {data,user}=useWorkspace(),ids=data.SavedJob.filter(s=>s.user===user._id).map(s=>s.job);
  const jobs=data.Job.filter(j=>ids.includes(j._id));
  return <><PageTitle eyebrow="YOUR COLLECTION" title="Saved jobs" description="Keep promising opportunities close."/>{jobs.length?<div className="job-grid">{jobs.map(j=><JobCard key={j._id} job={j}/>)}</div>:<Empty title="No saved jobs">Bookmark a job to find it here later.</Empty>}<Link className="inline-link" to="/jobs">Explore jobs <ArrowRight size={15}/></Link></>;
}
function Notifications(){
  const {data,user,mutate}=useWorkspace(),rows=data.Notification.filter(n=>n.user===user._id).reverse();
  return <><PageTitle eyebrow="UPDATES" title="Notifications" description="Your latest referral and message updates."/><div className="panel">{rows.length?rows.map(n=><div className="notification" key={n._id}><Bell size={19}/><span>{n.text}<small>{new Date(n.createdAt).toLocaleString()}</small></span>{!n.read&&<button className="subtle" onClick={()=>mutate('patch','/notifications/'+n._id,{},'Marked as read').catch(()=>{})}>Mark read</button>}</div>):<Empty title="All caught up">New notifications will appear here.</Empty>}</div></>;
}
function Profile(){
  const {data,user}=useWorkspace(),profile=data.Profile.find(p=>p.user===user._id);
  return <ProfileForm key={user._id} profile={profile}/>;
}
function ProfileForm({profile}){
  const {user,mutate,toast}=useWorkspace();
  const [form,setForm]=useState({...profile,skills:profile?.skills?.join(', ')||''});
  const fields=user.role==='employee'?[['headline','Headline'],['location','Location'],['company','Company'],['designation','Designation'],['experience','Experience'],['skills','Skills']]:[['headline','Headline'],['location','Location'],['skills','Skills'],['education','Education'],['projects','Projects'],['experience','Experience']];
  async function save(e){e.preventDefault();try{await mutate('put','/profiles/'+user._id,form,'Profile updated');}catch{}}
  function upload(e){const file=e.target.files?.[0];if(!file)return;if(file.type!=='application/pdf'||file.size>5*1024*1024){toast('Choose a PDF up to 5 MB.');return;}const reader=new FileReader();reader.onload=()=>setForm(f=>({...f,resumeData:reader.result,resumeName:file.name}));reader.readAsDataURL(file);}
  return <><PageTitle eyebrow="PERSONAL DETAILS" title="My profile" description="Update the details shown to your referral network."/><form className="panel stack-form" onSubmit={save}>
    <div className="panel-heading"><h3>Profile details</h3><span className="status">{completion(form)}% complete</span></div>
    <div className="form-grid">{fields.map(([key,label])=><label className="field" key={key}><span>{label}</span><input value={form[key]||''} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={key==='skills'?'Comma-separated skills':label}/></label>)}</div>
    <label className="field"><span>About you</span><textarea rows="4" value={form.bio||''} onChange={e=>setForm({...form,bio:e.target.value})}/></label>
    {user.role==='seeker'&&<label className="field"><span>Resume PDF {form.resumeName?'· '+form.resumeName:''}</span><input type="file" accept="application/pdf,.pdf" onChange={upload}/><small>Choose a PDF up to 5 MB, then save your profile.</small></label>}
    <button className="primary">Save profile</button></form></>;
}
function PostJob(){
  const {user,mutate,data}=useWorkspace(),navigate=useNavigate(),profile=data.Profile.find(p=>p.user===user._id);
  const [form,setForm]=useState({title:'',company:profile?.company||'',location:'',skills:'',level:'Entry level',type:'Full-time',description:''});
  async function submit(e){e.preventDefault();try{await mutate('post','/jobs',{...form,owner:user._id},'Job posted');navigate('/my-jobs');}catch{}}
  return <><PageTitle eyebrow="EMPLOYEE TOOLS" title="Post a job" description="Share an opportunity with the network."/><form className="panel stack-form" onSubmit={submit}>
    <div className="form-grid">{[['title','Job title'],['company','Company'],['location','Location'],['skills','Skills']].map(([k,l])=><label className="field" key={k}><span>{l}</span><input required value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}
    {[['level',['Entry level','Fresher','Mid level']],['type',['Full-time','Internship','Part-time','Contract']]].map(([k,options])=><label className="field" key={k}><span>{k==='level'?'Experience level':'Employment type'}</span><select value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}>{options.map(o=><option key={o}>{o}</option>)}</select></label>)}</div>
    <label className="field"><span>Description</span><textarea required rows="5" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button className="primary">Publish job <ArrowRight size={16}/></button></form></>;
}
function PostedJobs(){
  const {data,user}=useWorkspace(),jobs=data.Job.filter(j=>j.owner===user._id&&j.active!==false);
  return <><PageTitle eyebrow="EMPLOYEE TOOLS" title="Posted jobs"><Link className="primary" to="/post-job"><Plus size={16}/> Post a job</Link></PageTitle>{jobs.length?<div className="job-grid">{jobs.map(j=><JobCard key={j._id} job={j}/>)}</div>:<Empty title="No posted jobs">Publish your first opening to get started.</Empty>}</>;
}
function Manage(){
  const {data,mutate}=useWorkspace();
  return <><PageTitle eyebrow="ADMINISTRATION" title="Manage users" description="Review workspaces and employee verification."/><div className="panel">{data.User.map(u=><div className="notification" key={u._id}><UserRound size={19}/><span><b>{u.name}</b><small>{u.role} · {u.email}</small></span><div className="inline-actions">{u.role==='employee'&&<button className="subtle" onClick={()=>mutate('patch','/users/'+u._id,{verified:!u.verified},'Verification updated').catch(()=>{})}>{u.verified?'Unverify':'Verify'}</button>}<button className="subtle" onClick={()=>mutate('patch','/users/'+u._id,{active:u.active===false},'Account updated').catch(()=>{})}>{u.active===false?'Activate':'Deactivate'}</button></div></div>)}</div></>;
}
function Moderation(){
  const {data,mutate}=useWorkspace();
  return <><PageTitle eyebrow="ADMINISTRATION" title="Moderation" description="Review reports and manage job listings."/><div className="panel"><h3>Reports</h3>{data.Report.length?data.Report.map(r=><div className="notification" key={r._id}><span>{r.reason}<small>{r.status}</small></span>{r.status==='Open'&&<button className="subtle" onClick={()=>mutate('patch','/reports/'+r._id,{},'Report reviewed').catch(()=>{})}>Mark reviewed</button>}</div>):<Empty title="No reports">Reported jobs will appear here.</Empty>}</div>
  <div className="panel space-top"><h3>Job listings</h3>{data.Job.map(j=><div className="notification" key={j._id}><CompanyMark name={j.company}/><span>{j.title}<small>{j.active===false?'Hidden':'Active'}</small></span><button className="subtle" onClick={()=>mutate('patch','/jobs/'+j._id,{active:j.active===false},'Listing updated').catch(()=>{})}>{j.active===false?'Restore':'Hide'}</button></div>)}</div></>;
}
function Messages(){
  const {data,user,mutate}=useWorkspace(),[recipient,setRecipient]=useState(''),[text,setText]=useState('');
  const rows=data.Message.filter(m=>m.sender===user._id||m.recipient===user._id);
  async function send(e){e.preventDefault();try{await mutate('post','/messages',{sender:user._id,recipient,text},'Message sent');setText('');}catch{}}
  return <><PageTitle eyebrow="CONVERSATIONS" title="Messages" description="Communicate with your referral network."/><div className="panel">{rows.length?rows.map(m=><div className="notification" key={m._id}><MessageSquare size={18}/><span><b>{data.User.find(u=>u._id===m.sender)?.name}</b><small>{m.text}</small></span></div>):<Empty title="No messages yet"/>}</div>
  <form className="panel stack-form space-top" onSubmit={send}><label className="field"><span>Recipient</span><select required value={recipient} onChange={e=>setRecipient(e.target.value)}><option value="">Choose a person</option>{data.User.filter(u=>u._id!==user._id).map(u=><option key={u._id} value={u._id}>{u.name}</option>)}</select></label><label className="field"><span>Message</span><textarea required value={text} onChange={e=>setText(e.target.value)}/></label><button className="primary">Send message</button></form></>;
}

