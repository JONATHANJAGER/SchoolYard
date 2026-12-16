/* CYBER COURSE - 2026 GitHub Pages edition. No remote APIs or dependencies. */
(()=>{
'use strict';
const course=window.CYBER_COURSE;if(!course){document.querySelector('#mainContent').textContent='Curriculum file missing: data/curriculum.js';return;}
const STORAGE='cyber-course-academy-2026-v2';
const days=['Learn','Guided lab','Apply','Review + Quiz'];const icons=['✺','⌘','↗','◇'];
const defaultState=()=>({version:2,completed:[],notes:{},checks:{},miniPassed:{},labProgress:{},archivedProgress:[],revision:0,generation:0,quizScores:{},quizAttempts:{},quizHistory:{},skippedAssessments:{},projects:{},projectChecks:{},profile:{name:'Learner'},ui:{theme:'dark',sidebarWidth:282,collapsed:false,courseDrawerOpen:false,expandedMonths:[],expandedWeeks:[]},updatedAt:new Date().toISOString()});
const progress=window.SchoolYardProgress;
function safeParse(x){try{return JSON.parse(x)}catch{return null}}
function readStore(key){return localStorage.getItem(key)}
function migrate(x){return progress.normalize(x,defaultState)}
let recoveryRaw=null,storageError='',state=defaultState(),legacyNotice='';
function recordRecovery(raw,message){recoveryRaw=raw;storageError=message;try{if(raw!==null)localStorage.setItem(STORAGE+'-recovery-'+Date.now(),raw)}catch{}}
try{
 const raw=readStore(STORAGE);
 if(raw!==null){try{state=migrate(JSON.parse(raw))}catch{recordRecovery(raw,'Saved progress is unreadable or invalid. Saving is paused. Export the recovery data or import a valid backup.');}}
 else {
  const legacy=readStore('cyber-course-academy-2026-v1');
  if(legacy!==null){state.archivedProgress=[{importedFrom:'cyber-course-academy-2026-v1',savedAt:new Date().toISOString(),raw:legacy}];legacyNotice='Previous course history was archived. New-course grades begin fresh.';}
 }
}catch{storageError='Browser storage is unavailable. Export a backup before leaving.'}
let base=progress.clone(state);
if(state.ui.designVersion!=='2026-11-05-dark-nested'){Object.assign(state.ui,{sidebarWidth:282,collapsed:false,courseDrawerOpen:false,expandedMonths:[],expandedWeeks:[],designVersion:'2026-11-05-dark-nested'});}
let searchTerm='',monthFilter='all',focusFilter='all',projectFilter='all',quizFilter='all',sidebarDragging=false,audioChunks=[],audioIndex=0,speaking=false,paused=false,activeNarration='';
function applyState(next){const labs=state.labProgress;for(const k of Object.keys(labs))delete labs[k];Object.assign(labs,next.labProgress);Object.assign(state,next,{labProgress:labs});}
function save(replace=false){
 if(storageError&&!replace){toast(storageError);return false;}
 try{
  const raw=readStore(STORAGE);let remote=base;
  if(raw!==null){try{remote=migrate(JSON.parse(raw))}catch{if(!replace){recordRecovery(raw,'Saved progress is unreadable. Saving is paused; export recovery data.');toast(storageError);return false;}}}
  let next;
  if(replace){next=progress.clone(state);next.archivedProgress=progress.appendArchives(remote.archivedProgress,next.archivedProgress,[{importedFrom:'before-replacement',savedAt:new Date().toISOString(),state:progress.snapshot(remote)}]);if(recoveryRaw!==null)next.archivedProgress=progress.appendArchives(next.archivedProgress,[{importedFrom:'recovery',savedAt:new Date().toISOString(),raw:recoveryRaw}]);next.revision=(remote.revision||0)+1;next.generation=(remote.generation||0)+1;next.updatedAt=new Date().toISOString();}
  else if(raw===null&&base.revision>0){storageError='Browser progress was removed in another tab. Export this session before reloading.';toast(storageError);return false;}
  else if(remote.generation!==base.generation){storageError='Progress was replaced in another tab. Export this session before reloading.';toast(storageError);return false;}
  else next=progress.merge(base,state,remote);
  localStorage.setItem(STORAGE,JSON.stringify(next));applyState(next);base=progress.clone(next);
  if(replace){storageError='';recoveryRaw=null;}
  return true;
 }catch{toast('Browser storage unavailable: export your progress to back it up.');return false;}
}
window.addEventListener('storage',e=>{
 if(e.key!==STORAGE)return;
 if(e.newValue===null){storageError='Progress was removed in another tab. Export this session before reloading.';toast(storageError);return;}
 try{const incoming=migrate(JSON.parse(e.newValue));if(storageError)return;if(incoming.generation!==base.generation){storageError='Progress was replaced in another tab. Export this session before reloading.';toast(storageError);return;}
  // Do not replace a focused note or a live lab; the next save reconciles
  // against fresh storage using the unchanged last-written base.
  if(document.activeElement?.matches('[data-note]')||location.hash.startsWith('#/week/'))return;
  if(progress.equal(state,base)){applyState(incoming);base=progress.clone(incoming);}
 }catch{recordRecovery(e.newValue,'Progress in another tab is unreadable. Saving is paused.');toast(storageError);}
});
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),4500)}
function done(w,d){return state.completed.includes(`${w}-${d}`)}
function isUnlocked(w,d=0){if(w===1&&d===0)return true;return d===0?done(w-1,3):done(w,d-1)}
function weekCount(w){return [0,1,2,3].filter(d=>done(w,d)).length}
function nextLesson(){for(let w=1;w<=36;w++)for(let d=0;d<4;d++)if(!done(w,d)&&isUnlocked(w,d))return{w,d};return null}
function score(w){return Number(state.quizScores[w]||0)}
function attemptCount(w){return Number(state.quizAttempts[w]||0)}
function quizStatus(w){return score(w)>=80?'passed':state.skippedAssessments[w]?'skipped':attemptCount(w)?'needs review':done(w,2)?'ready':'locked'}
function safeNum(n,def,min,max){n=Number(n);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):def}
function changeTheme(theme){state.ui.theme=theme==='light'?'light':'dark';document.body.dataset.theme=state.ui.theme;save()}
function setSidebar(){
 if(innerWidth<=790){document.body.classList.remove('sidebar-compact');syncCoursePanel();return;}
 const w=state.ui.collapsed?76:safeNum(state.ui.sidebarWidth,282,228,426);
 document.documentElement.style.setProperty('--side-width',w+'px');
 document.body.classList.toggle('sidebar-compact',!!state.ui.collapsed);
 syncCoursePanel();
}
function syncCoursePanel(){
 const panel=document.querySelector('#coursesPanel'),toggle=document.querySelector('#coursesToggle');
 if(!panel||!toggle)return;
 const show=!!state.ui.courseDrawerOpen&&!document.body.classList.contains('sidebar-compact');
 panel.hidden=!show;toggle.classList.toggle('active',show);
 toggle.setAttribute('aria-expanded',String(show));
 toggle.setAttribute('aria-label',show?'Collapse Courses and Lessons':'Expand Courses and Lessons');
}
function toggleCourses(){
 if(innerWidth>790&&state.ui.collapsed){state.ui.collapsed=false;state.ui.sidebarWidth=282;state.ui.courseDrawerOpen=true;}
 else state.ui.courseDrawerOpen=!state.ui.courseDrawerOpen;
 save();setSidebar();
 if(document.body.classList.contains('mobile-open'))document.querySelector('#coursesToggle').scrollIntoView({block:'nearest'});
}
function mobileClose(){document.body.classList.remove('mobile-open');document.querySelector('#mobileShade').hidden=true}
function mobileToggle(){const open=document.body.classList.toggle('mobile-open');document.querySelector('#mobileShade').hidden=!open}
function main(html,title,section){ if(innerWidth<=790)mobileClose();document.body.classList.toggle('page-lesson',location.hash.startsWith('#/week/'));document.body.classList.toggle('page-quiz',location.hash.startsWith('#/quiz/'));document.querySelector('#mainContent').innerHTML=(storageError?'<div role="alert" class="banner-note"><b>'+esc(storageError)+'</b> <button class="btn small" data-action="recovery">Export recovery data</button> <button class="btn small secondary" data-action="import">Import backup</button></div>':'')+html;document.querySelector('#breadcrumbHere').textContent=title||'Dashboard';document.querySelectorAll('[data-section]').forEach(a=>a.classList.toggle('active',a.dataset.section===section));document.querySelector('#profileDisplayName').textContent=state.profile.name||'Learner';document.querySelector('#profileMenu').hidden=true;document.querySelector('#profileButton').setAttribute('aria-expanded','false');renderCourseworkOutline();updateProfessorUI();populateVoices();}
function header(eyebrow,title,intro,right=''){return `<div class="page-head"><div><span class="eyebrow">${esc(eyebrow)}</span><h1 class="page-title">${esc(title)}</h1><p class="intro">${esc(intro)}</p></div>${right}</div>`}
function btn(label,go,extra=''){return `<button type="button" class="btn ${extra}" data-go="${esc(go)}">${esc(label)} <span aria-hidden="true">↗</span></button>`}
function metric(label,value,symbol){return `<div class="metric"><span class="metric-symbol">${symbol}</span><strong>${esc(value)}</strong><span class="metric-label">${esc(label)}</span></div>`}
function card(w){let n=weekCount(w.week),locked=!isUnlocked(w.week,0),pass=score(w.week)>=80;return `<button class="week-card${locked?' locked':''}" type="button" data-open-week="${w.week}" aria-label="${locked?'Locked: ':''}Week ${w.week}: ${esc(w.title)}" title="${locked?'Complete the prior week to unlock':'Open course'}"><div class="card-top"><span class="week-tag">WEEK ${String(w.week).padStart(2,'0')} · COURSE ${w.month}</span><span class="lock-symbol" aria-hidden="true">${locked?'🔒':n===4?'✓':'↗'}</span></div><h3>${esc(w.title)}</h3><p>${esc(w.learn.split(';')[0])}</p><div class="card-bottom"><div class="pills"><span class="pill ${locked?'gray':n===4?'green':''}">${locked?'LOCKED':n===4?'COMPLETE':n>0?'IN PROGRESS':'START'}</span>${pass?'<span class="pill green">QUIZ ✓</span>':state.skippedAssessments[w.week]?'<span class="pill gray">SKIPPED</span>':''}</div><span>${n}/4 · ${attemptCount(w.week)?score(w.week)+'% grade':'Not graded'}</span></div><div class="progress-line"><div style="width:${n*25}%"></div></div></button>`}
function allProjects(){return course.projects}
function renderCourseworkOutline(){
 const el=document.querySelector('#courseworkOutline');if(!el)return;
 const currentHash=location.hash||'#/dashboard';
 const match=currentHash.match(/#\/(?:week|quiz|guide)\/(\d+)/);
 const focused=Number(match?.[1]||nextLesson()?.w||1);
 const selectedDay=Number((currentHash.match(/\/session\/(\d+)/)||[])[1]);
 const monthOpen=Array.isArray(state.ui.expandedMonths)?state.ui.expandedMonths:[];
 const weekOpen=Array.isArray(state.ui.expandedWeeks)?state.ui.expandedWeeks:[];
 let out='';
 for(let m=1;m<=9;m++){
  const weeks=course.weeks.slice((m-1)*4,m*4);
  const count=weeks.reduce((sum,w)=>sum+weekCount(w.week),0);
  const isOpen=monthOpen.includes(m);
  out+=`<details class="outline-month course-section" data-month="${m}" ${isOpen?'open':''}>
   <summary class="month-summary"><span class="tree-caret" aria-hidden="true">›</span><span class="month-sequence">${String(m).padStart(2,'0')}</span><span class="month-titles"><b>${esc(course.monthTitles[m-1])}</b><small>${count}/16 lessons complete</small></span><span class="month-counter">${count===16?'✓':Math.round(count/16*100)+'%'}</span></summary>
   <div class="month-track"><div style="width:${count/16*100}%"></div></div>
   <div class="outline-weeks">`;
  for(const w of weeks){
   const wd=weekCount(w.week),wOpen=weekOpen.includes(w.week);
   out+=`<details class="outline-week" data-week="${w.week}" data-keywords="${esc((w.title+' '+w.learn+' '+w.lab+' '+w.assess).toLowerCase())}" ${wOpen?'open':''}>
    <summary class="week-summary"><span class="tree-caret" aria-hidden="true">›</span><span class="week-state ${wd===4?'finished':isUnlocked(w.week,0)?'available':'unavailable'}">${wd===4?'✓':isUnlocked(w.week,0)?'•':'🔒'}</span><span class="week-summary-txt"><b>Week ${String(w.week).padStart(2,'0')} · ${esc(w.title)}</b><small>${wd}/4 lessons · ${score(w.week)>=80?'Assessment passed':quizStatus(w.week)==='skipped'?'Assessment skipped':'4/5 to pass'}</small></span></summary>
    <div class="week-children">`;
   days.forEach((name,d)=>{
    const finished=done(w.week,d),unlocked=isUnlocked(w.week,d),isSelected=w.week===focused&&currentHash.includes(`/week/${w.week}/session/${d}`);
    out+=`<a class="tree-lesson ${isSelected?'current':''} ${finished?'finished':''} ${unlocked?'':'locked'}" href="#/week/${w.week}/session/${d}" ${isSelected?'aria-current="page"':''} title="${unlocked?'Open lesson':'Complete prior lessons to unlock'}"><span class="tree-status">${finished?'✓':unlocked?'○':'🔒'}</span><span class="tree-name">${esc(w.lessons[d].term)}</span>${isSelected?'<span class="active-pin">NOW</span>':''}</a>`;
   });
   const quizCurrent=currentHash===`#/quiz/${w.week}`;
   out+=`<a href="#/quiz/${w.week}" class="tree-lesson tree-assessment ${quizCurrent?'current':''} ${score(w.week)>=80?'finished':''}" ${quizCurrent?'aria-current="page"':''} title="Assessments can be previewed when locked"><span class="tree-status">${score(w.week)>=80?'✓':quizStatus(w.week)==='locked'?'🔒':'◇'}</span><span class="tree-name">Weekly assessment</span><span class="tree-grade">${attemptCount(w.week)?score(w.week)+'%':'5 Q'}</span></a>
    </div></details>`;
  }
  out+='</div></details>';
 }
 el.innerHTML=out;
 const complete=state.completed.length;
 const tracker=document.querySelector('#courseOutlineCompleted');if(tracker)tracker.textContent=`${complete} of 144 lessons`;
 const track=document.querySelector('#courseOutlineTrack');if(track)track.style.width=`${complete/144*100}%`;
 filterOutline();
 const active=el.querySelector('[aria-current="page"]');if(active&&currentHash.startsWith('#/week/')){const panel=el.closest('.sidebar');if(panel&&!document.body.classList.contains('sidebar-compact'))requestAnimationFrame(()=>{if(panel.scrollTop>0&&active.getBoundingClientRect().bottom>innerHeight-95)active.scrollIntoView({block:'nearest'});});}
}
function filterOutline(){
 const q=(document.querySelector('#courseOutlineSearch')?.value||'').toLowerCase().trim();
 document.querySelectorAll('#courseworkOutline .outline-month').forEach(month=>{
  let visible=0;
  month.querySelectorAll('.outline-week').forEach(week=>{
   const hit=!q||week.dataset.keywords.includes(q)||week.textContent.toLowerCase().includes(q)||('week '+week.dataset.week).includes(q);
   week.hidden=!hit;if(hit)visible++;
   if(q&&hit){week.open=true;}
  });
  month.hidden=visible===0;if(q&&visible)month.open=true;
 });
 const clear=document.querySelector('#outlineClear');if(clear)clear.hidden=!q;
}
function updateProfessorUI(){const selected=location.hash.match(/#\/week\/(\d+)\/session\/(\d+)/);let next=nextLesson(),w=selected?Number(selected[1]):(next?.w||1),d=selected?Number(selected[2]):(next?.d||0),unit=course.weeks[w-1],prof=instructor(w);document.querySelector('#professorCurrentName').textContent=prof.name;document.querySelector('#professorCurrentField').textContent=prof.field;document.querySelector('#professorCurrentTopic').textContent=unit?`Course ${unit.month} · Week ${w} · ${unit.lessons[d].term}. Play the narrated explanation, then complete two practice checks.`:'Open a lesson to begin.';if(!selected&&unit)activeNarration=voiceScript(unit,d);}
function projectCard(p){const n=Object.values(state.projectChecks[p.id]||{}).filter(Boolean).length;return `<div class="project-card"><div class="card-top"><span class="week-tag">PORTFOLIO PROJECT ${p.id}</span><span class="pill ${state.projects[p.id]?'green':'gray'}">${state.projects[p.id]?'COMPLETE':'WEEKS '+esc(p.weeks)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="muted" style="font-size:11px">${n}/${p.deliverables.length} deliverables · ${esc(p.weeks)}</span><div class="project-progress"><div style="width:${Math.round(n/p.deliverables.length*100)}%"></div></div><div class="action-row">${btn('Open project','#/project/'+p.id,'small secondary')}</div></div>`}
function dashboard(){const c=state.completed.length,completeWeeks=course.weeks.filter(w=>weekCount(w.week)===4).length,passed=Object.values(state.quizScores).filter(x=>x>=80).length,proj=Object.values(state.projects).filter(Boolean).length,n=nextLesson();let cards=course.weeks.filter(w=>w.week>=((n?.w||36)-1)&&w.week<=((n?.w||36)+1)).slice(0,3);const monthBlocks=course.monthTitles.map((t,i)=>{let count=course.weeks.slice(i*4,i*4+4).reduce((a,w)=>a+weekCount(w.week),0);return `<div class="month-block ${count===16?'passed':count>0||n?.w>i*4&&n?.w<=i*4+4?'current':''}" title="Course ${i+1}: ${esc(t)}"><b>C${i+1}</b><i></i></div>`}).join('');
const h=`<section class="hero"><div class="hero-main"><span class="hero-kicker">YOUR CYBERSECURITY JOURNEY</span><h1>Engineer the skills.<br><em>Own the future.</em></h1><p>Nine project-driven courses: two beginner foundations and seven connected projects covering enterprise networks, SOC, authorized testing, cloud, AI/Python, MASS, and consulting.</p><div class="hero-actions">${n?btn(c===0?'START LEARNING':'CONTINUE LEARNING',`#/week/${n.w}/session/${n.d}`):btn('REVIEW COURSE','#/roadmap')}${btn('FULL ROADMAP','#/roadmap','secondary')}</div></div><div class="hero-overview"><div class="ring" style="--progress:${c/144*100}%"><div class="ring-inside"><strong>${Math.round(c/144*100)}%</strong><small>COMPLETED</small></div></div><h3>Your learning progress</h3><p>Keep your momentum going. Every completed class is a step toward a stronger portfolio.</p><div class="tiny-metrics"><span><strong>${c}</strong><small>of 144 lessons</small></span><span><strong>${completeWeeks}</strong><small>of 36 weeks</small></span><span><strong>${proj}</strong><small>of 7 projects</small></span></div></div></section>
<div class="metrics">${metric('Courses',9,'▤')}${metric('Study sessions completed',`${c} / 144`,'✺')}${metric('Weekly quizzes passed',`${passed} / 36`,'◇')}${metric('Estimated study hours',`${c*5} / 720`,'↗')}</div>
<div class="section-heading"><h2>Continue your learning</h2><a href="#/roadmap">View all 36 weeks ↗</a></div><div class="course-grid">${cards.map(card).join('')}</div><div class="section-heading"><h2>Your nine-month roadmap</h2><a href="#/roadmap">Explore curriculum ↗</a></div><div class="panel"><div class="month-strip">${monthBlocks}</div><p class="mini-note">9 courses · Tuesday–Friday · 5 hours of planned study per session · Sequential unlocks</p></div>
<div class="section-heading"><h2>Academy essentials</h2><a href="#/resources">Learning resources ↗</a></div><div class="split-layout"><div class="panel"><h3>What you'll build</h3>${course.projects.slice(0,4).map(p=>`<div class="activity-row"><span class="activity-icon">⬡</span><div><b>${esc(p.title)}</b><small>Project ${p.id} · Weeks ${esc(p.weeks)}</small></div><a class="activity-right" href="#/project/${p.id}">Open ↗</a></div>`).join('')}</div><div class="panel"><h3>Learning model</h3><p class="subhead">Each week moves from knowledge to documented, defensible experience.</p><div class="activity-row"><span class="activity-icon">1</span><div><b>Tuesday · Learn</b><small>Core theory + test preparation</small></div></div><div class="activity-row"><span class="activity-icon">2</span><div><b>Wednesday · Lab</b><small>Safe, reproducible exercise</small></div></div><div class="activity-row"><span class="activity-icon">3</span><div><b>Thursday · Apply</b><small>Scripts, cloud and decisions</small></div></div><div class="activity-row"><span class="activity-icon">4</span><div><b>Friday · Lead + Quiz</b><small>Business report + 80% quiz target</small></div></div></div></div>`;
main(h,'Dashboard','dashboard');if(legacyNotice){toast(legacyNotice);legacyNotice=''}}
function roadmap(){let filtered=course.weeks.filter(w=>`${w.title} ${w.learn} ${w.lab} ${w.month}`.toLowerCase().includes(searchTerm.toLowerCase())&&(monthFilter==='all'||w.month===Number(monthFilter))&&(focusFilter==='all'||focusFilter==='available'&&isUnlocked(w.week)||focusFilter==='done'&&weekCount(w.week)===4||focusFilter==='locked'&&!isUnlocked(w.week)));const grouped={};for(const item of filtered)(grouped[item.month]??=[]).push(item);const filterOptions='<option value="all">All nine courses</option>'+course.monthTitles.map((m,i)=>`<option value="${i+1}" ${monthFilter===String(i+1)?'selected':''}>Course ${i+1}: ${esc(m)}</option>`).join('');const h=header('COURSE LIBRARY','My learning','Nine courses · 36 weeks, 144 guided learning sessions, 36 graded weekly assessments and seven required portfolio projects. Complete lessons in order to unlock the next steps.',`<span class="pill">9 courses + 7 projects</span>`)+`<div class="toolbar"><input class="search-input" id="courseSearch" aria-label="Search course" placeholder="Search lessons, skills, labs…" value="${esc(searchTerm)}"><select id="monthFilter" class="select" aria-label="Filter month">${filterOptions}</select><select id="focusFilter" class="select" aria-label="Filter completion"><option value="all" ${focusFilter==='all'?'selected':''}>All courses</option><option value="available" ${focusFilter==='available'?'selected':''}>Unlocked</option><option value="done" ${focusFilter==='done'?'selected':''}>Complete</option><option value="locked" ${focusFilter==='locked'?'selected':''}>Locked</option></select></div>`+(filtered.length?Object.entries(grouped).map(([m,ws])=>`<div class="month-header"><h2>Course ${m} <span class="muted">/ ${esc(course.monthTitles[Number(m)-1])}</span></h2><small>${ws.length} weeks</small></div><div class="course-grid">${ws.map(card).join('')}</div>`).join(''):'<div class="empty-state">No courses match this filter. Try another search.</div>')+`<div class="section-heading"><h2>Additional learning units</h2></div><div class="course-grid">${allProjects().map(projectCard).join('')}<div class="project-card"><span class="week-tag">LEARNING SUPPORT</span><h3>Orientation & setup</h3><p>Device setup, study strategy, authorized lab rules and safe evidence organization.</p>${btn('Open orientation','#/resources','small secondary')}</div><div class="project-card"><span class="week-tag">CAREER HUB</span><h3>Certification & career planning</h3><p>Security+, SC-200, project management and an evidence-first hiring strategy.</p>${btn('Open certifications','#/certifications','small secondary')}</div></div>`;main(h,'My learning','roadmap');document.querySelector('#courseSearch')?.addEventListener('input',e=>{const start=e.target.selectionStart;searchTerm=e.target.value;roadmap();const field=document.querySelector('#courseSearch');field.focus();field.setSelectionRange(start,start)});document.querySelector('#monthFilter')?.addEventListener('change',e=>{monthFilter=e.target.value;roadmap()});document.querySelector('#focusFilter')?.addEventListener('change',e=>{focusFilter=e.target.value;roadmap()})}
function instructor(w){return w<=8?{name:'Professor Go',field:'Beginner foundations, programming and safe labs',face:'◉'}:w<=20?{name:'Professor Morgan',field:'Architecture, SOC and ethical security testing',face:'◎'}:w<=32?{name:'Professor Ellis',field:'Cloud engineering, Python, AI and MASS',face:'✺'}:{name:'Professor Avery',field:'Governance, consulting and executive leadership',face:'⬡'}}
function lessonInfo(w,d){
 const lesson=w.lessons[d];
 return {heading:lesson.title,eyebrow:`COURSE ${w.month} · WEEK ${w.week} · LESSON ${d+1}`,
   title:lesson.term,body:lesson.definition,challenge:lesson.scenario,
   secondary:lesson.why,list:lesson.demo,lesson};
}
function voiceScript(w,d){
 const l=w.lessons[d],teacher=instructor(w.week);
 return `${teacher.name} here. Welcome to Course ${w.month}, Week ${w.week}, lesson ${d+1}: ${l.term}. `+
 `First, the meaning. ${l.definition}. Why it matters. ${l.why}. Here's an everyday example. ${l.analogy}. `+
 `Now consider our fictional company, Apex Global Logistics. ${l.scenario}. `+
 `Follow these beginner steps. ${l.demo.join('. ')}. `+
 `Your expected result is ${l.expected}. If something goes wrong, ${l.troubleshooting}. `+
 `Check your understanding with the two questions inside this lesson. Your project action is: ${l.projectStep}. `+
 `Finally, document your results. Do not use systems or data you are not authorized to test.`;
}
function voicePanel(w,d){let t=instructor(w.week);return `<section class="voice-card"><div class="voice-head"><div class="voice-avatar" aria-hidden="true">${t.face}</div><div><h3>AI Professor · Audio Tutor</h3><small>${esc(t.name)} · guided course narration</small></div></div><p>${esc(t.field)}<br>Listen to this session while studying or reviewing your notes.</p><label for="voiceChoice" class="form-label">Available device voices</label><select id="voiceChoice" class="voice-select"><option>Device default voice</option></select><div class="voice-controls"><button id="voicePlay" class="btn small">▶ Play</button><button id="voicePause" class="btn small secondary">⏸ Pause</button><button id="voiceStop" class="btn small ghost">■ Stop</button></div><div class="voice-speed"><span>Speed</span><input type="range" id="voiceRate" min="0.7" max="1.55" step="0.05" value="1"><span id="voiceRateLabel">1.00×</span></div><button id="voiceCopy" class="text-action" style="margin-top:15px">Copy this narration script ↗</button><p class="voice-note">Uses your browser’s built-in speech voice, not a prerecorded human video or live AI service. Voice options depend on device and browser.</p></section>`}
let practiceKey=null,practiceAnswers={};
function miniAnswers(w,d){return practiceKey===`${w}-${d}`?practiceAnswers:(state.miniPassed[`${w}-${d}`]||{});}
function miniComplete(w,d){const x=miniAnswers(w,d);return !!x[0]&&!!x[1]}
function miniBlock(w,d,i,q){const passed=!!miniAnswers(w,d)[i];return `<section class="micro-check" id="mini-${w}-${d}-${i}" data-mini-wrap="${w}-${d}-${i}">
 <div class="micro-top"><span class="micro-icon">${passed?'✓':'?'}</span><div><b>Knowledge check ${i+1} of 2</b><small>Practice question · instant feedback · no grade penalty</small></div><span class="pill ${passed?'green':'gray'} micro-status">${passed?'MASTERED':'TRY IT'}</span></div>
 <p>${esc(q.question)}</p><div class="micro-choices">${q.choices.map((answer,j)=>`<button type="button" data-mini-answer="${w}-${d}-${i}-${j}" class="micro-choice" ${passed?'disabled':''}>${esc(answer)}</button>`).join('')}</div>
 <p class="micro-feedback" role="status" aria-live="polite">${passed?'✓ You have answered this check correctly.':''}</p></section>`}
function lesson(wno,d){const w=course.weeks[wno-1];if(!w){location.hash='#/roadmap';return}
 if(!isUnlocked(wno,d)){const n=nextLesson();main(header('LESSON LOCKED','Finish the previous lesson','This lesson is not unlocked yet.')+`<div class="panel">${n?btn('Continue available lesson',`#/week/${n.w}/session/${n.d}`):btn('View courses','#/mobile')} ${btn('Back to course',`#/mobile/${w.month}`,'secondary')}</div>`,'Locked lesson','mobile');return}
 const inf=lessonInfo(w,d),l=inf.lesson,completed=done(wno,d),skipped=!!state.skippedAssessments[wno],success=score(wno)>=80;
 const checks=state.checks[`${wno}-${d}`]||{};
 const prev=wno===1&&d===0?'#/roadmap':d===0?`#/week/${wno-1}/session/3`:`#/week/${wno}/session/${d-1}`;
 const next=d===3?(wno===36?'#/dashboard':`#/week/${wno+1}/session/0`):`#/week/${wno}/session/${d+1}`;
 const demo=l.demo.map((x,i)=>`<label class="check-item"><input type="checkbox" data-check="${wno}-${d}-${i}" ${checks[i]?'checked':''}><span>${esc(x)}</span></label>`).join('');
 const courseInfo=course.courses[w.month-1];
 const practicing=practiceKey===`${wno}-${d}`;
 const title=`${l.term}`;
 const outline=days.map((name,i)=>`<button class="outline-session ${i===d?'active':''} ${done(wno,i)?'done':''}" data-open-session="${wno}-${i}" type="button"><span>${done(wno,i)?'✓':isUnlocked(wno,i)?i+1:'🔒'}</span><div><b>${esc(w.lessons[i].term)}</b><small>${done(wno,i)?'Complete':i===d?'Reading now':isUnlocked(wno,i)?'Available':'Locked'}</small></div></button>`).join('');
 const flow=days.map((name,i)=>`<button class="flow-step ${i===d?'current':''} ${done(wno,i)?'finished':''} ${isUnlocked(wno,i)?'':'locked'}" type="button" data-open-session="${wno}-${i}"><span>${done(wno,i)?'✓':i+1}</span><b>${esc(name)}</b></button>`).join('');
 const html=`<a class="backlink" href="#/roadmap">← All nine courses</a> <a class="backlink" href="#/mobile/${w.month}">Mobile School ↗</a>
 <div class="reader-heading"><span class="eyebrow">COURSE ${w.month} · WEEK ${wno} · LESSON ${d+1} / 4</span><h1>${esc(title)}</h1><p>${esc(courseInfo.title)} · ${esc(w.title)}</p>
 <div class="reader-badges"><span class="pill">BEGINNER-FIRST</span><span class="pill">PROJECT-BASED</span><span class="pill ${completed?'green':'gray'}">${completed?'✓ LESSON COMPLETE':'IN PROGRESS'}</span><span class="pill">WEEKLY GRADE: ${attemptCount(wno)?score(wno)+'%':'—'}</span></div></div>
 ${practicing?`<div class="banner-note"><b>Practice mode</b> — repeat the knowledge checks without changing your completed lesson or grade. Notes and lab evidence still save normally. ${btn('Exit practice',`#/week/${wno}/session/${d}`,'small secondary')}</div>`:completed?btn('Restart knowledge checks',`#/week/${wno}/session/${d}/practice`,'small secondary'):''}
 <div class="lesson-flow">${flow}<button data-open-quiz="${wno}" type="button" class="flow-step flow-assessment ${success?'finished':''}"><span>${success?'✓':'◇'}</span><b>Assessment</b></button></div>
 <div class="course-reader"><aside class="reader-outline"><div class="reader-outline-title">THIS WEEK'S LESSONS</div><p class="mini-note">${esc(w.title)}</p>${outline}<button type="button" data-open-quiz="${wno}" class="outline-session quiz-outline"><span>${success?'✓':'◇'}</span><div><b>Weekly assessment</b><small>5 questions · 4/5 to pass</small></div></button><div class="reader-outline-note">Short knowledge checks appear inside each lesson. You must get both correct to finish that lesson.</div></aside>
 <div class="reader-article"><section class="lesson-card reader-paper beginner-lesson"><span class="eyebrow">01 / UNDERSTAND IT</span><h2>${esc(l.term)}</h2><p class="reading-lede">${esc(l.definition)}</p>
 <h3>Why does this matter?</h3><p>${esc(l.why)}</p><div class="teaching-example"><b>Everyday example</b><p>${esc(l.analogy)}</p></div>
 ${miniBlock(wno,d,0,l.knowledgeChecks[0])}
 <div class="reader-divider"></div><span class="eyebrow">02 / SEE IT AT WORK</span><h3>Apex Global Logistics example</h3><div class="reader-scenario">${esc(l.scenario)}</div>
 <p>The objective is to identify the control or practice, explain why it would help, and describe how you could verify the outcome without touching a real company's systems.</p>
 <span class="eyebrow">03 / GUIDED DEMONSTRATION</span><h3>Follow these steps</h3><p>Check each action as you complete it. Use only synthetic materials and your own/authorized training environment.</p>
 <div class="check-list">${demo}</div><div id="guidedLabMount"></div><div class="teaching-example"><b>What success looks like</b><p>${esc(l.expected)}</p></div>
 <h3>If you get stuck</h3><p>${esc(l.troubleshooting)}</p>
 ${miniBlock(wno,d,1,l.knowledgeChecks[1])}
 <div class="reader-divider"></div><span class="eyebrow">04 / ADD IT TO YOUR PROJECT</span><h3>Build something from this lesson</h3><p><b>Project action:</b> ${esc(l.projectStep)}.</p><p><b>Weekly milestone:</b> ${esc(w.lab)}</p><p><b>Evidence to save:</b> ${esc(w.deliver)}</p>
 <div id="cyberHelpMount"></div><div class="lesson-notes"><h3>Your private notes & evidence</h3><textarea class="notes-area" id="lessonNotes" data-note="${wno}-${d}" placeholder="What did you learn? What did you test? What result did you actually see?">${esc(state.notes[`${wno}-${d}`]||'')}</textarea><p class="mini-note" id="noteSaved">Autosaved locally on this browser.</p></div>
 <div class="reading-bottom"><p class="mini-note" id="miniProgress">Knowledge checks ${Object.values(miniAnswers(wno,d)).filter(Boolean).length}/2 passed. ${completed?'This lesson has already been completed.':'Both must be correct before marking the lesson complete.'}</p>
 <div class="action-row">${btn('← Previous',prev,'small ghost')}${completed?btn('Next lesson →',next,'small'):`<button type="button" class="btn" data-complete="${wno}-${d}">✓ Complete lesson</button>`}
 ${d===3?btn('Take weekly assessment',`#/quiz/${wno}`,'small secondary'):''}</div></div></section></div>
 <aside class="reader-rail"><div class="panel"><span class="eyebrow">LEARNING PERFORMANCE</span><div class="grading-summary"><div><b>${attemptCount(wno)?score(wno)+'%':'—'}</b><small>best weekly grade</small></div><div><b>${weekCount(wno)}/4</b><small>sessions finished</small></div></div><p class="mini-note">Two mini-checks per lesson plus five graded weekly questions. No deadlines.</p>${btn('Preview assessment',`#/quiz/${wno}`,'small secondary')}</div>
 <div class="panel"><h3>Course project</h3><p class="subhead">${esc(courseInfo.deliverable)}</p>${courseInfo.projectId?btn('Open project',`#/project/${courseInfo.projectId}`,'small secondary'):btn('Course roadmap','#/roadmap','small secondary')}</div>
 <div class="panel"><h3>Professor Go · in header</h3><p class="subhead">Select the small professor icon at the top right for narrated guidance and playback controls.</p></div></aside></div>`;
 main(html,`${title}`,'roadmap');window.CyberLabs?.mount(wno,d,l,w,state.labProgress,save);activeNarration=voiceScript(w,d);updateProfessorUI();
}

function downloadBlob(text,name,type='application/json'){let blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
let currentQuizStep=0;
function setQuizStep(i){
 const form=document.querySelector('#quizForm');if(!form||form.classList.contains('graded'))return;
 currentQuizStep=Math.max(0,Math.min(4,Number(i)||0));
 form.querySelectorAll('.quiz-question').forEach((el,n)=>el.classList.toggle('active-question',n===currentQuizStep));
 document.querySelector('#quizStepCount').textContent=`QUESTION ${currentQuizStep+1} OF 5`;
 document.querySelectorAll('.quiz-dot').forEach((el,n)=>{el.classList.toggle('selected',n===currentQuizStep);el.classList.toggle('answered',!!form.querySelector(`input[name="q${n}"]:checked`));el.setAttribute('aria-current',n===currentQuizStep?'step':'false');});
 const prev=document.querySelector('#quizPrev'),next=document.querySelector('#quizNext');
 if(prev)prev.disabled=currentQuizStep===0;
 if(next)next.hidden=currentQuizStep===4;
 const submit=form.querySelector('.quiz-submit');if(submit)submit.hidden=currentQuizStep!==4;
}
function renderQuiz(wno){const w=course.weeks[wno-1];if(!w){location.hash='#/quizzes';return}const locked=!done(wno,2),passed=score(wno)>=80,skipped=!!state.skippedAssessments[wno];const qHtml=w.quiz.map((q,i)=>`<fieldset class="quiz-question" ${locked?'disabled':''}><legend>${i+1}. ${esc(q.question)}</legend>${q.choices.map((opt,j)=>`<label class="choice"><input type="radio" name="q${i}" value="${j}" required><span>${esc(opt)}</span></label>`).join('')}</fieldset>`).join('');const details=`<aside class="assessment-side panel"><span class="eyebrow">ASSESSMENT GUIDE</span><h3>Week ${wno} · ${esc(w.title)}</h3><p class="subhead">${esc(w.learn)}</p><div class="assessment-rule"><b>Passing grade</b><strong>4 / 5</strong><small>80% or higher</small></div><div class="assessment-rule"><b>Best recorded grade</b><strong>${attemptCount(wno)?score(wno)+'%':'—'}</strong><small>${attemptCount(wno)} attempt${attemptCount(wno)===1?'':'s'}</small></div><h3>What’s being tested?</h3><p class="subhead">${esc(w.assess)}</p><h3>Before you submit</h3><p class="subhead">You can review each question after submitting. The system grades all five, explains your answers and saves your highest score. No due date or completion deadline is assigned.</p><div class="action-row">${btn('Return to course',`#/week/${wno}/session/3`,'small ghost')}</div></aside>`;
main(`<a href="#/quizzes" class="backlink">← All assessments</a>${header('ASSESSMENT CENTER',`Week ${wno}: ${w.title}`,'Five graded practice questions. Review the learning objectives, submit for an immediate grade, or skip and come back later.')}<div class="assessment-banner ${locked?'preview':''}"><span class="assessment-status-symbol">${locked?'🔒':passed?'✓':skipped?'↷':'◇'}</span><div><b>${locked?'Locked assessment — preview available':passed?'Assessment passed':skipped?'Assessment previously skipped':'Assessment ready'}</b><p>${locked?'You can read every question, but answers are disabled until you complete this week’s first three sessions.':passed?`Best grade ${score(wno)}%. You can retake it to improve your understanding.`:skipped?'Skipped assessments remain ungraded unless you submit answers later.':'You need at least four correct answers out of five to pass. No deadline applies.'}</p></div></div><div class="assessment-layout"><section class="lesson-card assessment-paper"><div class="tag-row"><span class="pill">5 QUESTIONS</span><span class="pill">PASS = 4/5</span><span class="pill ${passed?'green':'gray'}">${attemptCount(wno)?'BEST '+score(wno)+'%':'NOT GRADED'}</span></div><h2>Knowledge check</h2><p>Choose the strongest answer for each scenario. All questions are original training questions and do not reproduce certification exams.</p><div class="quiz-mini-progress"><span id="quizStepCount">QUESTION 1 OF 5</span><div class="quiz-dots">${[0,1,2,3,4].map(i=>`<button type="button" data-quiz-jump="${i}" aria-label="Go to question ${i+1}" class="quiz-dot ${i===0?'selected':''}">${i+1}</button>`).join('')}</div></div><form id="quizForm" data-week="${wno}">${qHtml}<div class="quiz-page-actions"><button type="button" class="btn small ghost" id="quizPrev" data-quiz-prev>← Previous</button><button type="button" class="btn small secondary" id="quizNext" data-quiz-next>Next question →</button></div><div class="action-row quiz-submit" style="margin-top:22px">${locked?'<button type="button" class="btn secondary" disabled>🔒 Finish prerequisite lessons to answer</button><button class="btn ghost" type="button" disabled>Skip assessment (unlock first)</button>':`<button type="submit" class="btn">Submit & grade my assessment</button><button type="button" class="btn ghost" data-skip-assessment="${wno}">Skip assessment ↷</button>`}</div></form><div id="quizResult"></div>${locked?`<p class="mini-note">This is a read-only preview; answers and grading unlock after the first three sessions. <a href="#/week/${wno}/session/0">Go to this course →</a></p>`:''}</section>${details}</div>`,`Week ${wno} assessment`,'quizzes');setQuizStep(0);activeNarration=`${instructor(wno).name} here. This is the week ${wno} assessment in ${w.title}. There are five graded questions. Four of five correct is a pass. ${w.learn}. ${w.assess}. Take your time, review explanations, or skip and come back later.`;updateProfessorUI();}

function quizzes(){const pass=course.weeks.filter(w=>score(w.week)>=80).length,skips=course.weeks.filter(w=>state.skippedAssessments[w.week]&&score(w.week)<80).length;const filters=[['all','All assessments'],['ready','Available'],['todo','To do'],['passed','Completed'],['skipped','Skipped']];const units=course.weeks.filter(w=>quizFilter==='all'||quizFilter==='ready'&&done(w.week,2)||quizFilter==='passed'&&score(w.week)>=80||quizFilter==='skipped'&&state.skippedAssessments[w.week]&&score(w.week)<80||quizFilter==='todo'&&score(w.week)<80&&!state.skippedAssessments[w.week]);main(header('ASSESSMENT CENTER','Quizzes & graded assessments','Every assessment is clickable, even when locked. Earn at least 4/5 to pass or skip without receiving a grade. No assessment due dates.')+`<div class="metrics">${metric('Weekly assessments',36,'◇')}${metric('Questions available',180,'☷')}${metric('Passed',pass,'✓')}${metric('Skipped (ungraded)',skips,'↷')}</div><div class="filter-tabs" role="group" aria-label="Filter assessments">${filters.map(([key,title])=>`<button type="button" class="filter-pill ${quizFilter===key?'selected':''}" data-quiz-filter="${key}">${title}<span>${key==='passed'?pass:key==='skipped'?skips:key==='all'?36:units.length}</span></button>`).join('')}</div><div class="assessment-grid">${units.map(w=>{const status=quizStatus(w.week),locking=status==='locked',p=score(w.week);return `<button type="button" class="assessment-list-card ${locking?'preview':''}" data-open-quiz="${w.week}"><div class="card-top"><span class="week-tag">WEEK ${String(w.week).padStart(2,'0')} · COURSE ${w.month}</span><span class="lock-symbol">${locking?'🔒':p>=80?'✓':'◇'}</span></div><h3>${esc(w.title)}</h3><p>${esc(w.assess)}</p><div class="assessment-list-footer"><span class="pill ${p>=80?'green':'gray'}">${status.toUpperCase()}</span><span>${attemptCount(w.week)?p+'% best · '+attemptCount(w.week)+' attempts':'5 questions · 4/5 to pass'}</span></div><div class="card-access">${locking?'View locked preview ↗':'Open assessment ↗'}</div></button>`}).join('')}${units.length?'':'<div class="empty-state">There are no assessments in this category yet.</div>'}</div>`,'Assessments','quizzes')}

function labs(){main(header('LAB WORKBENCH','Hands-on labs','A guided, safe practice activity every week. Your Markdown lab guides are also included in the ZIP for offline access.')+`<div class="banner-note">Lab policy: only operate on your own devices, isolated demonstrations or resources with written authorization. Never deploy intentionally vulnerable environments onto public networks.</div><div class="course-grid">${course.weeks.map(w=>`<button class="week-card ${isUnlocked(w.week,1)?'':'locked'}" data-open-session="${w.week}-1"><div class="card-top"><span class="week-tag">LAB ${String(w.week).padStart(2,'0')} · COURSE ${w.month}</span><span class="lock-symbol">${isUnlocked(w.week,1)?'⌘':'🔒'}</span></div><h3>${esc(w.title)}</h3><p>${esc(w.lab)}</p><div class="card-bottom"><span class="pill ${done(w.week,1)?'green':isUnlocked(w.week,1)?'':'gray'}">${done(w.week,1)?'COMPLETE':isUnlocked(w.week,1)?'START LAB':'LOCKED'}</span><span>${isUnlocked(w.week,1)?'Open →':'Requires Tuesday'}</span></div></button>`).join('')}</div>`,'Labs','labs')}
function projectDetail(id){const p=course.projects.find(x=>x.id===id);if(!p){location.hash='#/projects';return}
 const ck=state.projectChecks[id]||{},checked=p.deliverables.filter((_,i)=>ck[i]).length;
 const courseInfo=course.courses[p.course-1];
 const html=`<a href="#/projects" class="backlink">← Portfolio projects</a>${header(`REQUIRED PROJECT ${id} · COURSE ${p.course}`,p.title,p.summary)}
 <div class="split-layout"><div class="lesson-main"><div class="lesson-card"><span class="eyebrow">PROJECT DELIVERABLES · TO DO LIST</span><h2>What you will build</h2><p>${esc(courseInfo.deliverable)}. You should be able to demonstrate each checked deliverable and explain the limits of the simulation.</p>
 <div class="banner-note">Never mark an unfinished deliverable complete just because you submitted a quiz. Only practice on equipment and applications you own or have explicit authorization to test.</div>
 <div class="check-list">${p.deliverables.map((x,i)=>`<label class="check-item"><input type="checkbox" data-project-check="${id}-${i}" ${ck[i]?'checked':''}><span>${esc(x)}</span></label>`).join('')}</div>
 <p class="mini-note">${checked}/${p.deliverables.length} requirements marked complete. Changes save locally.</p>
 <div class="action-row"><button class="btn" data-project-complete="${id}">${state.projects[id]?'✓ Project marked complete':'Mark project complete'}</button>${id===6?'<a class="btn secondary small" href="./materials/mas-private-communication/student-guide.md" download>↓ MASS training guide</a>':''}${btn('Projects overview','#/projects','small ghost')}</div></div>
 <div class="lesson-card"><h2>Project documentation</h2><textarea class="notes-area" data-note="project-${id}" placeholder="Link safe diagrams, code, tests, risk analysis, and management brief here. Do not include customer or employer data.">${esc(state.notes['project-'+id]||'')}</textarea><p class="mini-note">Private browser storage — export before switching devices.</p></div></div>
 <aside class="lesson-aside"><div class="panel"><h3>Delivery status</h3><div class="ring" style="--progress:${Math.round(checked/p.deliverables.length*100)}%"><div class="ring-inside"><strong>${Math.round(checked/p.deliverables.length*100)}%</strong><small>COMPLETE</small></div></div><p class="subhead">${esc(p.acceptance)}</p></div><div class="panel"><h3>Portfolio report format</h3><ul class="tip-list"><li>Problem and authorized scope</li><li>Design and implementation</li><li>Reproducible tests and evidence</li><li>Security limitations and risks</li><li>Executive decisions and next steps</li></ul></div></aside></div>`;
 main(html,`Project ${id}`,'projects');}
function projects(){const all=course.projects,doneReq=all.filter(p=>state.projects[p.id]).length;
 const tabs=[['all','All projects'],['required','Required projects'],['todo','To do'],['completed','Completed'],['mass','MASS project']];
 const visible=all.filter(p=>['all','required'].includes(projectFilter)||projectFilter==='todo'&&!state.projects[p.id]||projectFilter==='completed'&&state.projects[p.id]||projectFilter==='mass'&&p.id===6);
 main(header('PORTFOLIO STUDIO','Seven connected projects','Courses 3–9 each build one required project. Finish the secure enterprise foundation first; later projects reuse it.')+
 `<div class="metrics">${metric('Required projects','7','⬡')}${metric('Completed',doneReq,'✓')}${metric('To do',7-doneReq,'☑')}${metric('MASS prototype',state.projects[6]?'Complete':'To do','◈')}</div>
 <div class="filter-tabs" role="group" aria-label="Filter portfolio projects">${tabs.map(([key,label])=>`<button class="filter-pill ${projectFilter===key?'selected':''}" type="button" data-project-filter="${key}">${label}<span>${key==='completed'?doneReq:key==='todo'?7-doneReq:key==='mass'?1:7}</span></button>`).join('')}</div>
 <div class="course-grid">${visible.length?visible.map(projectCard).join(''):'<div class="empty-state">No projects match this view yet.</div>'}</div>
 <div class="banner-note"><b>Connected project ladder:</b> Enterprise network → SOC monitoring → authorized security testing / incident response → cloud controls → AI/Python automation → MASS messaging prototype → GRC & consulting board presentation.</div>`,'Projects','projects');}

function certifications(){
 const tracks=[
 ['CompTIA Security+','Foundations, controls, terminology and risk','Study the current public exam objectives and book only when practice and hands-on ability support readiness.','https://www.comptia.org/en-us/certifications/security/'],
 ['CompTIA CySA+','SOC analysis, detection and incident response','Use the synthetic SOC and investigation projects to develop skills; verify current exam details with CompTIA.','https://www.comptia.org/en-us/certifications/'],
 ['CompTIA PenTest+','Authorized testing and vulnerability management','Focus on scope, web testing in training labs, evidence and reporting.','https://www.comptia.org/en-us/certifications/'],
 ['Microsoft SC-200','Microsoft security operations and threat hunting','Study current Microsoft Learning paths; use the sample SOC data to understand analysis workflows.','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-200'],
 ['PMI CAPM','Project planning, stakeholder management and delivery','Verify qualifying hours, experience rules and exam outline from PMI before registration.','https://www.pmi.org/certifications/certified-associate-capm'],
 ['Advanced leadership domains','CISM / CISSP knowledge and long-term leadership preparation','Experience requirements apply to professional credentials. Do not represent study time as qualifying job experience.','https://www.isc2.org/certifications/cissp']
 ];
 main(header('CAREER ROADMAP','Certifications & career development','Use these pathways to plan practical experience and current exam preparation. A $120,000 consulting or management role is a long-term competitive goal, not a guaranteed salary.')+
 `<div class="course-grid">${tracks.map(([title,focus,description,url])=>`<div class="project-card"><div class="card-top"><span class="week-tag">OPTIONAL CREDENTIAL PATH</span></div><h3>${esc(title)}</h3><p><b>${esc(focus)}</b></p><p>${esc(description)}</p><div class="action-row"><a class="btn small secondary" target="_blank" rel="noopener noreferrer" href="${esc(url)}">Official issuer ↗</a></div></div>`).join('')}</div><div class="banner-note">Professional skills, references and verified employment experience matter. Passing in-site quizzes is practice only and does not award third-party certificates.</div>`,'Certifications','certifications');
}
function resources(){
 const rows=[
 ['START HERE','Your Gemini nine-course architecture','Your supplied DOCX is included inside the GitHub-ready ZIP. Four early lessons are more fully developed in that source; the site supplies independently authored extensions for the remaining sessions.','./materials/Gemini_Nine_Course_Architecture_Source.docx'],
 ['ETHICAL HACKING','Ryan Montgomery (0day) — PentesterLab interview','A public interview about learning why web vulnerabilities arise and building skills through structured practice.','https://pentesterlab.com/blog/interview-with-ryan-montgomery-aka-0day'],
 ['ETHICAL HACKING','Ryan Montgomery — verified GitHub profile','Public technical projects and research references. Do not run offensive tools outside authorized labs.','https://github.com/0dayctf'],
 ['GUIDED LABS','PortSwigger Web Security Academy','Free interactive web security lessons and legal training labs. Use their designated sandbox scope.','https://portswigger.net/web-security'],
 ['TESTING METHODS','OWASP Web Security Testing Guide','A reference for how to plan, perform and report responsible web security assessments.','https://owasp.org/projects/web-security-testing-guide'],
 ['GOVERNANCE','NIST Cybersecurity Framework 2.0','Six cybersecurity functions for governance, risk reduction and organizational security programs.','https://www.nist.gov/cyberframework'],
 ["DEFENDER'S MINDSET",'MITRE ATT&CK','An open knowledge base of adversary behaviors used for defensive analysis and detection planning.','https://attack.mitre.org/'],
 ['CLOUD LEARNING','Microsoft Learn','Official modules for cloud and Microsoft security operations topics.','https://learn.microsoft.com/en-us/training/'],
 ];
 main(header('RESEARCH LIBRARY','Study resources & Gray Hat knowledge base','Build a defender’s understanding of attack methods while keeping all exercises authorized, reproducible and within training scope.')+
 `<div class="banner-note"><b>Important:</b> Gray-hat testing may involve accessing systems without permission and can raise legal and ethical risks. Only test owned devices, explicitly authorized environments, or program-approved bug bounty scopes. Publishing findings or using a tool does not confer authorization.</div>
 <div class="course-grid">${rows.map(([cat,title,description,url])=>`<div class="project-card"><span class="week-tag">${esc(cat)}</span><h3>${esc(title)}</h3><p>${esc(description)}</p><div class="action-row"><a class="btn small secondary" href="${esc(url)}" ${url.startsWith('http')?'target="_blank" rel="noopener noreferrer"':'download'}>Open resource ↗</a></div></div>`).join('')}</div>`,'Resources','resources');
}
function gradebook(){const scores=course.weeks.filter(w=>attemptCount(w.week)),passes=course.weeks.filter(w=>score(w.week)>=80),completion=state.completed.length,projectsDone=course.projects.filter(p=>state.projects[p.id]).length;main(header('YOUR DEVELOPMENT','Grades & course progress','Your course grades, attempts, lesson progress, skipped assessments and portfolio status are tracked in this browser. None have a due date.')+`<div class="metrics">${metric('Lessons',completion+' / 144','▤')}${metric('Assessments passed',passes.length+' / 36','✓')}${metric('Assessments attempted',scores.length+' / 36','◇')}${metric('Required projects',projectsDone+' / 7','⬡')}</div><div class="panel"><h2>Course assessment gradebook</h2><div class="grade-table-wrap"><table class="grade-table"><thead><tr><th>Course</th><th>Status</th><th>Best grade</th><th>Attempts</th><th>Lessons</th><th></th></tr></thead><tbody>${course.weeks.map(w=>`<tr><td><b>W${String(w.week).padStart(2,'0')}</b> ${esc(w.title)}</td><td><span class="pill ${score(w.week)>=80?'green':'gray'}">${quizStatus(w.week).toUpperCase()}</span></td><td>${attemptCount(w.week)?score(w.week)+'%':'—'}</td><td>${attemptCount(w.week)}</td><td>${weekCount(w.week)} / 4</td><td><a href="#/quiz/${w.week}">View ↗</a></td></tr>`).join('')}</tbody></table></div></div><div class="action-row"><button class="btn secondary" data-action="export">↧ Export grades & progress</button>${btn('Portfolio projects','#/projects','small secondary')}</div><p class="mini-note">The site awards 80% or higher for a pass. Skipped assessments remain clearly marked; they are not automatically graded or passed. Data does not sync automatically across devices.</p>`,'My development','gradebook')}
function settings(){const name=state.profile.name||'Learner',theme=state.ui.theme||'dark';main(header('ACCOUNT & LEARNING DATA','Settings & backup','Manage your learner display name, themes, progress export/import and desktop sidebar width.')+`<div class="settings-grid"><div class="panel"><h3>Profile</h3><label class="form-label" for="displayName">Display name</label><input id="displayName" class="text-field" maxlength="50" value="${esc(name)}" placeholder="Your display name"><div class="action-row"><button id="saveName" class="btn small">Save profile</button></div><div class="setting-row"><div><b>Color appearance</b><small>Rich focus colors or a brighter reading mode.</small></div><select id="themeSelect" class="select"><option value="dark" ${theme==='dark'?'selected':''}>Night academy</option><option value="light" ${theme==='light'?'selected':''}>Light focus</option></select></div><div class="setting-row"><div><b>Resizable sidebar</b><small>On desktop, drag the sidebar's right edge; use its arrow to collapse.</small></div><button class="btn small secondary" data-action="resetSidebar">Reset width</button></div></div><div class="panel"><h3>Back up your progress</h3><p class="subhead">Notes, completed sessions, quiz grades and project checklists are stored inside this browser, not on GitHub or in ChatGPT. Download a backup before switching devices or clearing your browser.</p><div class="action-row"><button class="btn" data-action="export">↧ Export progress JSON</button><button class="btn secondary" data-action="import">↥ Import backup</button></div><div class="banner-note">To move progress from your MacBook to your phone: export the JSON file on your MacBook, transfer it privately, and import it here on your phone. GitHub Pages does not automatically sync progress.</div><p class="mini-note">Last local update: ${esc(new Date(state.updatedAt).toLocaleString())}</p></div><div class="panel"><h3>Program completion rules</h3><p class="subhead">144 sessions are unlocked sequentially. Friday requires a weekly quiz score of at least 80%. All seven projects require checked deliverables to count as complete.</p><div class="grading-summary"><div><b>30%</b><small>Labs and demonstrations</small></div><div><b>35%</b><small>Portfolio projects</small></div><div><b>20%</b><small>Quizzes and timed practice</small></div><div><b>15%</b><small>Management and career readiness</small></div></div></div><div class="panel"><h3>Previous curriculum archive</h3><p class="subhead">This rebuild does not treat completed lessons or grades from the former 36-week curriculum as passes in the new nine-course syllabus. The previous state is preserved privately inside the new export when detected. Export it before resetting browser data.</p><p class="mini-note">${state.archivedProgress.length?'Archived previous study history is available in exported JSON.':'No previous history archive detected.'}</p></div><div class="panel danger-zone"><h3>Reset learning history</h3><p class="subhead">This permanently clears locally saved lessons, notes, scores and project checklists for this browser. It does not affect backups you've exported.</p><button class="btn small ghost" data-action="reset">Reset all local progress</button></div></div>`,'Settings','settings')}
function guide(w){const x=course.weeks[w-1];if(!x){location.hash='#/labs';return}let url=`./materials/weekly-guides/week-${String(w).padStart(2,'0')}.md`;main(header('OFFLINE LAB MATERIAL',`Week ${w} guide`,x.lab)+`<div class="panel"><h3>${esc(x.title)}</h3><p class="subhead">Download the editable Markdown file to keep it with your project notes and lab evidence.</p><div class="action-row"><a class="btn" href="${url}" download>↓ Download Markdown guide</a>${btn('Back to lesson',`#/week/${w}/session/1`,'secondary')}</div><h3 style="margin-top:25px">Deliverable</h3><p class="subhead">${esc(x.deliver)}</p></div>`,'Weekly guide','labs')}

function mobileSchool(courseId){
 const selected=course.courses.find(c=>c.id===Number(courseId));
 const n=nextLesson(), total=course.weeks.reduce((sum,w)=>sum+w.lessons.length,0);
 const completed=course.weeks.reduce((sum,w)=>sum+weekCount(w.week),0);
 const courseLinks=course.courses.map(c=>{
  const weeks=course.weeks.filter(w=>w.week>=c.startWeek&&w.week<=c.endWeek);
  const doneCount=weeks.reduce((sum,w)=>sum+weekCount(w.week),0), count=weeks.reduce((sum,w)=>sum+w.lessons.length,0);
  return `<a class="mobile-course-card${selected?.id===c.id?' selected':''}" href="#/mobile/${c.id}" ${selected?.id===c.id?'aria-current="page"':''}><strong>Course ${c.id}: ${esc(c.title)}</strong><span>${doneCount} / ${count} lessons complete</span></a>`;
 }).join('');
 const sessions=selected?course.weeks.filter(w=>w.week>=selected.startWeek&&w.week<=selected.endWeek).map(w=>`<section class="panel mobile-week"><h3>Week ${w.week} · ${esc(w.title)}</h3><div class="mobile-session-list">${w.lessons.map((l,d)=>{
  const complete=done(w.week,d), available=isUnlocked(w.week,d), status=complete?'Completed':available?'Available':'Locked';
  const title=esc(l.title||l.term);
  return available?`<a class="mobile-session" href="#/week/${w.week}/session/${d}"><span><b>${title}</b><small>${status}</small></span><span class="mobile-session-action">${complete?'Review':'Open'} →</span></a>`:`<div class="mobile-session locked"><span><b>${title}</b><small>Locked · complete the previous lesson first</small></span><span class="mobile-session-action">🔒</span></div>`;
 }).join('')}</div></section>`).join(''):'';
 const nextTitle=n?esc(course.weeks[n.w-1].lessons[n.d].title):'All lessons completed';
 main(header('MOBILE SCHOOL','Mobile School','Choose a course, continue your next lesson, or review completed lessons without changing your grades.')+
 `<section class="panel mobile-school-continue"><div><h2>${nextTitle}</h2><p>${completed} of ${total} lessons completed</p></div>${n?btn('Continue learning',`#/week/${n.w}/session/${n.d}`):btn('Review courses','#/mobile/1')}</section>
 <section class="panel mobile-instructor-status"><h3>Claude instructor</h3><p>Integration pending. Your original lessons remain available while the secure instructor connection is being built.</p></section>
 <section class="mobile-school-catalog"><h2>Choose a course</h2><div class="mobile-course-list">${courseLinks}</div></section>
 ${selected?`<section class="mobile-school-lessons"><h2 tabindex="-1" id="selectedCourseHeading">Course ${selected.id}: ${esc(selected.title)}</h2>${sessions}</section>`:''}
 <div class="action-row">${btn('All assessments','#/quizzes','secondary')}${btn('Grades & progress','#/gradebook','secondary')}</div>`,'Mobile School','mobile');
}

function updateNav(){const hash=location.hash||'#/dashboard';let path=hash.replace(/^#\/?/,'').split('/').filter(Boolean);let view=path[0]||'dashboard',w=Number(path[1]),d=Number(path[3]);const requestedPractice=view==='week'&&path[4]==='practice'&&done(w,d)?`${w}-${d}`:null;if(requestedPractice!==practiceKey){practiceKey=requestedPractice;practiceAnswers={};}const nextTitle=view==='week'?`Week ${w}`:view;stopAudio();mobileClose();document.querySelector('#professorPopover').hidden=true;document.documentElement.scrollTop=0;switch(view){case 'dashboard':dashboard();break;case 'mobile':mobileSchool(w);if(w)requestAnimationFrame(()=>{const h=document.querySelector('#selectedCourseHeading');if(h){h.focus({preventScroll:true});h.scrollIntoView({block:'start'});}});break;case 'roadmap':roadmap();break;case 'week':lesson(w,Number.isInteger(d)&&d>=0&&d<4?d:0);break;case 'labs':labs();break;case 'quiz':renderQuiz(w);break;case 'quizzes':quizzes();break;case 'project':projectDetail(w);break;case 'projects':projects();break;case 'gradebook':gradebook();break;case 'certifications':certifications();break;case 'resources':resources();break;case 'settings':settings();break;case 'guide':guide(w);break;default:dashboard()}}
function completeLesson(w,d){if(!isUnlocked(w,d)){toast('This lesson is locked.');return}if(!miniComplete(w,d)){toast('Answer both knowledge checks correctly before completing this lesson.');return}if(d===3&&score(w)<80&&!state.skippedAssessments[w]){toast('Pass with 4/5 or choose Skip assessment to continue without a grade.');location.hash=`#/quiz/${w}`;return}if(!done(w,d)){state.completed.push(`${w}-${d}`);if(!save()){state.completed=state.completed.filter(id=>id!==`${w}-${d}`);return}}const next=d===3?(w<36?`#/week/${w+1}/session/0`:'#/dashboard'):`#/week/${w}/session/${d+1}`;toast('Lesson completed — automatically opening the next lesson.');location.hash=next;updateNav()}
function gradeQuiz(form){let w=Number(form.dataset.week),unit=course.weeks[w-1],correct=0,chosen=[];for(let i=0;i<5;i++){const checked=form.querySelector(`input[name="q${i}"]:checked`);if(!checked){toast('Please answer all five questions before submitting.');return}chosen.push(Number(checked.value));if(Number(checked.value)===unit.quiz[i].correct)correct++}let pct=correct*20;state.quizScores[w]=Math.max(score(w),pct);state.quizAttempts[w]=(Number(state.quizAttempts[w])||0)+1;state.quizHistory[w]??=[];state.quizHistory[w].push({correct,percentage:pct,answers:chosen});state.quizHistory[w]=state.quizHistory[w].slice(-30);if(pct>=80)delete state.skippedAssessments[w];save();const pass=pct>=80;let el=document.querySelector('#quizResult');el.innerHTML=`<div class="quiz-result ${pass?'pass':'fail'}"><b>${pass?'✓ Passed':'Keep practicing'} · ${correct}/5 correct (${pct}%)</b><p>${pass?'You earned the quiz pass. Return to Friday to mark the session complete.':'Review the explanations and try again. A score of 80% is needed to advance.'}</p><div class="action-row">${btn('Return to Friday',`#/week/${w}/session/3`,'small secondary')}<button class="btn small ghost" data-action="retake" data-week="${w}">Retry quiz</button></div></div>`;unit.quiz.forEach((q,i)=>{const node=form.querySelectorAll('.quiz-question')[i],labels=node.querySelectorAll('label');labels.forEach((l,j)=>{if(j===q.correct)l.classList.add('correct');else if(chosen[i]===j)l.classList.add('incorrect')});node.insertAdjacentHTML('beforeend',`<p class="quiz-explanation"><b>${chosen[i]===q.correct?'Correct':'Review:'}</b> ${esc(q.explanation)}</p>`)});form.classList.add('graded');document.querySelector('.quiz-mini-progress')?.classList.add('reviewing');form.querySelectorAll('input').forEach(inp=>inp.disabled=true);form.querySelector('button[type=submit]').disabled=true;el.scrollIntoView({behavior:'smooth',block:'nearest'});}
function exportState(){const data={app:'Cyber Course - Security Academy',exportedAt:new Date().toISOString(),curriculumVersion:course.version,state};downloadBlob(JSON.stringify(data,null,2),'cyber-course-progress-'+new Date().toISOString().slice(0,10)+'.json');toast('Progress backup downloaded. Keep it in a private folder.')}
function importFile(file){if(!file)return;const reader=new FileReader;reader.onload=()=>{try{
 const x=JSON.parse(reader.result);if(!x||typeof x!=='object'||!(x.state||x.completed||x.progress)){toast('This is not a compatible Cyber Course progress backup.');return;}
 const incompatible=x.curriculumVersion&&x.curriculumVersion!==course.version;
 if(incompatible){if(storageError){toast('Resolve the unreadable local progress first by importing a compatible backup.');return;}if(!confirm('Archive this older curriculum without changing your current coursework?'))return;
 state.archivedProgress=progress.appendArchives(state.archivedProgress,[{importedFrom:x.curriculumVersion,savedAt:new Date().toISOString(),raw:x}]);if(save()){toast('Older grades safely archived.');updateNav();}return;}
 const source=x.state??x;if(!('completed' in source)&&!('completedLessons' in source)&&!('lessonProgress' in source)&&!source.progress)throw Error('Missing completed lesson history');
 const next=migrate(x);
 if(!confirm('Replace current progress with this validated backup? The previous state will be preserved in the export archive.'))return;
 const before=progress.clone(state);applyState(next);if(!save(true)){applyState(before);return;}document.body.dataset.theme=state.ui.theme;setSidebar();updateNav();toast('Backup imported. Previous progress archived.');
 }catch(e){toast('Backup rejected: '+e.message);}};reader.readAsText(file)}
let voices=[];function populateVoices(){if(!('speechSynthesis'in window)){const sel=document.querySelector('#voiceChoice');if(sel)sel.innerHTML='<option>Speech is unavailable in this browser</option>';return}voices=speechSynthesis.getVoices();const sel=document.querySelector('#voiceChoice');if(!sel)return;const filtered=voices.map((v,i)=>({...v,realIndex:i})).filter(v=>v.lang?.startsWith('en'));const options=filtered.length?filtered:voices.map((v,i)=>({...v,realIndex:i}));sel.innerHTML='<option value="">System default voice</option>'+options.map(v=>`<option value="${v.realIndex}">${esc(v.name)} (${esc(v.lang)})</option>`).join('');const prefer=options.find(v=>/en-US/i.test(v.lang)&&/natural|samantha|google|daniel|alex/i.test(v.name))||options.find(v=>/en-US/i.test(v.lang));if(prefer)sel.value=String(prefer.realIndex)}
function stopAudio(){if('speechSynthesis'in window)speechSynthesis.cancel();audioChunks=[];audioIndex=0;speaking=false;paused=false}
function playChunk(){if(!speaking||audioIndex>=audioChunks.length){speaking=false;paused=false;return}let ut=new SpeechSynthesisUtterance(audioChunks[audioIndex++]);let picked=document.querySelector('#voiceChoice')?.value;if(picked!==undefined&&picked!==''&&voices[Number(picked)])ut.voice=voices[Number(picked)];ut.rate=safeNum(document.querySelector('#voiceRate')?.value,1,.7,1.55);ut.pitch=1;ut.onend=()=>{if(speaking)playChunk()};ut.onerror=e=>{if(e.error!=='interrupted'&&e.error!=='canceled'){speaking=false;toast('Audio playback could not continue in this browser.')}};speechSynthesis.speak(ut)}
function startAudio(){if(!('speechSynthesis'in window)){toast('Speech is not supported in this browser. Try Safari or Chrome with speech enabled.');return}if(paused){speechSynthesis.resume();paused=false;speaking=true;return}stopAudio();audioChunks=activeNarration.match(/.{1,175}(?:\s|$)/g)?.map(v=>v.trim()).filter(Boolean)||[activeNarration];audioIndex=0;speaking=true;playChunk()}
function pauseAudio(){if(!('speechSynthesis'in window))return;if(speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();paused=true}}
document.addEventListener('click',e=>{
 const summary=e.target.closest('#courseworkOutline summary');
 if(summary){const det=summary.parentElement;setTimeout(()=>{
  const month=det.classList.contains('outline-month');const key=month?'expandedMonths':'expandedWeeks';const val=Number(det.dataset[month?'month':'week']);
  let entries=Array.isArray(state.ui[key])?state.ui[key].slice():[];
  entries=entries.filter(v=>v!==val);if(det.open)entries.push(val);state.ui[key]=entries;save();
 },0);}
 const goto=e.target.closest('[data-quiz-jump]');if(goto){setQuizStep(Number(goto.dataset.quizJump));return;}
 if(e.target.closest('[data-quiz-prev]')){setQuizStep(currentQuizStep-1);return;}
 if(e.target.closest('[data-quiz-next]')){setQuizStep(currentQuizStep+1);return;}
});
document.querySelector('#courseOutlineSearch')?.addEventListener('input',filterOutline);
document.querySelector('#outlineClear')?.addEventListener('click',()=>{const x=document.querySelector('#courseOutlineSearch');x.value='';filterOutline();x.focus();});
document.addEventListener('click',e=>{
 const answer=e.target.closest('[data-mini-answer]');if(!answer)return;
 const [w,d,i,j]=answer.dataset.miniAnswer.split('-').map(Number);
 const l=course.weeks[w-1]?.lessons[d],q=l?.knowledgeChecks[i];if(!q)return;
 const key=`${w}-${d}`,wrap=document.querySelector(`[data-mini-wrap="${w}-${d}-${i}"]`);
 const correct=j===q.correct;
 if(correct){if(practiceKey===key){practiceAnswers[i]=true;}else{state.miniPassed[key]??={};state.miniPassed[key][i]=true;save();}}
 const choices=wrap?.querySelectorAll('.micro-choice')||[];
 choices.forEach((node,n)=>{node.classList.remove('is-wrong');if(n===q.correct&&correct)node.classList.add('is-correct');if(n===j&&!correct)node.classList.add('is-wrong');if(correct)node.disabled=true;});
 const feedback=wrap?.querySelector('.micro-feedback');
 if(feedback)feedback.textContent=(correct?'✓ Correct! ':'Not quite. Review the definition and try another answer. ')+q.explanation;
 const status=wrap?.querySelector('.micro-status');if(status&&correct){status.textContent='MASTERED';status.classList.add('green');}
 const progress=document.querySelector('#miniProgress');if(progress)progress.textContent=`Knowledge checks ${Object.values(miniAnswers(w,d)).filter(Boolean).length}/2 passed. ${miniComplete(w,d)?'You may finish the lesson.':'Both must be correct to finish.'}`;
});
document.addEventListener('click',e=>{let go=e.target.closest('[data-go]');if(go){location.hash=go.dataset.go;if(location.hash===go.dataset.go)updateNav();return}let wk=e.target.closest('[data-open-week]');if(wk){let w=Number(wk.dataset.openWeek);if(!isUnlocked(w,0)){toast(`Week ${w} is locked. Complete Week ${w-1} to unlock its lessons.`);return}let d=[0,1,2,3].find(d=>!done(w,d)&&isUnlocked(w,d));location.hash=`#/week/${w}/session/${d??0}`;updateNav();return}let ses=e.target.closest('[data-open-session]');if(ses){let [w,d]=ses.dataset.openSession.split('-').map(Number);if(!isUnlocked(w,d)){toast('Locked. Complete the prior lesson to continue.');return}location.hash=`#/week/${w}/session/${d}`;updateNav();return}let quiz=e.target.closest('[data-open-quiz]');if(quiz){let w=Number(quiz.dataset.openQuiz);location.hash=`#/quiz/${w}`;updateNav();return}let complete=e.target.closest('[data-complete]');if(complete){const [w,d]=complete.dataset.complete.split('-').map(Number);completeLesson(w,d);return}let proj=e.target.closest('[data-project-complete]');if(proj){let id=Number(proj.dataset.projectComplete),p=allProjects().find(p=>p.id===id),x=state.projectChecks[id]||{};if(p.deliverables.some((_,i)=>!x[i])){toast('Check every deliverable before completing the project.');return}state.projects[id]=!state.projects[id];save();projectDetail(id);toast(state.projects[id]?'Project marked complete.':'Project marked for review.');return}let pf=e.target.closest('[data-project-filter]');if(pf){projectFilter=pf.dataset.projectFilter;projects();return}let qf=e.target.closest('[data-quiz-filter]');if(qf){quizFilter=qf.dataset.quizFilter;quizzes();return}let skip=e.target.closest('[data-skip-assessment]');if(skip){const w=Number(skip.dataset.skipAssessment);if(!done(w,2)){toast('This assessment is a locked preview; complete earlier sessions before skipping.');return}if(score(w)>=80){toast('Already passed; no skip is necessary.');return}state.skippedAssessments[w]=true;save();toast('Assessment marked skipped — no grade awarded. You can return later.');location.hash=`#/week/${w}/session/3`;updateNav();return}let act=e.target.closest('[data-action]');if(act){const a=act.dataset.action;if(a==='export')exportState();if(a==='recovery'){downloadBlob(recoveryRaw??JSON.stringify(state,null,2),'schoolyard-recovery.json');}if(a==='import')document.querySelector('#importFile').click();if(a==='resetSidebar'){state.ui.sidebarWidth=338;state.ui.collapsed=false;save();setSidebar();toast('Sidebar width reset.')}if(a==='reset'){if(confirm('Delete ALL learning history and notes stored on this device? Export a backup first.')){const before=progress.clone(state);applyState(defaultState());if(save(true)){document.body.dataset.theme='dark';setSidebar();updateNav();toast('Local progress reset; previous progress archived.')}else applyState(before)}}if(a==='retake')renderQuiz(Number(act.dataset.week));return}});
document.addEventListener('change',e=>{if(e.target.matches('[data-check]')){const [w,d,i]=e.target.dataset.check.split('-');const id=`${w}-${d}`;state.checks[id]??={};state.checks[id][i]=e.target.checked;save()}if(e.target.matches('[data-project-check]')){const [p,i]=e.target.dataset.projectCheck.split('-');state.projectChecks[p]??={};state.projectChecks[p][i]=e.target.checked;state.projects[p]=false;save();const n=state.projectChecks[p];const current=Object.values(n).filter(Boolean).length;const note=e.target.closest('.lesson-card')?.querySelector('.mini-note');if(note)note.textContent=`${current}/${allProjects().find(x=>x.id===Number(p)).deliverables.length} deliverables checked. Checkboxes save automatically.`;}if(e.target.id==='themeSelect')changeTheme(e.target.value)});
document.addEventListener('input',e=>{if(e.target.matches('[data-note]')){state.notes[e.target.dataset.note]=e.target.value;const saved=save();const helper=document.querySelector('#noteSaved');if(helper)helper.textContent=saved?'Saved locally at '+new Date().toLocaleTimeString():'Not saved — export a backup before leaving.'}if(e.target.id==='voiceRate'){document.querySelector('#voiceRateLabel').textContent=Number(e.target.value).toFixed(2)+'×'}});
document.addEventListener('submit',e=>{if(e.target.id==='quizForm'){e.preventDefault();gradeQuiz(e.target)}});
document.querySelector('#menuButton').addEventListener('click',mobileToggle);document.querySelector('#mobileShade').addEventListener('click',mobileClose);
document.querySelector('#coursesToggle').addEventListener('click',toggleCourses);
const resizer=document.querySelector('#sidebarResizer');
let dragStartingWidth=0;
resizer.addEventListener('pointerdown',e=>{
 if(innerWidth<=790)return;
 sidebarDragging=true;
 dragStartingWidth=state.ui.collapsed?76:state.ui.sidebarWidth;
 resizer.setPointerCapture(e.pointerId);resizer.classList.add('dragging');e.preventDefault();
});
resizer.addEventListener('pointermove',e=>{
 if(!sidebarDragging)return;
 if(e.clientX<=193){state.ui.collapsed=true;}
 else {state.ui.collapsed=false;state.ui.sidebarWidth=safeNum(e.clientX,282,228,426);}
 setSidebar();
});
function endSidebarDrag(){if(!sidebarDragging)return;sidebarDragging=false;resizer.classList.remove('dragging');save();}
resizer.addEventListener('pointerup',endSidebarDrag);resizer.addEventListener('pointercancel',endSidebarDrag);
resizer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();let w=(state.ui.collapsed?76:state.ui.sidebarWidth)+(e.key==='ArrowRight'?24:-24);
  state.ui.collapsed=w<204;if(!state.ui.collapsed)state.ui.sidebarWidth=safeNum(w,282,228,426);
  save();setSidebar();
 }
});
window.addEventListener('resize',()=>{if(innerWidth>790)mobileClose();setSidebar()});
// Smart header: hides while moving down and reappears on upward scroll.
let lastScrollPosition=window.scrollY||0;
window.addEventListener('scroll',()=>{
 const y=window.scrollY||0,top=document.querySelector('.topbar');
 if(!top)return;
 if(document.body.classList.contains('mobile-open')||!document.querySelector('#profileMenu').hidden||!document.querySelector('#professorPopover').hidden||y<95){top.classList.remove('header-hidden');}
 else if(y>lastScrollPosition+5&&y>190){top.classList.add('header-hidden');}
 else if(y<lastScrollPosition-5){top.classList.remove('header-hidden');}
 lastScrollPosition=y;
},{passive:true});
document.querySelector('#profileButton').addEventListener('click',()=>{let p=document.querySelector('#profileMenu');p.hidden=!p.hidden;document.querySelector('#profileButton').setAttribute('aria-expanded',String(!p.hidden));document.querySelector('#professorPopover').hidden=true;document.querySelector('#professorButton').setAttribute('aria-expanded','false')});document.querySelector('#professorButton').addEventListener('click',()=>{const p=document.querySelector('#professorPopover');p.hidden=!p.hidden;document.querySelector('#professorButton').setAttribute('aria-expanded',String(!p.hidden));document.querySelector('#profileMenu').hidden=true;populateVoices()});document.querySelector('#professorClose').addEventListener('click',()=>{document.querySelector('#professorPopover').hidden=true;document.querySelector('#professorButton').setAttribute('aria-expanded','false')});document.addEventListener('click',e=>{if(!e.target.closest('.profile-wrap'))document.querySelector('#profileMenu').hidden=true;if(!e.target.closest('.professor-wrap'))document.querySelector('#professorPopover').hidden=true});document.querySelector('#topThemeButton').addEventListener('click',()=>{changeTheme(state.ui.theme==='dark'?'light':'dark');toast('Appearance changed.')});document.querySelector('#topSearchButton').addEventListener('click',()=>{location.hash='#/roadmap';updateNav();document.querySelector('#courseSearch')?.focus()});document.querySelector('#importFile').addEventListener('change',e=>{importFile(e.target.files?.[0]);e.target.value=''})
document.addEventListener('click',e=>{if(e.target.id==='saveName'){state.profile.name=(document.querySelector('#displayName').value||'Learner').trim().slice(0,50);save();settings();toast('Profile display name saved.')}if(e.target.id==='voicePlay')startAudio();if(e.target.id==='voicePause')pauseAudio();if(e.target.id==='voiceStop')stopAudio();if(e.target.id==='voiceCopy'){if(navigator.clipboard?.writeText){navigator.clipboard.writeText(activeNarration).then(()=>toast('Narration script copied.')).catch(()=>toast('Copy unavailable.'))}else{toast('Clipboard unavailable in this browser.')}}});
if('speechSynthesis'in window)speechSynthesis.onvoiceschanged=populateVoices;
window.addEventListener('hashchange',updateNav);document.body.dataset.theme=state.ui.theme;setSidebar();updateNav();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
})();
