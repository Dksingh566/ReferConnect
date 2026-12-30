import React,{createContext,useContext,useEffect,useState,useCallback} from 'react';
import axios from 'axios';
import {io} from 'socket.io-client';
import {createShowcaseApi} from './showcase-api';
export const isShowcase=import.meta.env.VITE_SHOWCASE==='true';
export const api=isShowcase?createShowcaseApi():axios.create({baseURL:'/api'});
const Context=createContext(null);
export function WorkspaceProvider({children}){
  const [data,setData]=useState({User:[],Profile:[],Job:[],Referral:[],Notification:[],SavedJob:[],Report:[],Message:[]});
  const [loading,setLoading]=useState(true),[error,setError]=useState('');
  const [actor,setActor]=useState(()=>isShowcase?'':localStorage.getItem('rc-actor')||'');
  const [dark,setDark]=useState(()=>localStorage.getItem('rc-theme')==='dark');
  const [toast,setToast]=useState('');
  const refresh=useCallback(async()=>{
    try{const result=await api.get('/workspace');setData(result.data);setError('');}
    catch{setError('Unable to reach the API. Start the backend and try again.');}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{refresh();if(isShowcase)return;const socket=io();socket.on('data-changed',refresh);socket.on('notification',refresh);return()=>socket.disconnect();},[refresh]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('rc-theme',dark?'dark':'light');},[dark]);
  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),3200);return()=>clearTimeout(timer);},[toast]);
  function selectActor(id){setActor(id);if(!isShowcase){if(id)localStorage.setItem('rc-actor',id);else localStorage.removeItem('rc-actor');}}
  async function mutate(method,url,body,message){
    try{const result=await api[method](url,body);await refresh();if(message)setToast(message);return result.data;}
    catch(e){setToast(e.response?.data?.message||'Something went wrong. Please try again.');throw e;}
  }
  const user=data.User.find(u=>u._id===actor&&u.active!==false);
  return <Context.Provider value={{data,loading,error,refresh,actor,user,selectActor,dark,setDark,mutate,toast:setToast}}>
    {children}{toast&&<div className="toast" role="status">{toast}</div>}
  </Context.Provider>;
}
export const useWorkspace=()=>useContext(Context);


