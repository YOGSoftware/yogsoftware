import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const web = existsSync(new URL('frontend/dist/explore.html', root)) ? new URL('frontend/dist/', root) : root;
const {coverageFor} = await import(new URL('discovery/coverage.mjs', web));

test('the progress map has a selectable unit for every grade and core subject', () => {
  const {rows, ...counts} = coverageFor({});
  assert.deepEqual(counts, {completed:0, started:0, checks:0, lessons:0});
  assert.equal(rows.length, 4);
  assert.equal(new Set(rows.flatMap(row => row.cells.map(cell => cell.unit))).size, 52);
  for (const row of rows) {
    assert.equal(row.cells.length, 13);
    row.cells.forEach((cell, grade) => {
      assert.equal(cell.unit, 'g'+grade+'-'+row.subject);
      assert.equal(cell.grade, grade);
      assert.ok(cell.title);
    });
  }
});

test('School and lab records can overlap without double-counting units', () => {
  const done = new Set(['g3-math/0','g3-math/1','g3-math/2','g3-science/2','g4-ela/1','g12-social-studies/1']);
  const practiced = new Set(['g3-math','g3-science','g0-ela']);
  const {rows, ...counts} = coverageFor({done, practiced, app:true});
  assert.deepEqual(counts, {completed:3, started:2, checks:6, lessons:3});
  assert.equal(rows.reduce((sum, row) => sum + row.completed, 0), 3);
  const science = rows.find(row => row.subject === 'science').cells[3];
  assert.equal(science.lesson, true);
  assert.equal(science.complete, true);
  assert.equal(science.checks, 1);
  const standalone = coverageFor({done, practiced, app:false});
  assert.equal(standalone.lessons, 0);
  assert.equal(standalone.completed, 1);
  assert.equal(standalone.started, 3);
});

test('only real core activity and lesson identifiers count', () => {
  const done = new Set(['g0-math/1','g0-math/1','g0-math/3','g13-math/0','model-proof/0','quest/test','g0-unknown/1']);
  const practiced = new Set(['k12:g0-math','g15-math','model-light']);
  const {rows, ...counts} = coverageFor({done, practiced, app:true});
  assert.deepEqual(counts, {completed:0, started:1, checks:1, lessons:0});
  for (const row of rows) for (const cell of row.cells) {
    for (let i=0; i<3; i++) done.add(cell.unit+'/'+i);
    practiced.add(cell.unit);
  }
  const full = coverageFor({done, practiced, app:true});
  assert.equal(full.completed, 52);
  assert.equal(full.checks, 156);
  assert.equal(full.lessons, 52);
  assert.equal(full.started, 0);
  assert.ok(full.rows.every(row => row.completed === 13));
});
