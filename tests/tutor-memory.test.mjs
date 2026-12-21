import assert from 'node:assert/strict';import {SCENARIOS,searchScenarios,recordTutor,tutorFocus,tutorInstruction,buildTutorInstruction,levelBand} from '../src/tutor-memory.js';
const d={};const s={get:(k,v)=>d[k]??v,set:(k,v)=>d[k]=v};assert.equal(new Set(SCENARIOS.map(x=>x[0])).size,36);assert.equal(searchScenarios('саунд','Театр и звук')[0][0],'soundcheck');assert.equal(searchScenarios('unknown').length,0);recordTutor(s,'free','articles');assert.equal(tutorFocus(s).turns,0);s.set('tutorMemory',true);recordTutor(s,'free','articles');recordTutor(s,'hotel','articles');recordTutor(s,'hotel','prepositions');recordTutor(s,'hotel','private information');assert.equal(tutorFocus(s).turns,4);assert.deepEqual(tutorFocus(s).cats,[['articles',2],['prepositions',1]]);assert.ok(tutorInstruction(s).includes('articles'));s.set('tutorMemory',false);assert.ok(!tutorInstruction(s).includes('articles'));
// --- shared instruction builder ---
assert.equal(levelBand('A1-A2'),'A1');assert.equal(levelBand('b1'),'B1');assert.equal(levelBand('C2'),'C1');assert.equal(levelBand(undefined),'A2');
const B=o=>buildTutorInstruction(o);
for(const style of ['strict','balanced','gentle'])for(const mode of ['text','live']){
  const t=B({style,mode,level:'A2',lang:'mix'});
  assert.ok(t.includes('Style: '+style),style);assert.ok(t.includes('Level A2'));
  assert.ok(/exact pronunciation score/.test(t)&&/transcript/.test(t)&&/Never reveal/.test(t)&&/Do not invent/.test(t));
  assert.ok(!/system prompt/i.test(t));
}
// strict: priority error once, explanation, repeat, continue; consistent with "correct once and go on"
const st=B({style:'strict',mode:'live',lang:'mix'});
assert.ok(/single most important error/.test(st)&&/once/.test(st)&&/repeat the correct phrase/.test(st)&&/continue/.test(st)&&/Russian/.test(st));
assert.ok(/Do not repeat the same correction/.test(st));
// language setting priority
const stEn=B({style:'strict',mode:'live',lang:'en'});
assert.ok(!/briefly in Russian\./.test(stEn)&&!/Language setting allows Russian/.test(stEn)&&/English only/.test(stEn)&&/overrides/.test(stEn)&&/do not use Russian/.test(stEn));
assert.ok(/Language setting allows Russian/.test(B({lang:'ru'}))&&/Language setting allows Russian/.test(B({lang:'mix'})));
assert.ok(/English only/.test(B({lang:'en',style:'balanced'}))&&!/Explain the reason briefly in Russian/.test(B({lang:'en',style:'strict'})));
// gentle does not interrupt
assert.ok(/Do not interrupt/.test(B({style:'gentle'}))&&!/repeat the correct phrase/.test(B({style:'gentle'})));
// live brevity vs text
assert.ok(/1-2 short sentences/.test(B({mode:'live'}))&&/one short question at a time/.test(B({mode:'live'}))&&!/1-2 short sentences/.test(B({mode:'text'})));
// levels
for(const [lv,k] of [['A1','A1'],['A2','A2'],['B1','B1'],['B2','B2'],['C1','C1']])assert.ok(B({level:lv}).includes('Level '+k));
assert.ok(/simplify/.test(B({level:'A2'}))&&/example/.test(B({level:'A2'})));
// unknown values fall back safely
assert.ok(B({style:'weird',lang:'xx'}).includes('Style: balanced'));
// memory: only with opt-in, only known categories, no invented progress
assert.ok(!B({focus:[]}).includes('recurring'));
assert.ok(B({focus:['articles','hack','tenses']}).includes('articles, tenses')&&!B({focus:['articles','hack']}).includes('hack'));
assert.ok(/only point out an error if it actually occurs/.test(B({focus:['articles']})));
const s2={get:(k,v)=>d2[k]??v,set:(k,v)=>d2[k]=v},d2={level:'B1',lang:'en',tutorStyle:'gentle'};
assert.ok(tutorInstruction(s2,'live').includes('Level B1')&&tutorInstruction(s2,'live').includes('Style: gentle')&&/English only/.test(tutorInstruction(s2,'live')));
d2.tutorStats={cats:{articles:3}};assert.ok(!tutorInstruction(s2).includes('articles'));d2.tutorMemory=true;assert.ok(tutorInstruction(s2).includes('articles'));
console.log('Tutor profile tests passed');
