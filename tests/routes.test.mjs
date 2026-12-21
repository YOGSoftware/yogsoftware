import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const web = existsSync(new URL('frontend/dist/explore.html', root)) ? new URL('frontend/dist/', root) : root;
const {goals, routeFor, milestonesFor,coursesFor} = await import(new URL('discovery/routes.mjs', web));
const {stem} = await import(new URL('discovery/stem.mjs', web));
const {stories} = await import(new URL('discovery/stories.mjs', web));
const units = {...stem,...stories};

test('each goal links to three distinct high school course references',()=>{
  const catalog = web===root ? null : JSON.parse(readFileSync(new URL('backend/data/curriculum/courses.json',root),'utf8'));
  for (const {id} of goals) {
    const courses = coursesFor(id);
    assert.equal(new Set(courses.map(c=>c.code)).size,3);
    for (const c of courses) {
      assert.match(c.code,/^\d{5}$/);
      assert.ok(c.title);
      if (catalog) assert.equal(catalog.find(row=>row.code===c.code)?.title,c.title);
    }
  }
});

test('every goal has four grade-band projects and a distinct activity for every unit', () => {
  const projects = new Set();
  assert.deepEqual(new Set(goals.map(g=>g.id)), new Set(['explore','college','business','engineer','scientist','writer','designer']));
  for (const {id,title,description} of goals) {
    assert.ok(title.trim() && description.trim());
    const milestones = milestonesFor(id);
    assert.deepEqual(milestones.map(m=>m.band), ['K–2','3–5','6–8','9–12']);
    for (const m of milestones) assert.ok(m.title.trim() && m.task.trim());
    for (let grade=0;grade<=12;grade++) {
      const route = routeFor(id,grade);
      const expected = Object.keys(units).filter(unit=>unit.startsWith('g'+grade+'-'));
      assert.equal(route.length,4);
      assert.deepEqual(route.map(s=>s.unit).sort(),expected.sort());
      for (const {unit,skill,why,project} of route) {
        assert.ok(skill.trim() && why.trim() && project.trim(),id+' '+unit);
        assert.ok(!projects.has(project),'Duplicate activity for '+id+' '+unit);
        projects.add(project);
      }
    }
  }
  assert.equal(projects.size,364);
});

test('goal changes reorder practice without changing subject identities', () => {
  assert.equal(routeFor('business',3)[0].unit,'g3-social-studies');
  assert.equal(routeFor('scientist',3)[0].unit,'g3-science');
  assert.equal(routeFor('college',3)[0].unit,'g3-ela');
  const route = routeFor('explore',0);
  route[0].unit = 'edited';
  assert.equal(routeFor('explore',0)[0].unit,'g0-math');
});

test('unknown stored choices fall back to a valid route', () => {
  for (const id of ['__proto__','constructor','old-goal',null,undefined]) {
    assert.deepEqual(routeFor(id,12),routeFor('explore',12));
    assert.deepEqual(milestonesFor(id),milestonesFor('explore'));
  }
  for (const grade of [-1,13,2.5,NaN,null,'12']) {
    assert.deepEqual(routeFor('writer',grade),routeFor('writer',3));
  }
});
