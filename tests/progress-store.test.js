const test=require('node:test'),assert=require('node:assert/strict'),p=require('../progress-store.js');
const defaults=()=>({version:2,revision:0,generation:0,completed:[],notes:{},checks:{},miniPassed:{},labProgress:{},quizScores:{},quizAttempts:{},quizHistory:{},skippedAssessments:{},projects:{},projectChecks:{},archivedProgress:[],profile:{name:'Learner'},ui:{theme:'dark'},updatedAt:'2026-12-16T00:00:00.000Z'});
test('rejects malformed backup and out-of-range lessons',()=>{
 assert.throws(()=>p.normalize({completed:['99-0']},defaults));
 assert.throws(()=>p.normalize({completed:[],quizHistory:{1:{}}},defaults));
 assert.throws(()=>p.normalize({completed:[],quizScores:{1:'100'}},defaults));
 assert.throws(()=>p.normalize({completed:[],notes:{'1-0':{}}},defaults));
});
test('preserves note, completions, maximum grade and independent edits',()=>{
 const b=defaults(),r=p.clone(b),l=p.clone(b);
 r.notes['1-0']='note from tab A';r.completed=['1-0'];r.quizScores[1]=100;r.quizAttempts[1]=1;
 l.ui.theme='light';l.completed=['1-1'];l.quizScores[1]=80;l.quizAttempts[1]=1;
 const merged=p.merge(b,l,r);assert.equal(merged.notes['1-0'],'note from tab A');assert.equal(merged.ui.theme,'light');
 assert.deepEqual(merged.completed,['1-0','1-1']);assert.equal(merged.quizScores[1],100);assert.equal(merged.quizAttempts[1],2);
});
test('preserves both note versions on concurrent edits',()=>{
 const b=defaults(),r=p.clone(b),l=p.clone(b);r.notes['1-0']='one';l.notes['1-0']='two';
 assert.match(p.merge(b,l,r).notes['1-0'],/two[\s\S]*one/);
});
test('preserves previous archives, one-item legacy archives and new import',()=>{
 const b=defaults(),r=p.clone(b),l=p.clone(b);r.archivedProgress=[{importedFrom:'A'}];l.archivedProgress=[{importedFrom:'B'}];
 assert.deepEqual(p.merge(b,l,r).archivedProgress,[{importedFrom:'A'},{importedFrom:'B'}]);
 assert.deepEqual(p.normalize({completed:[],archivedProgress:{importedFrom:'old'}},defaults).archivedProgress,[{importedFrom:'old'}]);
});
test('retains both concurrent quiz attempts and histories',()=>{
 const b=defaults(),r=p.clone(b),l=p.clone(b);r.quizHistory[1]=[{correct:4,percentage:80,answers:[0,0,0,0,1]}];r.quizAttempts[1]=1;r.quizScores[1]=80;
 l.quizHistory[1]=[{correct:5,percentage:100,answers:[0,0,0,0,0]}];l.quizAttempts[1]=1;l.quizScores[1]=100;
 const m=p.merge(b,l,r);assert.equal(m.quizAttempts[1],2);assert.equal(m.quizHistory[1].length,2);assert.equal(m.quizScores[1],100);
});
