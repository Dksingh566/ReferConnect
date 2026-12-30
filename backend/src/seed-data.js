import {addCatalog} from './demo-catalog.js';
export async function seed(store) {
  if((await store.all('User')).length) {await addCatalog(store);return;}
  const seeker=await store.create('User',{name:'Aarav Mehta',email:'aarav@example.test',role:'seeker',active:true});
  const employee=await store.create('User',{name:'Maya Shah',email:'maya@example.test',role:'employee',verified:true,active:true});
  const employee2=await store.create('User',{name:'Daniel Park',email:'daniel@example.test',role:'employee',verified:true,active:true});
  await store.create('User',{name:'Platform Admin',email:'admin@example.test',role:'admin',active:true});
  await store.create('Profile',{user:seeker._id,headline:'Computer science graduate',location:'Bengaluru',skills:['JavaScript','React','Node.js'],education:'B.Tech Computer Science',bio:'Interested in building useful web products.'});
  await store.create('Profile',{user:employee._id,headline:'Software Engineer',company:'Microsoft',designation:'Software Engineer',experience:'4 years',location:'Bengaluru',skills:['React','TypeScript']});
  await store.create('Profile',{user:employee2._id,headline:'Product Engineer',company:'Google',designation:'Product Engineer',experience:'5 years',location:'Remote',skills:['Python','JavaScript']});
  const jobs=[
    {title:'Frontend Engineer I',company:'Microsoft',location:'Bengaluru',skills:['React','JavaScript','CSS'],level:'Entry level',type:'Full-time',owner:employee._id,description:'Build accessible web experiences with a collaborative product team. Work on reusable components, testing, and everyday product improvements.'},
    {title:'Associate Software Engineer',company:'Google',location:'Remote',skills:['Python','JavaScript','SQL'],level:'Entry level',type:'Full-time',owner:employee2._id,description:'Join an engineering team building tools used by developers. You will work alongside a mentor on features and improvements.'},
    {title:'Web Development Intern',company:'Microsoft',location:'Hyderabad',skills:['React','Node.js','HTML'],level:'Fresher',type:'Internship',owner:employee._id,description:'Contribute to a web application during a mentored internship, from interface design to API integration.'},
    {title:'Graduate Engineer',company:'Google',location:'Bengaluru',skills:['Java','SQL','Python'],level:'Fresher',type:'Full-time',owner:employee2._id,description:'Develop foundational engineering skills while contributing to a cross-functional team.'}
  ];
  for(const job of jobs) await store.create('Job',{...job,active:true});
  await addCatalog(store);
  await store.create('Notification',{user:seeker._id,text:'Welcome to ReferConnect. Explore jobs to request a referral.',read:false});
}
