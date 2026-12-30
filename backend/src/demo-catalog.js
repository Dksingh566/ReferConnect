// Illustrative referral listings for the demo catalog.
export const catalog = [
  ['Amazon','Software Development Engineer I','Bengaluru',['Java','Python','SQL'],'Build and maintain services with a team of engineers.'],
  ['Amazon','Cloud Support Associate','Hyderabad',['Linux','Networking','Python'],'Help customers troubleshoot cloud applications with an experienced team.'],
  ['Adobe','Frontend Developer','Noida',['React','JavaScript','CSS'],'Build responsive interfaces for creative software products.'],
  ['Adobe','Product Design Intern','Bengaluru',['Figma','Prototyping','UX research'],'Assist designers with research, prototypes and design reviews.'],
  ['Salesforce','Associate Developer','Hyderabad',['Java','JavaScript','SQL'],'Develop and test features for customer relationship tools.'],
  ['Salesforce','Data Analyst Intern','Remote',['SQL','Excel','Python'],'Prepare datasets and build reports with a mentor.'],
  ['IBM','Graduate Application Developer','Pune',['Java','Spring','SQL'],'Work on enterprise applications with a cross-functional team.'],
  ['IBM','Junior Data Engineer','Bengaluru',['Python','SQL','ETL'],'Help build and maintain data pipelines and reporting workflows.'],
  ['Google','UX Research Intern','Remote',['UX research','Documentation','Figma'],'Support research planning and summarize findings for product teams.'],
  ['Microsoft','Software Engineer Intern','Noida',['C++','Java','Git'],'Contribute to an engineering project with support from a mentor.']
];
export async function addCatalog(store){
  const users=await store.all('User'),profiles=await store.all('Profile'),jobs=await store.all('Job');
  const owners=new Map(profiles.filter(p=>p.company).map(p=>[p.company,String(p.user)]));
  for(const [company,title,location,skills,description] of catalog){
    if(jobs.some(j=>j.company===company&&j.title===title))continue;
    let owner=owners.get(company);
    if(!owner){
      const user=await store.create('User',{name:company+' Demo Employee',email:company.toLowerCase()+'-demo@example.test',role:'employee',verified:true,active:true});
      owner=user._id;owners.set(company,String(owner));
      await store.create('Profile',{user:owner,company,location,designation:'Employee',skills:[]});
    }
    await store.create('Job',{title,company,location,skills,description,owner,level:title.includes('Intern')?'Fresher':'Entry level',type:title.includes('Intern')?'Internship':'Full-time',active:true});
  }
}
