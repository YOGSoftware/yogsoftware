// Run with node --test tests/discovery.test.mjs in either repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const root = new URL('../', import.meta.url);
const app = existsSync(new URL('frontend/dist/explore.html',root));
const web = app ? new URL('frontend/dist/',root) : root;
const read = path => readFileSync(new URL(path,web),'utf8');
const {stem} = await import(new URL('discovery/stem.mjs',web));
const {stories} = await import(new URL('discovery/stories.mjs',web));
const {models} = await import(new URL('discovery/models.mjs',web));
const labs = {...stories,...stem};

test('every K–12 focus concept has a model, check, clue and takeaway',()=>{
  const units = app ? JSON.parse(read('../../backend/data/k12/guidance.json')).units :
    Array.from({length:13},(_,n)=>['math','ela','science','social-studies'].map(s=>({id:'g'+n+'-'+s}))).flat();
  assert.equal(Object.keys(labs).length,52);
  for (const unit of units) assert.equal(labs[unit.id]?.steps.length,unit.focus?.length??3,unit.id);
  assert.equal(Object.keys(models).length,3);
  for (const [id,lab] of Object.entries({...labs,...models})) {
    assert.ok(lab.intro && lab.title,id);
    assert.equal(lab.steps.length,3);
    for(const step of lab.steps) {
      assert.equal(typeof step.mount,'function');
      for(const field of ['title','task','question','hint','idea']) assert.ok(step[field]?.trim(),id+' '+field);
      assert.equal(new Set(step.choices).size,3,step.title);
      assert.ok(step.choices.every(c=>c.trim()));
    }
  }
});

function browser(store=new Map()) {
  let now = new Date(2026,2,7,22);
  const context = {
    window:{},
    localStorage:{
      getItem:key=>store.get(key)??null,
      setItem:(key,value)=>store.set(key,value),
      removeItem:key=>store.delete(key)
    },
    Date:class extends Date {
      constructor(...args) { super(...(args.length?args:[now])); }
    }
  };
  runInNewContext(read('discovery/memory.js'),context);
  return {log:context.window.yogMemory,advance(days){now.setDate(now.getDate()+days);}};
}
const concept = {id:'g3-math/0',title:'Equal trays',idea:'A tray holds an equal group.'};
test('early recall, calendar-day intervals, retry, editing, reload and deletion',()=>{
  const store=new Map();
  const {log,advance}=browser(store);
  const first=log.save(concept,'Happy','Three trays!');
  assert.equal(first.due,log.day()+1);
  assert.equal(browser(store).log.list()[0].mood,'Happy');
  assert.equal(log.review(concept.id,true).due,first.due);
  for (const gap of [7,21,45,90,90]) {
    advance(log.list()[0].due-log.day());
    assert.equal(log.countDue(),1);
    const next=log.review(concept.id,true);
    assert.equal(next.due,log.day()+gap);
    assert.equal(log.save(concept,'Proud','').due,next.due);
    assert.equal(log.countDue(),0);
  }
  assert.equal(log.review(concept.id,false).due,log.day()+1);
  log.remove(concept.id);
  assert.equal(browser(store).log.list().length,0);
});
test('invalid imports are atomic and existing memories win on merge',()=>{
  const {log}=browser();
  log.save(concept,'Curious','First');
  const backup=log.exportFile();
  log.save(concept,'Happy','Later');
  assert.equal(log.restore(backup),0);
  assert.equal(log.list()[0].note,'Later');
  const bad=JSON.parse(backup);
  bad.items.push({...bad.items[0],id:'javascript:invalid'});
  assert.throws(()=>log.restore(JSON.stringify(bad)));
  assert.equal(log.list().length,1);
  log.clear();
  assert.equal(log.restore(backup),1);
});
test('a full log remains readable and storage failures allow a temporary export',()=>{
  const store=new Map(),{log}=browser(store);
  const one=log.save(concept,'','');
  log.clear();
  const items=Array.from({length:500},(_,i)=>({...one,id:'quest/test-'+i}));
  log.restore(JSON.stringify({format:log.key,items}));
  assert.equal(log.save(concept,'Happy',''),undefined);
  assert.equal(browser(store).log.list().length,500);
  const temporary=browser({get(){throw Error('Unavailable');}}).log;
  temporary.save(concept,'','');
  assert.ok(temporary.temporary);
  assert.equal(JSON.parse(temporary.exportFile()).items.length,1);
});
test('all demo lessons map to grades and fit the memory format',()=>{
  const context={window:{}};
  for(const file of ['history','foundation','cases','functions','bridge','reasoning']) {
    runInNewContext(read('math/'+file+'.js'),context);
  }
  const {mathHistory,mathFoundation,mathFunctions,mathCourse,mathReasoning}=context.window;
  const {log}=browser();
  for (const [key,book] of Object.entries({history:mathHistory,foundation:mathFoundation,function:mathFunctions})) {
    for(const lesson of book.lessons) {
      const {grade}=mathCourse[key][lesson.id];
      assert.ok(labs['g'+grade+'-math']);
      assert.ok(mathReasoning(key,lesson).includes('summary'));
      log.save({id:key+'/'+lesson.id,title:lesson.title,idea:lesson.principle},'','');
    }
  }
  assert.equal(log.list().length,70);
});
