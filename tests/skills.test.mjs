import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const web=existsSync(new URL('frontend/dist/explore.html',root))?new URL('frontend/dist/',root):root;
const {concepts,stepFor,idsFor,depthFor,cleanState,readSkills,saveSkills,status,recordResults,
  meetsTarget,scopeUnits,makeTest,suggestion}=await import(new URL('discovery/skills.mjs',web));
const {transfer}=await import(new URL('discovery/transfer.mjs',web));
const {getPath,savePath}=await import(new URL('discovery/path-state.mjs',web));
const id='g3-math/0';
const example=()=>({grade:3,goal:'explore',activeUnit:'g3-math',planned:[],day:20555,state:cleanState(),done:new Set(),practiced:new Set()});
const pass=(ctx,kind,correct=true)=>recordResults(ctx.state,[{id,kind,correct}],ctx.day);

test('156 core checks each have a distinct application and explanation',()=>{
  assert.equal(concepts.length,156);
  assert.deepEqual(Object.keys(transfer).sort(),[...concepts].sort());
  assert.equal(new Set(Object.values(transfer).map(q=>q.question)).size,156);
  for(const key of concepts){
    const core=stepFor(key),q=transfer[key];
    assert.notEqual(q.question,core.question);
    assert.equal(typeof core.mount,'function');
    for(const check of [core,q]){
      assert.ok(check.idea.trim().length&&check.question.trim().length,key);
      assert.equal(new Set(check.choices).size,3,key);
      assert.ok(check.choices.every(a=>a.trim()),key);
    }
  }
});

test('repeat evidence, practice, application, later retention and a miss are distinct',()=>{
  const c=example();
  c.goal='engineer';
  assert.equal(status(id,c),'new');
  c.done.add(id);
  assert.equal(status(id,c),'learning');
  pass(c,'core');pass(c,'core');
  assert.equal(status(id,c),'learning');
  assert.equal(makeTest(c,[id],'single')[0].kind,'transfer');
  pass(c,'transfer');
  assert.equal(status(id,c),'mastered');
  pass(c,'core');
  assert.equal(meetsTarget(id,c),false);
  c.day++;
  pass(c,'transfer');
  assert.equal(meetsTarget(id,c),true);
  pass(c,'core',false);
  assert.equal(status(id,c),'practice');
  assert.equal(meetsTarget(id,c),false);
  recordResults(c.state,[{id,kind:'core',correct:false},{id,kind:'transfer',correct:true}],c.day);
  assert.equal(status(id,c),'practice');
  assert.equal(c.state.records[id].retained,false);
});

test('goal and subject depth change the target without changing mastery',()=>{
  const c=example();
  pass(c,'core');
  assert.equal(meetsTarget(id,c),false);
  c.state.levels['explore/math']='taste';
  assert.equal(meetsTarget(id,c),true);
  c.goal='engineer';
  assert.equal(meetsTarget(id,c),false);
  assert.equal(depthFor(c.state,c.goal,'g3-math'),'stretch');
  assert.equal(depthFor(c.state,c.goal,'g3-science'),'apply');
  assert.equal(depthFor(c.state,c.goal,'g3-ela'),'taste');
  assert.equal(status(id,c),'learning');
});

test('test selection covers the active lab, career route and cross-grade plan without duplicates',()=>{
  const c=example();
  c.planned=['g3-ela','g4-science','g3-ela','bad'];
  assert.deepEqual(scopeUnits(c,'unit'),['g3-math']);
  assert.deepEqual(scopeUnits(c,'plan'),['g3-ela','g4-science']);
  assert.equal(scopeUnits(c,'grade').length,4);
  const ids=scopeUnits(c,'goal').flatMap(idsFor);
  assert.equal(ids.length,15);
  assert.equal(makeTest(c,ids,'quick').length,6);
  assert.equal(makeTest(c,ids,'quick')[0].id,'g3-ela/0');
  assert.ok(makeTest(c,ids,'challenge').every(q=>q.kind==='transfer'));
  const all=makeTest(c,scopeUnits(c,'all').flatMap(idsFor),'pair');
  assert.equal(new Set(all.map(q=>q.id+q.kind)).size,312);
});

test('recommendations prioritize interests and misses while passing over completed targets',()=>{
  const c=example();
  assert.equal(suggestion(c),null);
  c.state.favorites=['g3-science/2'];
  assert.equal(suggestion(c),'g3-science/2');
  pass(c,'core',false);
  assert.equal(suggestion(c),id);
  pass(c,'core');pass(c,'transfer');
  assert.equal(suggestion(c),'g3-science/2');
});

test('stored skills and goals are separate for each profile, even with storage blocked',t=>{
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{value:undefined,configurable:true});
  t.after(()=>{if(descriptor) Object.defineProperty(globalThis,'localStorage',descriptor); else delete globalThis.localStorage;});
  const c=example();
  pass(c,'core');
  c.state.favorites=[id,'invalid'];
  c.state.levels['unknown/math']='taste';
  assert.equal(saveSkills(c.state,'a'),false);
  assert.equal(savePath({goal:'business',projects:[]},'a'),false);
  assert.equal(getPath('a').goal,'business');
  assert.equal(getPath('b').goal,'explore');
  assert.deepEqual(readSkills('a').favorites,[id]);
  assert.deepEqual(readSkills('a').levels,{});
  assert.deepEqual(readSkills('b'),cleanState());
  assert.deepEqual(readSkills('guest'),cleanState());
  assert.deepEqual(cleanState({records:{[id]:{kind:'core',pass:9,day:-1}}}),cleanState());
});
