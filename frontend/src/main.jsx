import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link} from 'react-router-dom';
import {WorkspaceProvider,useWorkspace,isShowcase} from './context';
import {Header,Footer,Empty} from './components';
import {Home} from './home';
import {Jobs,JobDetails,RequestPage,OfferPage,Account,Info} from './pages';
import {Workspace} from './workspace';
import './styles.css';

function Referrers(){
  return <main className="container page narrow"><div className="detail-panel"><div className="eyebrow">FOR PROFESSIONALS</div><h1>Help someone start their career.</h1><p>Offer referrals for roles at your company. An admin matches your offers with seeker requests and manages the updates.</p><div className="inline-actions"><Link className="primary" to="/register?role=employee">Create a workspace</Link><Link className="outline-link" to="/login" state={{requiredRole:'employee',returnTo:'/jobs'}}>Open existing workspace</Link></div></div></main>;
}
function App(){
  const {loading,error,refresh}=useWorkspace();
  const workspaces=['dashboard','profile','applications','requests','saved','notifications','post-job','my-jobs','manage','moderation'];
  return <>{isShowcase&&<div className="preview-banner"><span className="preview-dot"/> Interactive showcase <span className="preview-detail">· Sample data only · Changes reset on refresh</span></div>}<Header/>{error&&<div className="api-error">{error} <button onClick={refresh}>Retry</button></div>}
    {loading?<main className="container page"><div className="skeleton hero-skeleton"/></main>:<Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/jobs" element={<Jobs/>}/><Route path="/jobs/:id" element={<JobDetails/>}/>
      <Route path="/request/:id" element={<RequestPage/>}/>
      <Route path="/offer/:id" element={<OfferPage/>}/>
      <Route path="/login" element={<Account/>}/><Route path="/register" element={<Account register/>}/>
      <Route path="/referrers" element={<Referrers/>}/>
      <Route path="/about" element={<Info/>}/><Route path="/contact" element={<Info contact/>}/>
      {workspaces.map(path=><Route key={path} path={'/'+path} element={<Workspace/>}/>)}
      <Route path="*" element={<main className="container page"><Empty title="Page not found">This page does not exist.</Empty><Link className="primary" to="/">Go home</Link></main>}/>
    </Routes>}<Footer/></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><WorkspaceProvider><App/></WorkspaceProvider></BrowserRouter>);


