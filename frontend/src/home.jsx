import React from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight,ArrowUpRight,Check,CheckCircle2,GraduationCap,Handshake,Network,Search,ShieldCheck,Sparkles,Users,BriefcaseBusiness,MessageSquare,Star} from 'lucide-react';
import {useWorkspace} from './context';
import {CompanyMark,JobCard,SearchBar} from './components';

function NetworkArt(){
  return <div className="network-art" aria-hidden="true">
    <svg className="network-lines" viewBox="0 0 470 340" fill="none">
      <ellipse cx="240" cy="166" rx="155" ry="112" transform="rotate(-24 240 166)"/>
      <ellipse cx="240" cy="166" rx="195" ry="143" transform="rotate(-24 240 166)"/>
      <ellipse cx="240" cy="166" rx="233" ry="172" transform="rotate(-24 240 166)"/>
      <path d="M73 96 231 180 387 75 M231 180 364 276 M231 180 93 261"/>
      <g fill="#b7a2ff" stroke="none"><circle cx="73" cy="96" r="4"/><circle cx="387" cy="75" r="4"/><circle cx="364" cy="276" r="4"/><circle cx="93" cy="261" r="4"/></g>
    </svg>
    <div className="art-card person-card"><div className="avatar avatar-purple"><Users size={20}/></div><div><b>Company employee</b><small>Referral partner</small></div><span className="verified"><Check size={12}/></span></div>
    <div className="art-card referral-card"><span className="art-check"><CheckCircle2 size={23}/></span><div><b>Referral accepted</b><small>Frontend Engineer I</small></div></div>
    <div className="art-card mini-card"><div className="avatar avatar-blue">AM</div><div><b>New connection</b><small>Fresher profile</small></div></div>
    <div className="art-spark spark-one">✦</div><div className="art-spark spark-two">✧</div>
  </div>;
}
export function Home(){
  const {data}=useWorkspace();
  const jobs=data.Job.filter(j=>j.active!==false).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,3);
  const companies=[...new Set(data.Job.filter(j=>j.active!==false).map(j=>j.company))].slice(0,5);
  const steps=[
    [Search,'Discover opportunities','Explore entry-level roles and internships from companies you love.'],
    [Users,'Submit a request','Send your request to the admin for matching with an employee offer.'],
    [Handshake,'Track your referral','Follow admin-coordinated updates in your workspace.']
  ];
  return <>
    <section className="home-hero">
      <div className="hero-grid-bg"/>
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-badge"><Sparkles size={15}/> THE EARLY CAREER NETWORK</div>
          <h1>Your First Job Starts With the <span>Right Referral.</span></h1>
          <p>Discover opportunities and submit referral requests for admin-coordinated matching with employees.</p>
          <div className="hero-actions"><Link className="primary" to="/jobs">Find a Job <ArrowRight size={18}/></Link><Link className="secondary-dark" to="/referrers"><Handshake size={18}/> Become a Referrer</Link></div>
        </div>
        <NetworkArt/>
      </div>
    </section>
    <div className="container search-container"><SearchBar/></div>
    <section className="container companies-section"><div className="companies-label">EXPLORE COMPANIES</div><div className="company-list">
      {companies.length?companies.map(c=><Link key={c} to={'/jobs?company='+encodeURIComponent(c)}><CompanyMark name={c}/><b>{c}</b></Link>):<span>Companies will appear as jobs are posted.</span>}
    </div></section>
    <section className="container home-jobs">
      <div className="section-heading"><div><div className="eyebrow">OPPORTUNITIES</div><h2>Latest job openings</h2><p>Fresh roles, ready for your next step.</p></div><Link className="outline-link" to="/jobs">View all jobs <ArrowRight size={16}/></Link></div>
      <div className="job-grid">{jobs.map(job=><JobCard key={job._id} job={job}/>)}</div>
    </section>
    <section className="how-section" id="how-it-works"><div className="container">
      <div className="center-heading"><div className="eyebrow">THE PROCESS</div><h2>How referrals work</h2><p>Three simple steps from discovery to connection.</p></div>
      <div className="steps">{steps.map(([Icon,title,description],i)=><article className="step-card" key={title}><div className="step-icon"><Icon size={24}/></div><span className="step-number">0{i+1}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
    </div></section>
    <section className="container impact-section"><div className="section-heading"><div><div className="eyebrow">NETWORK OVERVIEW</div><h2>ReferConnect at a glance</h2></div></div>
      <div className="impact-grid">{[[Users,data.User.filter(u=>u.role==='seeker').length,'Job seekers'],[ShieldCheck,data.User.filter(u=>u.role==='employee'&&u.verified).length,'Verified employees'],[BriefcaseBusiness,data.Job.filter(j=>j.active!==false).length,'Open roles'],[Handshake,data.Referral.length,'Referral requests']].map(([Icon,n,label])=><div className="impact" key={label}><Icon size={21}/><strong>{n}</strong><span>{label}</span></div>)}</div>
    </section>
    <section className="container story-section"><div className="center-heading"><div className="eyebrow">EXAMPLE JOURNEYS</div><h2>What a connection can do</h2></div>
      <div className="steps two"><article className="step-card"><MessageSquare size={22}/><h3>From student to applicant</h3><p>A graduate discovers a frontend opening, shares their profile, and follows the referral status in one place.</p></article>
      <article className="step-card"><Network size={22}/><h3>From colleague to mentor</h3><p>An employee offers a referral for a role. An admin matches the offer with a seeker request and tracks progress.</p></article></div>
    </section>
    <section className="container story-section"><div className="center-heading"><div className="eyebrow">ILLUSTRATIVE TESTIMONIALS</div><h2>Voices from the network</h2></div><div className="steps two"><article className="step-card quote-card"><p>“I could see exactly where my referral request stood and what to do next.”</p><b>Example job seeker</b><small>Sample testimonial</small></article><article className="step-card quote-card"><p>“Having candidate details and requests together made reviewing them easier.”</p><b>Example referrer</b><small>Sample testimonial</small></article></div></section>
  </>;
}


