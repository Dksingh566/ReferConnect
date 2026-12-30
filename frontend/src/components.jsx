import React from 'react';
import {Link,NavLink,useNavigate} from 'react-router-dom';
import {ArrowUpRight,Bookmark,BriefcaseBusiness,Check,ChevronDown,Menu,Moon,Sun,X,LayoutDashboard,LogOut,MapPin,Search,SlidersHorizontal} from 'lucide-react';
import {useWorkspace} from './context';
export function Brand(){
  return <Link to="/" className="brand" aria-label="ReferConnect home"><span className="brand-symbol"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M10 22 17 15c3-3 7-3 10 0l3 3M30 18l-7 7c-3 3-7 3-10 0l-3-3" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round"/><path d="m15 20 10-3" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round"/></svg></span><span>Refer<span className="brand-accent">Connect</span></span></Link>;
}
export function Header(){
  const {user,selectActor,dark,setDark}=useWorkspace();
  const [menu,setMenu]=React.useState(false);
  const navigate=useNavigate();
  return <header className="site-header"><div className="header-inner">
    <Brand/>
    <nav className={'main-nav '+(menu?'open':'')} aria-label="Main navigation">
      <NavLink to="/jobs" onClick={()=>setMenu(false)}>Browse referrals</NavLink>
      <a href="/#how-it-works" onClick={()=>setMenu(false)}>How it works</a>
      <NavLink to="/referrers" onClick={()=>setMenu(false)}>For referrers</NavLink>
      <button className="mobile-theme" onClick={()=>setDark(!dark)}>{dark?"Use light theme":"Use dark theme"}</button>
    </nav>
    <div className="header-actions">
      <button className="icon-button theme-toggle" onClick={()=>setDark(!dark)} aria-label={dark?'Use light theme':'Use dark theme'}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button>
      {user?<><Link className="nav-workspace" to="/dashboard"><LayoutDashboard size={16}/> Workspace</Link><button className="icon-button" title="Leave workspace" aria-label="Leave workspace" onClick={()=>{selectActor('');navigate('/');}}><LogOut size={18}/></button></>:
      <><Link className="login-link" to="/login">Log in</Link><Link className="primary small" to="/register">Get started <ArrowUpRight size={16}/></Link></>}
      <button className="icon-button mobile-menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </div>
  </div></header>;
}
export function Footer(){
  return <footer className="site-footer"><div className="container footer-inner"><div><Brand/><p>Connecting early careers with real people.</p></div><div className="footer-links"><Link to="/jobs">Find jobs</Link><Link to="/about">About us</Link><Link to="/contact">Contact</Link></div><span>© {new Date().getFullYear()} ReferConnect</span></div></footer>;
}
export function CompanyMark({name,large=false}){
  const styles={Microsoft:'ms',Google:'google',Amazon:'amazon',Apple:'apple'};
  return <span className={'company-mark '+(styles[name]||'generic')+(large?' large':'')} aria-label={name+' logo'}>
    {name==='Microsoft'?<span className="ms-grid"><i/><i/><i/><i/></span>:name==='Google'?<b className="google-g">G</b>:name.slice(0,2).toUpperCase()}
  </span>;
}
export function JobCard({job}){
  const {data,user,mutate}=useWorkspace();const navigate=useNavigate();
  const saved=data.SavedJob.some(s=>s.user===user?._id&&s.job===job._id);
  async function save(){
    if(!user){navigate('/login',{state:{returnTo:'/jobs/'+job._id}});return;}
    try{await mutate('post','/saved-jobs',{user:user._id,job:job._id},saved?'Removed from saved jobs':'Job saved');}catch{}
  }
  return <article className="job-card">
    <div className="job-card-top"><CompanyMark name={job.company}/><button className={'bookmark '+(saved?'is-saved':'')} onClick={save} aria-label={saved?'Remove saved job':'Save job'}><Bookmark size={19} fill={saved?'currentColor':'none'}/></button></div>
    <div className="company-name">{job.company}</div><Link className="job-title" to={'/jobs/'+job._id}>{job.title}</Link>
    <div className="job-location"><MapPin size={15}/> {job.location}</div>
    <div className="job-meta-line">{job.level} · {job.createdAt ? new Date(job.createdAt).toLocaleDateString(undefined,{month:'short',day:'numeric'}) : 'Recently posted'}</div>
    <div className="tags">{(job.skills||[]).slice(0,3).map(s=><span key={s}>{s}</span>)}</div>
    <div className="job-card-footer"><span><BriefcaseBusiness size={15}/> {job.type}</span><Link to={user?.role==='seeker'&&!data.Referral.some(r=>r.job===job._id&&r.seeker===user._id)?'/request/'+job._id:'/jobs/'+job._id}>{user?.role==='employee'?'Offer referral':user?.role==='admin'?'View listing':user?.role==='seeker'&&data.Referral.some(r=>r.job===job._id&&r.seeker===user._id)?'View listing':'Request referral'} <ArrowUpRight size={15}/></Link></div>
  </article>;
}
export function Empty({title='Nothing here yet',children}){
  return <div className="empty"><div className="empty-icon"><BriefcaseBusiness size={23}/></div><h3>{title}</h3><p>{children}</p></div>;
}
export function PageTitle({eyebrow,title,description,children}){
  return <div className="page-title"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description&&<p>{description}</p>}</div>{children}</div>;
}
export function SearchBar({initial={}}){
  const navigate=useNavigate();
  const [q,setQ]=React.useState(initial.q||''),[company,setCompany]=React.useState(initial.company||''),[location,setLocation]=React.useState(initial.location||'');
  function submit(e){e.preventDefault();const params=new URLSearchParams();if(q)params.set('q',q);if(company)params.set('company',company);if(location)params.set('location',location);navigate('/jobs?'+params.toString());}
  return <form className="search-bar" onSubmit={submit}>
    <label><Search size={20}/><span><b>Job title or skill</b><input value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. React Developer"/></span></label>
    <label><BriefcaseBusiness size={20}/><span><b>Company</b><input value={company} onChange={e=>setCompany(e.target.value)} placeholder="e.g. Microsoft"/></span></label>
    <label><MapPin size={20}/><span><b>Location</b><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="e.g. Bengaluru"/></span></label>
    <button className="primary search-submit" type="submit"><Search size={18}/> Search referrals</button>
  </form>;
}


