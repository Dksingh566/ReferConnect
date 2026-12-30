import React from 'react';
import {Link,useLocation} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {useWorkspace} from './context';
import {Empty,PageTitle} from './components';

export function Workspace(){
  const {data,user,mutate}=useWorkspace(),location=useLocation();
  if(!user)return <main className="container page narrow"><Empty title="Please log in">Log in to continue.</Empty><Link className="primary" to="/login" state={{returnTo:location.pathname}}>Log in</Link></main>;
  if(user.role==='admin')return <main className="container page narrow">
    <PageTitle title="Admin dashboard" description="All submitted referral requests appear here."/>
    <div className="panel"><h2>Referral requests</h2>
      {!data.Referral.length?<Empty title="No requests yet">New requests will appear here automatically.</Empty>:
        [...data.Referral].reverse().map(r=>{
          const job=r.posting||data.Job.find(j=>j._id===r.job);
          const seeker=data.User.find(u=>u._id===r.seeker);
          const c=r.candidate||{fullName:seeker?.name,email:seeker?.email,...data.Profile.find(p=>p.user===r.seeker)};
          return <article className="referral-item" key={r._id}>
            <div className="panel-heading"><div><h3>{job?.title||'Referral listing'}</h3><p>{job?.company}</p></div><span className="status">{r.status}</span></div>
            <h4>Referral listing</h4><p>{job?.location} · {job?.type} · {job?.level}</p><p>{job?.description}</p><p>Skills · {job?.skills?.join(', ')}</p>
            <h4>Seeker details</h4><p>{c.fullName} · {c.email}</p><p>{c.location} · {c.education}</p><p>Skills · {c.skills?.join(', ')}</p>
            {c.experience&&<p>Experience · {c.experience}</p>}
            {c.resumeData&&<a className="inline-link" href={c.resumeData} download={c.resumeName||'resume.pdf'}>Download resume</a>}
            {r.message&&<p>Note · {r.message}</p>}
            <label className="field"><span>Request status</span><select value={r.status} onChange={e=>mutate('patch','/referrals/'+r._id,{status:e.target.value},'Status updated').catch(()=>{})}>
              {['Pending','Under Review','Accepted','Rejected','Referred','Completed'].map(s=><option key={s}>{s}</option>)}
            </select></label>
          </article>;
        })}
    </div></main>;
  if(user.role!=='seeker')return <main className="container page"><Empty title="Page unavailable"/></main>;
  const rows=data.Referral.filter(r=>r.seeker===user._id).reverse();
  return <main className="container page narrow"><PageTitle title={location.pathname==='/applications'?'My requests':'Seeker dashboard'} description="Browse referrals and follow your requests."/>
    <Link className="primary" to="/jobs">Browse referrals <ArrowRight size={17}/></Link>
    <div className="panel space-top"><h2>My requests</h2>{rows.length?rows.map(r=>{
      const job=r.posting||data.Job.find(j=>j._id===r.job);
      return <article className="referral-item" key={r._id}><div className="panel-heading"><div><b>{job?.title}</b><p>{job?.company}</p></div><span className="status">{r.status}</span></div></article>;
    }):<Empty title="No requests yet">Your submitted requests will appear here.</Empty>}</div>
  </main>;
}
