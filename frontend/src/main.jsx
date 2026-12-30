import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link} from 'react-router-dom';
import {WorkspaceProvider,useWorkspace,isShowcase} from './context';
import {Header,Footer,Empty} from './components';
import {Home} from './home';
import {Jobs,JobDetails,RequestPage,Account,Info} from './pages';
import {Workspace} from './workspace';
import './styles.css';

function App(){
  const {loading,error,refresh}=useWorkspace();
  const workspaces=['dashboard','applications'];
  return <>{isShowcase&&<div className="preview-banner"><span className="preview-dot"/> Interactive showcase <span className="preview-detail">· Sample data only · Changes reset on refresh</span></div>}<Header/>{error&&<div className="api-error">{error} <button onClick={refresh}>Retry</button></div>}
    {loading?<main className="container page"><div className="skeleton hero-skeleton"/></main>:<Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/jobs" element={<Jobs/>}/><Route path="/jobs/:id" element={<JobDetails/>}/>
      <Route path="/request/:id" element={<RequestPage/>}/>
      <Route path="/admin-login" element={<Account admin/>}/><Route path="/login" element={<Account/>}/><Route path="/register" element={<Account register/>}/>
      <Route path="/about" element={<Info/>}/><Route path="/contact" element={<Info contact/>}/>
      {workspaces.map(path=><Route key={path} path={'/'+path} element={<Workspace/>}/>)}
      <Route path="*" element={<main className="container page"><Empty title="Page not found">This page does not exist.</Empty><Link className="primary" to="/">Go home</Link></main>}/>
    </Routes>}<Footer/></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><WorkspaceProvider><App/></WorkspaceProvider></BrowserRouter>);


