/* Local progress validation and three-way merge. No cloud connection. */
(function(root,factory){
 const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api;else root.SchoolYardProgress=api;
})(typeof window!=='undefined'?window:globalThis,()=>{
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const index=(v,max,min=0)=>/^(0|[1-9]\d*)$/.test(String(v))&&Number(v)>=min&&Number(v)<=max;
 const lesson=k=>/^\d+-(0|1|2|3)$/.test(k)&&index(k.split('-')[0],36,1);
 const project=k=>index(k,7,1),week=k=>index(k,36,1);
 const bool=v=>typeof v==='boolean';
 const score=v=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=100;
 const count=v=>Number.isSafeInteger(v)&&v>=0;
 const text=v=>typeof v==='string';
 const list=(v,test)=>Array.isArray(v)&&v.every(test);
 const fields=(v,key,test)=>object(v)&&Object.entries(v).every(([k,x])=>key(k)&&test(x));
 const checks=v=>fields(v,k=>index(k,100),bool);
 const validHistory=v=>list(v,x=>object(x)&&index(x.correct,5)&&score(x.percentage)&&x.percentage===x.correct*20&&list(x.answers,a=>index(a,3))&&x.answers.length===5);
 const archiveList=v=>Array.isArray(v)?clone(v):object(v)?[clone(v)]:[];
 function appendArchives(...lists){const out=[];for(const l of lists)for(const a of archiveList(l))if(!out.some(x=>equal(x,a)))out.push(a);return out;}
 const validLab=x=>object(x)&&bool(x.complete)&&count(x.steps)&&text(x.completedAt)&&text(x.mode);
 const validators={
  notes:v=>fields(v,k=>lesson(k)||(/^project-\d+$/.test(k)&&project(k.slice(8))),text),
  checks:v=>fields(v,lesson,checks),miniPassed:v=>fields(v,lesson,x=>fields(x,k=>index(k,1),bool)),
  labProgress:v=>fields(v,lesson,validLab),quizScores:v=>fields(v,week,score),quizAttempts:v=>fields(v,week,count),
  quizHistory:v=>fields(v,week,validHistory),skippedAssessments:v=>fields(v,week,bool),
  projects:v=>fields(v,project,bool),projectChecks:v=>fields(v,project,checks)
 };
 const profile=v=>object(v)&&(v.name===undefined||text(v.name));
 const ui=v=>object(v)&&Object.entries(v).every(([k,x])=>{
  if(k==='theme')return ['light','dark'].includes(x);
  if(k==='sidebarWidth')return typeof x==='number'&&Number.isFinite(x);
  if(['collapsed','courseDrawerOpen'].includes(k))return bool(x);
  if(k==='expandedMonths')return list(x,n=>index(n,9,1));
  if(k==='expandedWeeks')return list(x,n=>week(n));
  if(k==='designVersion')return text(x);
  return true;
 });
 function normalize(x,defaults){
  if(!object(x))throw Error('Invalid progress record');
  const v=Object.hasOwn(x,'state')?x.state:x;
  if(!object(v))throw Error('Invalid progress state');
  const s=defaults();
  const raw=v.completed??v.completedLessons??v.lessonProgress??v.progress?.completed??v.progress?.completedLessons??[];
  const ids=Array.isArray(raw)?raw.map(y=>typeof y==='string'?y:y?.id):object(raw)?Object.keys(raw).filter(k=>raw[k]):null;
  if(!ids||!ids.every(id=>typeof id==='string'&&lesson(id)))throw Error('Invalid lesson IDs');
  s.completed=[...new Set(ids)];
  for(const [k,valid] of Object.entries(validators))if(Object.hasOwn(v,k)){if(!valid(v[k]))throw Error('Invalid '+k);s[k]=clone(v[k]);}
  if(v.archivedProgress!=null){if(!object(v.archivedProgress)&&!list(v.archivedProgress,object))throw Error('Invalid archive');s.archivedProgress=archiveList(v.archivedProgress);}
  if(v.profile!==undefined){if(!profile(v.profile))throw Error('Invalid profile');s.profile.name=v.profile.name??s.profile.name;}
  if(v.ui!==undefined){if(!ui(v.ui))throw Error('Invalid interface preferences');for(const k of [...Object.keys(s.ui),'designVersion'])if(Object.hasOwn(v.ui,k))s.ui[k]=clone(v.ui[k]);}
  if(v.updatedAt!==undefined){if(!text(v.updatedAt)||!Number.isFinite(Date.parse(v.updatedAt)))throw Error('Invalid save date');s.updatedAt=v.updatedAt;}
  for(const k of ['revision','generation'])if(v[k]!==undefined){if(!count(v[k]))throw Error('Invalid '+k);s[k]=v[k];}
  for(const [k,x] of Object.entries(s.quizScores))if(x>=80)delete s.skippedAssessments[k];
  return s;
 }
 function merge(base,local,remote){
  const out=clone(remote);
  function changes(b,l,r,path=[]){
   if(equal(b,l))return clone(r);
   if(equal(b,r)||equal(l,r))return clone(l);
   if(object(l)&&object(r)&&(object(b)||b===undefined)){
    const o={};for(const k of new Set([...Object.keys(b||{}),...Object.keys(l),...Object.keys(r)])){
     const x=changes(b?.[k],l[k],r[k],[...path,k]);if(x!==undefined)o[k]=x;
    }return o;
   }
   if(path[0]==='notes'&&text(l)&&text(r))return l+'\n\n[Concurrent note version preserved]\n'+r;
   return clone(l);
  }
  for(const k of ['notes','checks','miniPassed','labProgress','skippedAssessments','projects','projectChecks','profile','ui'])out[k]=changes(base[k],local[k],remote[k],[k]);
  out.completed=[...new Set([...remote.completed,...local.completed])];
  for(const k of Object.keys(local.quizScores))out.quizScores[k]=Math.max(remote.quizScores[k]||0,local.quizScores[k]);
  for(const k of Object.keys(local.quizAttempts))out.quizAttempts[k]=(remote.quizAttempts[k]||0)+Math.max(0,local.quizAttempts[k]-(base.quizAttempts[k]||0));
  for(const [k,v] of Object.entries(local.quizHistory)){
   const b=base.quizHistory[k]||[],r=remote.quizHistory[k]||[];
   let overlap=Math.min(b.length,v.length);while(overlap&&!equal(b.slice(-overlap),v.slice(0,overlap)))overlap--;
   out.quizHistory[k]=[...r,...v.slice(overlap)].slice(-30);
  }
  out.archivedProgress=appendArchives(remote.archivedProgress,local.archivedProgress);
  for(const [k,x] of Object.entries(out.quizScores))if(x>=80)delete out.skippedAssessments[k];
  out.revision=Math.max(base.revision||0,local.revision||0,remote.revision||0)+1;
  out.updatedAt=new Date().toISOString();
  return out;
 }
 function snapshot(s){const x=clone(s);x.archivedProgress=[];return x;}
 return {normalize,merge,appendArchives,snapshot,clone,equal};
});
