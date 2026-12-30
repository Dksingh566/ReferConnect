import React,{useEffect,useState} from 'react';
import {Link,useNavigate,useParams,useSearchParams,useLocation} from 'react-router-dom';
import {ArrowLeft,ArrowRight,ArrowUpRight,BriefcaseBusiness,CheckCircle2,Clock,MapPin,Search,Send,Flag,Users,Handshake} from 'lucide-react';
import {api,useWorkspace,isShowcase} from './context';
import {CompanyMark,Empty,JobCard,PageTitle,SearchBar} from './components';

export function Jobs(){
  const [params,setParams]=useSearchParams();
  const [result,setResult]=useState({items:[],total:0}),[busy,setBusy]=useState(true),[error,setError]=useState('');
  const [filters,setFilters]=useState(()=>Object.fromEntries(params));
  const query=params.toString(),page=Number(params.get('page')||1);
  useEffect(()=>{let live=true;setBusy(true);setFilters(Object.fromEntries(params));
    api.get('/jobs?'+query).then(r=>{if(live){setResult(r.data);setError('');}}).catch(()=>{if(live)setError('Unable to load jobs. Please try again.');}).finally(()=>{if(live)setBusy(false);});
    return()=>{live=false;};
  },[query]);
  function apply(e){e.preventDefault();const next=new URLSearchParams();Object.entries(filters).forEach(([k,v])=>{if(v&&k!=='page')next.set(k,v);});setParams(next);}
  function changePage(n){const next=new URLSearchParams(params);next.set('page',n);setParams(next);}
  const fields=[['q','Job title or keyword'],['company','Company'],['location','Location'],['skill','Skill'],['level','Experience level'],['type','Employment type']];
  return <main className="container page"><PageTitle eyebrow="OPPORTUNITIES" title="Find your next role" description="Search openings and connect with the employees behind them."/>
    <form className="filter-panel" onSubmit={apply}>{fields.map(([key,label])=><label className="field" key={key}><span>{label}</span><input value={filters[key]||''} onChange={e=>setFilters({...filters,[key]:e.target.value})} placeholder={label}/></label>)}<button className="primary"><Search size={17}/> Search</button><button type="button" className="subtle" onClick={()=>{setFilters({});setParams({});}}>Clear</button></form>
    <div className="results-heading"><h2>Job openings</h2><span>{result.total} results · Latest first</span></div>
    {busy?<div className="job-grid">{[1,2,3].map(n=><div className="skeleton" key={n}/>)}</div>:error?<Empty title="Jobs unavailable">{error}</Empty>:result.items.length?<div className="job-grid">{result.items.map(job=><JobCard key={job._id} job={job}/>)}</div>:<Empty title="No matching jobs">Try a broader search or clear the filters.</Empty>}
    {result.total>result.limit&&<div className="pagination"><button disabled={page<=1} onClick={()=>changePage(page-1)}>Previous</button><span>Page {page}</span><button disabled={page*result.limit>=result.total} onClick={()=>changePage(page+1)}>Next</button></div>}
  </main>;
}
export function JobDetails(){
  const {id}=useParams(),{data,user,mutate}=useWorkspace(),navigate=useNavigate();
  const [report,setReport]=useState(false),[reason,setReason]=useState('');
  const job=data.Job.find(j=>j._id===id),employee=data.User.find(u=>u._id===job?.owner);
  if(!job)return <main className="container page"><Empty title="Job not found">This opening may have been removed.</Empty></main>;
  const existing=data.Referral.find(r=>r.job===id&&r.seeker===user?._id);
  const profile=data.Profile.find(p=>p.user===user?._id);
  const offered=data.Offer.some(o=>o.job===id&&o.employee===user?._id);
  const sameCompany=profile?.company?.trim().toLowerCase()===job.company.trim().toLowerCase();
  function request(){if(!user){navigate('/login',{state:{returnTo:'/request/'+id,requiredRole:'seeker'}});return;}navigate('/request/'+id);}
  async function sendReport(e){e.preventDefault();if(!user){navigate('/login',{state:{returnTo:'/jobs/'+id}});return;}try{await mutate('post','/reports',{user:user._id,job:id,reason},'Report submitted');setReport(false);setReason('');}catch{}}
  return <main className="container page narrow"><Link className="back-link" to="/jobs"><ArrowLeft size={16}/> All jobs</Link>
    <div className="detail-panel"><div className="detail-head"><CompanyMark name={job.company} large/><div><div className="eyebrow">{job.company}</div><h1>{job.title}</h1></div></div>
      <div className="detail-meta"><span><MapPin size={17}/> {job.location}</span><span><BriefcaseBusiness size={17}/> {job.type}</span><span><Clock size={17}/> {job.level}</span></div>
      <h2>About the role</h2><p>{job.description}</p><h2>Skills</h2><div className="tags">{job.skills?.map(s=><span key={s}>{s}</span>)}</div>
      <div className="referrer-line"><div className="avatar"><Handshake size={21}/></div><div><b>Admin-coordinated referral</b><small>{user?.role==='admin'?'Job posted by '+(employee?.name||'Employee'):'Requests and offers are matched by an admin'}</small></div></div>
      {user?.role==='admin'?<Link className="primary" to="/login" state={{returnTo:'/request/'+id,requiredRole:'seeker'}}>Switch to seeker workspace <ArrowRight size={17}/></Link>:
        user?.role==='employee'?(offered?<Link className="primary" to="/requests">View your offer</Link>:sameCompany?<Link className="primary" to={'/offer/'+id}>Offer a referral <ArrowRight size={17}/></Link>:<p className="muted">Add {job.company} as your profile company to offer a referral for this role.</p>):
        existing?<Link className="primary" to="/applications">Track your request <ArrowRight size={17}/></Link>:<button className="primary" onClick={request}>Apply for referral <ArrowRight size={17}/></button>}
      <button className="subtle report-button" onClick={()=>setReport(!report)}><Flag size={16}/> Report this job</button>
    {report&&<form className="stack-form" onSubmit={sendReport}><label className="field"><span>Reason for report</span><textarea required value={reason} onChange={e=>setReason(e.target.value)}/></label><button className="primary">Submit report</button></form>}
    </div>
  </main>;
}
export function RequestPage(){
  const {id}=useParams(),{data,user,mutate}=useWorkspace(),navigate=useNavigate(),[message,setMessage]=useState('');
  const job=data.Job.find(j=>j._id===id);
  async function submit(e){e.preventDefault();if(!user){navigate('/login',{state:{returnTo:'/request/'+id,requiredRole:'seeker'}});return;}try{await mutate('post','/referrals',{job:id,seeker:user._id,message},'Referral request sent to admin');navigate('/applications');}catch{}}
  if(!job)return <main className="container page"><Empty title="Job not found"/></main>;
  return <main className="container page narrow"><PageTitle eyebrow="REFERRAL REQUEST" title="Introduce yourself" description={'Request a referral for '+job.title+' at '+job.company+'.'}/>
    {!user||user.role!=='seeker'?<><Empty title="Seeker workspace required">Choose a job seeker workspace to request a referral.</Empty><Link className="primary" to="/login" state={{returnTo:'/request/'+id,requiredRole:'seeker'}}>Choose seeker workspace</Link></>:
    <form className="detail-panel stack-form" onSubmit={submit}><p>Your request goes to the admin for matching. No direct message is sent to an employee.</p><label className="field"><span>Note for the admin</span><textarea rows="6" required value={message} onChange={e=>setMessage(e.target.value)} placeholder="Introduce yourself and explain why this role interests you."/></label><button className="primary"><Send size={17}/> Send request</button></form>}
  </main>;
}
export function OfferPage(){
  const {id}=useParams(),{data,user,mutate}=useWorkspace(),navigate=useNavigate(),[message,setMessage]=useState('');
  const job=data.Job.find(j=>j._id===id);
  async function submit(e){e.preventDefault();if(!user)return;try{await mutate('post','/offers',{job:id,employee:user._id,message},'Referral offer sent to admin');navigate('/requests');}catch{}}
  if(!job)return <main className="container page"><Empty title="Job not found"/></main>;
  if(user?.role!=='employee')return <main className="container page narrow"><Empty title="Employee workspace required">Choose an employee workspace to offer a referral.</Empty><Link className="primary" to="/login" state={{returnTo:'/offer/'+id,requiredRole:'employee'}}>Choose workspace</Link></main>;
  return <main className="container page narrow"><PageTitle eyebrow="REFERRAL OFFER" title="Offer a referral" description={'Offer to refer candidates for '+job.title+' at '+job.company+'.'}/><form className="detail-panel stack-form" onSubmit={submit}><p>The admin will match your offer with a seeker request.</p><label className="field"><span>Note for the admin (optional)</span><textarea rows="4" value={message} onChange={e=>setMessage(e.target.value)}/></label><button className="primary"><Send size={17}/> Submit offer</button></form></main>;
}
export function Account({register=false}){
  const {data,selectActor,mutate}=useWorkspace(),navigate=useNavigate(),location=useLocation();
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[role,setRole]=useState(()=>new URLSearchParams(location.search).get('role')==='employee'?'employee':'seeker'),[selected,setSelected]=useState('');
  function enter(id){selectActor(id);navigate(location.state?.returnTo||'/dashboard');}
  async function create(e){e.preventDefault();try{const user=await mutate('post','/users',{name,email,role},'Workspace created');enter(user._id);}catch{}}
  return <main className="container page account-page"><div className="account-panel"><div className="eyebrow">REFERCONNECT WORKSPACE</div><h1>{register?'Create a workspace':'Choose a workspace'}</h1>
    <p className="muted">{isShowcase?"This showcase uses temporary sample workspaces. Use fictional details only.":"Local development mode uses sample workspaces without passwords. Do not enter real personal information."}</p>
    {register?<form className="stack-form" onSubmit={create}>
      <label className="field"><span>Display name</span><input required value={name} onChange={e=>setName(e.target.value)}/></label>
      <label className="field"><span>Example email</span><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.test"/></label>
      <label className="field"><span>Workspace type</span><select value={role} onChange={e=>setRole(e.target.value)}><option value="seeker">Job seeker</option><option value="employee">Employee / referrer</option></select></label>
      <button className="primary">Create workspace <ArrowRight size={17}/></button>
    </form>:<div className="stack-form"><label className="field"><span>Sample workspace</span><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select a workspace</option>{data.User.filter(u=>u.active!==false&&(!location.state?.requiredRole||u.role===location.state.requiredRole)).map((u,i)=><option value={u._id} key={u._id}>{u.role==='employee'?'Employee workspace · '+(data.Profile.find(p=>p.user===u._id)?.company||'Company')+' · '+(i+1):u.name+' · '+u.role}</option>)}</select></label><button className="primary" disabled={!selected} onClick={()=>enter(selected)}>Open workspace <ArrowRight size={17}/></button></div>}
    <p>{register?'Already have a workspace?':'Need a workspace?'} <Link className="inline-link" to={register?'/login':'/register'}>{register?'Choose one':'Create one'}</Link></p>
  </div></main>;
}
export function Info({contact=false}){
  const {toast}=useWorkspace();
  return <main className="container page narrow"><PageTitle eyebrow={contact?'GET IN TOUCH':'OUR PURPOSE'} title={contact?'Contact us':'About ReferConnect'} description={contact?'Share feedback about the platform.':'Helping early-career talent find a more direct path to opportunity.'}/>
    <div className="detail-panel">{contact?<form className="stack-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;try{await api.post('/contact',Object.fromEntries(new FormData(form)));form.reset();toast(isShowcase?'Preview only. No message was sent.':'Your message has been recorded.');}catch{toast('Unable to record your message.');}}}>
      <label className="field"><span>Display name</span><input name="name" required/></label><label className="field"><span>Message</span><textarea name="message" rows="5" required/></label><button className="primary">Send message <Send size={16}/></button>
    </form>:<><h2>Built for early careers</h2><p>ReferConnect brings job seekers and working professionals together. Explore openings, introduce yourself to a referrer, and follow your request as it progresses.</p><Link className="primary" to="/jobs">Explore jobs <ArrowRight size={16}/></Link></>}</div>
  </main>;
}




