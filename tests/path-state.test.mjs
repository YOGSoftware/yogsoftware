import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';

const root = new URL('../',import.meta.url);
const web = existsSync(new URL('frontend/dist/explore.html',root)) ? new URL('frontend/dist/',root) : root;
const {dailyRoute,printableRoute,savePath,getPath,pathKey,labProgress,bandFor} = await import(new URL('discovery/path-state.mjs',web));
const {goals} = await import(new URL('discovery/routes.mjs',web));

test('the daily suggestion prioritizes unfinished planned work in this grade, then a started lab',()=>{
  const data = {grade:3,goal:'business',done:new Set(['g3-math/2','g3-math/0'])};
  assert.equal(dailyRoute(data).active.unit,'g3-math');
  assert.equal(dailyRoute(data).active.index,1);
  data.planned=['g4-ela','g3-science','g3-ela'];
  const planned=dailyRoute(data);
  assert.equal(planned.active.unit,'g3-science');
  assert.equal(planned.next,planned.active);
  data.practiced=new Set(['g3-science']);
  assert.equal(dailyRoute(data).active.unit,'g3-ela');
  data.selected='g3-social-studies';
  assert.equal(dailyRoute(data).active.unit,data.selected);
  assert.equal(dailyRoute(data).next.unit,'g3-ela');
});

test('every goal and grade can finish using a mix of School practice and activities',()=>{
  for(const goal of goals) for(let grade=0;grade<=12;grade++) {
    const data={grade,goal:goal.id,done:new Set(),practiced:new Set()};
    const first=dailyRoute(data);
    for (const [i,step] of first.steps.entries()) {
      assert.equal(dailyRoute(data).next.unit,step.unit);
      if(i%2) data.practiced.add(step.unit);
      else for(const index of [0,1,2]) data.done.add(step.unit+'/'+index);
    }
    const finished=dailyRoute(data);
    assert.equal(finished.next,undefined);
    assert.ok(finished.steps.every(s=>s.complete));
    assert.equal(finished.active.unit,first.steps[0].unit);
    assert.equal(bandFor(grade),grade<3?0:grade<6?1:grade<9?2:3);
  }
});

test('goal exports include the four applications and four projects, never stored learner data',()=>{
  const guide=printableRoute('business',3);
  assert.match(guide,/Start a business/);
  assert.match(guide,/bakery/);
  assert.equal(guide.split('[ ]').length,9);
  assert.match(guide,/Grades 9–12/);
  assert.doesNotMatch(guide,/private note/);
});

test('invalid preferences fall back safely and only known project flags persist',()=>{
  const records=new Map([[pathKey,'{broken json}']]);
  globalThis.localStorage={getItem:k=>records.get(k),setItem:(k,value)=>records.set(k,value)};
  try {
    assert.equal(getPath().goal,'explore');
    assert.equal(savePath({goal:'college',projects:['college/0','college/0','other/0','designer/3'],note:'private note'}),true);
    assert.deepEqual(getPath(),{goal:'college',projects:['college/0','designer/3']});
    assert.doesNotMatch(records.get(pathKey),/private note/);
    records.set('yog.explore.v1',JSON.stringify({grade:0,done:['g0-math/0',{},null]}));
    assert.deepEqual(labProgress(),{grade:0,done:new Set(['g0-math/0'])});
    records.set('yog.explore.v1','{}');
    assert.equal(labProgress().grade,3);
    delete globalThis.localStorage;
    assert.equal(savePath({goal:'writer',projects:['writer/2']}),false);
    assert.deepEqual(getPath(),{goal:'writer',projects:['writer/2']});
  } finally { delete globalThis.localStorage; }
});
