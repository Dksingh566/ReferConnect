import React,{useEffect,useState} from 'react';
import {Link,useNavigate,useParams,useSearchParams,useLocation} from 'react-router-dom';
import {ArrowLeft,ArrowRight,ArrowUpRight,BriefcaseBusiness,CheckCircle2,Clock,MapPin,Search,Send,Flag,Users,Handshake} from 'lucide-react';
import {api,useWorkspace,isShowcase} from './context';
import {CompanyMark,Empty,JobCard,PageTitle,SearchBar} from './components';

export function Jobs(){
  const {user}=useWorkspace(),location=useLocation();
  if(!user)return <main className="container page narrow"><PageTitle eyebrow="REFERRAL NETWORK" title="Browse referral opportunities" description="Log in to explore company listings and request a referral."/><Link className="primary" to="/login" state={{returnTo:location.pathname+location.search,requiredRole:'seeker'}}>Log in as a seeker <ArrowRight size={17}/></Link> <Link className="subtle" to="/register?role=seeker" state={{returnTo:location.pathname+location.search}}>Create account</Link></main>;
  return <JobsListing/>;
}
function JobsListing(){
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
  return <main className="container page"><PageTitle eyebrow="REFERRAL NETWORK" title="Referral opportunities" description="Browse company listings and request a referral."/>
    <form className="filter-panel" onSubmit={apply}>{fields.map(([key,label])=><label className="field" key={key}><span>{label}</span><input value={filters[key]||''} onChange={e=>setFilters({...filters,[key]:e.target.value})} placeholder={label}/></label>)}<button className="primary"><Search size={17}/> Search</button><button type="button" className="subtle" onClick={()=>{setFilters({});setParams({});}}>Clear</button></form>
    <div className="results-heading"><h2>Referral listings</h2><span>{result.total} results · Latest first</span></div>
    {busy?<div className="job-grid">{[1,2,3].map(n=><div className="skeleton" key={n}/>)}</div>:error?<Empty title="Jobs unavailable">{error}</Empty>:result.items.length?<div className="job-grid">{result.items.map(job=><JobCard key={job._id} job={job}/>)}</div>:<Empty title="No matching jobs">Try a broader search or clear the filters.</Empty>}
    {result.total>result.limit&&<div className="pagination"><button disabled={page<=1} onClick={()=>changePage(page-1)}>Previous</button><span>Page {page}</span><button disabled={page*result.limit>=result.total} onClick={()=>changePage(page+1)}>Next</button></div>}
  </main>;
}
export function JobDetails(){
  const {id}=useParams(),{data,user}=useWorkspace();
  const job=data.Job.find(j=>j._id===id);
  if(!user)return <main className="container page narrow"><Empty title="Log in to view this listing"/><Link className="primary" to="/login" state={{returnTo:'/jobs/'+id}}>Log in</Link></main>;
  if(!job)return <main className="container page"><Empty title="Listing not found"/></main>;
  const existing=data.Referral.some(r=>r.job===id&&r.seeker===user._id);
  return <main className="container page narrow"><Link className="back-link" to="/jobs"><ArrowLeft size={16}/> All referrals</Link>
    <div className="detail-panel"><div className="detail-head"><CompanyMark name={job.company} large/><div><div className="eyebrow">{job.company}</div><h1>{job.title}</h1></div></div>
      <div className="detail-meta"><span><MapPin size={17}/> {job.location}</span><span><BriefcaseBusiness size={17}/> {job.type}</span><span><Clock size={17}/> {job.level}</span></div>
      <h2>About the role</h2><p>{job.description}</p><h2>Skills</h2><div className="tags">{job.skills?.map(s=><span key={s}>{s}</span>)}</div>
      {user.role==='seeker'&&(existing?<Link className="primary" to="/applications">Track request</Link>:<Link className="primary" to={'/request/'+id}>Request referral <ArrowRight size={17}/></Link>)}
    </div></main>;
}
export function RequestPage(){
  const {id}=useParams(),{data,user}=useWorkspace();
  const job=data.Job.find(j=>j._id===id);
  if(!job)return <main className="container page"><Empty title="Job not found"/></main>;
  if(!user||user.role!=='seeker')return <main className="container page narrow"><Empty title="Log in required">Log in as a seeker to request a referral.</Empty><Link className="primary" to="/login" state={{returnTo:'/request/'+id,requiredRole:'seeker'}}>Log in</Link></main>;
  return <SeekerRequestForm key={user._id+id} job={job} user={user} profile={data.Profile.find(p=>p.user===user._id)}/>;
}
function SeekerRequestForm({job,user,profile}){
  const {mutate,toast}=useWorkspace(),navigate=useNavigate();
  const [form,setForm]=useState({fullName:user.name,email:user.email,location:profile?.location||'',education:profile?.education||'',skills:profile?.skills?.join(', ')||'',experience:profile?.experience||'',resumeName:profile?.resumeName||'',resumeData:profile?.resumeData||'',message:''});
  const [reading,setReading]=useState(false),[sending,setSending]=useState(false);
  const fields=[['fullName','Full name'],['email','Email address'],['location','Location'],['education','Education'],['skills','Skills'],['experience','Experience (optional)']];
  function upload(e){
    const file=e.target.files?.[0]; if(!file)return;
    setForm(f=>({...f,resumeName:'',resumeData:''}));
    if(file.type!=='application/pdf'||file.size>5*1024*1024){e.target.value='';toast('Choose a PDF up to 5 MB.');return;}
    setReading(true);
    const reader=new FileReader();
    reader.onload=()=>{setForm(f=>({...f,resumeName:file.name,resumeData:reader.result}));setReading(false);};
    reader.onerror=()=>{setReading(false);toast('Unable to read the resume.');};
    reader.readAsDataURL(file);
  }
  async function submit(e){
    e.preventDefault();
    if(!form.resumeData){toast('Attach your resume before submitting.');return;}
    setSending(true);
    const {message,...candidate}=form;
    candidate.skills=form.skills.split(',').map(s=>s.trim()).filter(Boolean);
    try{await mutate('post','/referrals',{job:job._id,seeker:user._id,candidate,message},'Referral request submitted');navigate('/applications');}catch{}finally{setSending(false);}
  }
  return <main className="container page narrow"><Link className="back-link" to={'/jobs/'+job._id}><ArrowLeft size={16}/> Back to listing</Link>
    <PageTitle eyebrow="REFERRAL REQUEST" title="Your referral details" description={job.title+' · '+job.company}/>
    <form className="detail-panel stack-form" onSubmit={submit}>
      <p>Submit your details and resume for this listing. Use fictional information in this demo.</p>
      <div className="form-grid">{fields.map(([key,label])=><label className="field" key={key}><span>{label}</span><input required={key!=='experience'} type={key==='email'?'email':'text'} value={form[key]} placeholder={key==='skills'?'Comma-separated skills':label} onChange={e=>setForm({...form,[key]:e.target.value})}/></label>)}</div>
      <label className="field"><span>Resume PDF {form.resumeName?'· '+form.resumeName:''}</span><input type="file" accept="application/pdf,.pdf" onChange={upload}/><small>Required. PDF up to 5 MB.</small></label>
      <label className="field"><span>Additional note (optional)</span><textarea rows="4" value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/></label>
      <button className="primary" disabled={reading||sending}><Send size={17}/> {sending?'Submitting…':'Submit request'}</button>
    </form></main>;
}
export function Account({register=false,admin=false}){
  const {data,selectActor,mutate}=useWorkspace(),navigate=useNavigate(),location=useLocation();
  const [name,setName]=useState(''),[email,setEmail]=useState(''),[selected,setSelected]=useState('');
  function enter(id){selectActor(id);navigate(location.state?.returnTo||(admin?'/dashboard':'/jobs'));}
  async function create(e){e.preventDefault();try{const user=await mutate('post','/users',{name,email,role:'seeker'},'Account created');enter(user._id);}catch{}}
  const role=admin?'admin':'seeker';
  return <main className="container page account-page"><div className="account-panel"><h1>{register?'Create seeker account':admin?'Admin login':'Seeker login'}</h1>
    <p className="muted">Demo mode uses sample accounts. Use fictional details only.</p>
    {register?<form className="stack-form" onSubmit={create}>
      <label className="field"><span>Full name</span><input required value={name} onChange={e=>setName(e.target.value)}/></label>
      <label className="field"><span>Example email</span><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.test"/></label>
      <button className="primary">Create account <ArrowRight size={17}/></button>
    </form>:<div className="stack-form"><label className="field"><span>Sample account</span><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select an account</option>{data.User.filter(u=>u.active!==false&&u.role===role).map(u=><option value={u._id} key={u._id}>{u.name}</option>)}</select></label><button className="primary" disabled={!selected} onClick={()=>enter(selected)}>Log in <ArrowRight size={17}/></button></div>}
    {!admin&&<p>{register?'Already registered?':'New seeker?'} <Link className="inline-link" to={register?'/login':'/register'} state={location.state}>{register?'Log in':'Create account'}</Link></p>}
  </div></main>;
}
export function Info({contact=false}){
  const {toast}=useWorkspace();
  return <main className="container page narrow"><PageTitle eyebrow={contact?'GET IN TOUCH':'OUR PURPOSE'} title={contact?'Contact us':'About ReferConnect'} description={contact?'Share feedback about the platform.':'Helping early-career talent find a more direct path to opportunity.'}/>
    <div className="detail-panel">{contact?<form className="stack-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;try{await api.post('/contact',Object.fromEntries(new FormData(form)));form.reset();toast(isShowcase?'Preview only. No message was sent.':'Your message has been recorded.');}catch{toast('Unable to record your message.');}}}>
      <label className="field"><span>Display name</span><input name="name" required/></label><label className="field"><span>Message</span><textarea name="message" rows="5" required/></label><button className="primary">Send message <Send size={16}/></button>
    </form>:<><h2>Built for early careers</h2><p>ReferConnect lets seekers browse referral listings, submit their details and follow request updates.</p><Link className="primary" to="/jobs">Explore jobs <ArrowRight size={16}/></Link></>}</div>
  </main>;
}




