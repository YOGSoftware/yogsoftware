import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const web = existsSync(new URL('frontend/dist/explore.html', root)) ? new URL('frontend/dist/', root) : root;
const {reviewSheet,identifySheet,resourceIndex,updateSheet} = await import(new URL('discovery/shelf.mjs', web));
const {stem} = await import(new URL('discovery/stem.mjs', web));
const {stories} = await import(new URL('discovery/stories.mjs', web));
const units = {...stem,...stories};
const key = 'yog.study-shelf.v1';

function memory() {
  const data = new Map();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
}

test('all 52 printable worksheets round trip and include their three lab ideas', () => {
  const storage = memory();
  for (const [id,lab] of Object.entries(units)) {
    const sheet = reviewSheet(id);
    assert.ok(Buffer.byteLength(sheet)<=16*1024);
    assert.equal(identifySheet(sheet),id);
    assert.equal(identifySheet(sheet.replaceAll('\n','\r\n')),id);
    assert.ok(sheet.includes(lab.title));
    const [task,answer] = sheet.split('\n\nCheck your thinking\n');
    for (const step of lab.steps) {
      assert.ok(task.includes(step.title),id);
      assert.ok(answer.includes(step.idea),id);
    }
    updateSheet(id,'download',storage);
  }
  const saved = JSON.parse(storage.getItem(key));
  assert.equal(saved.length,52);
  assert.equal(Object.keys(resourceIndex(storage)).length,52);
  for (const item of saved) {
    assert.equal(item.text,reviewSheet(item.unit));
    assert.equal(item.shared,false);
  }
});

test('shared files must identify one unchanged bundled worksheet', () => {
  const sheet = reviewSheet('g3-math');
  for (const invalid of [null,undefined,'','x'.repeat(16385),sheet+'extra',sheet.replace('g3-math','g3-ela'),
      sheet.replace('g3-math','g13-math'),sheet.replace('g3-math','__proto__')]) {
    assert.throws(()=>identifySheet(invalid));
  }
  assert.throws(()=>reviewSheet('g13-math'));
});

test('the same sheet downloaded and then imported counts once and can be removed', () => {
  const storage = memory();
  storage.setItem('yog.memories.v1','private note');
  updateSheet('g3-math','save',storage);
  assert.deepEqual(resourceIndex(storage)['g3-math'],{saved:1,shared:0});
  updateSheet('g3-math','import',storage);
  updateSheet('g3-math','download',storage);
  assert.deepEqual(resourceIndex(storage)['g3-math'],{saved:1,shared:1});
  assert.deepEqual(resourceIndex(storage)['g3-ela'],{saved:0,shared:0});
  assert.ok(!storage.getItem(key).includes('private note'));
  updateSheet('g3-math','remove',storage);
  assert.deepEqual(resourceIndex(storage)['g3-math'],{saved:0,shared:0});
  assert.equal(storage.getItem('yog.memories.v1'),'private note');
});

test('Community packs appear on their matching grade alongside saved sheets', async () => {
  const storage = memory();
  const library = web===root
    ? {LIBRARY_KEY:'packs',restoreLibrary:JSON.parse}
    : await import(new URL('frontend/interfaces/k12_app/materials.mjs',root));
  storage.setItem(library.LIBRARY_KEY, JSON.stringify([{origin:'https://example.org',materials:[
    {id:'grade-3',title:'Grade 3',lessons:[{title:'Practice',body:'Think about a river.'}]}
  ]}]));
  updateSheet('g3-math','save',storage);
  const counts = resourceIndex(storage,library);
  assert.deepEqual(counts['g3-math'],{saved:2,shared:1});
  assert.deepEqual(counts['g3-social-studies'],{saved:1,shared:1});
  assert.deepEqual(counts['g4-math'],{saved:0,shared:0});
});

test('blocked or broken storage leaves printable files usable and no false saved badges', () => {
  const blocked = {getItem(){throw new Error('blocked');}};
  const full = {getItem(){return null;},setItem(){throw new Error('full');}};
  for (const storage of [blocked, full, {getItem(){return 'bad data';}}]) {
    assert.throws(()=>updateSheet('g3-math','download',storage));
    assert.deepEqual(resourceIndex(storage)['g3-math'],{saved:0,shared:0});
    assert.equal(identifySheet(reviewSheet('g3-math')),'g3-math');
  }
});
