import {stem} from './stem.mjs';
import {stories} from './stories.mjs';
import {models} from './models.mjs';
import {principles} from './principles.mjs';
import {perspectives} from './perspectives.mjs';
import {mountJourney} from './journey.mjs';
import {progressKey,pathKey} from './path-state.mjs';

const labs = {...stem,...stories,...models};
const log = window.yogMemory;
const site = document.documentElement.dataset.edition === 'site';
const school = !site && (document.documentElement.dataset.edition === 'portable' || location.pathname.startsWith('/learn/'));
const home = site ? './index.html' : school ? '/k12/' : './index.html';
const today = school ? '/k12/' : '#today';
const community = school ? '/k12/community.html' : '#community';
const grades = Array.from({length:13},(_,i)=>i);
const subjects = {math:'Mathematics',ela:'Language arts',science:'Science','social-studies':'Social studies'};
const demos = {
  history:['Math History Explorer','Travel from ancient counting tools to calculus.','math-history-demo.html','counting'],
  foundation:['Foundation Builder','Build number systems from a handful of stones.','foundation-demo.html','counting'],
  function:['Function Modeler','Bend a curve and test it against the world.','function-demo.html','quadratic']
};
const related = ['foundation/counting','foundation/addition','history/khipu','foundation/division',
  'foundation/rationals','foundation/fraction-operations','function/longitude','history/zero',
  'function/linear','history/symbols','history/proof','function/exponential','function/hubble'];
const icons = {
  today:'m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10',
  compass:'M12 2a10 10 0 1 0 .01 0M17 7l-3 7-7 3 3-7Z',
  math:'M3 21V3l18 18H3Zm5-5v-3l3 3H8Zm4-12 8 8m-6-9 7 7',
  science:'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  ela:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  'social-studies':'M12 2a10 10 0 1 0 .01 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  group:'M3 20v-2q0-5 6-5t6 5v2M9 4a3.5 3.5 0 1 0 .01 0M16 4a3.5 3.5 0 0 1 0 7m2 3q4 1 3 6',
  journal:'M5 3h15v18H5zM9 3v18M3 7h3m-3 5h3m-3 5h3m7-10h4',
  right:'M3 12h17m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',
  star:'M12 2q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10Z',
  check:'m4 12 5 5L20 6', speaker:'M4 9h3l5-4v14l-5-4H4zM16 9q3 3 0 6m3-9q5 6 0 12',
  reset:'M4 4v6h6M4 10a8.4 8.4 0 1 1 1 7',
};
const icon = name => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const $ = selector => document.querySelector(selector);
const main = $('#main');
const dialog = $('dialog');
const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gradeLabel = n => n ? 'Grade '+n : 'Kindergarten';
const unitId = subject => 'g'+grade+'-'+subject;
const gradeOf = id => Number(id.split('-')[0].slice(1));
const subjectOf = id => id.replace(/^g\d+-/,'');
let grade = 3, done = new Set(), temporary = false;
function load() {
  if (temporary) return;
  try {
    const state = JSON.parse(localStorage.getItem(progressKey) || '{}');
    if (grades.includes(state?.grade)) grade = state.grade;
    else if (school) {
      const pref = JSON.parse(localStorage.getItem('howgwartz.school.preferences.v1') || '{}');
      if (grades.includes(pref?.grade)) grade = pref.grade;
    }
    done = new Set(Array.isArray(state?.done) ? state.done.filter(id => typeof id==='string' &&
      Object.hasOwn(labs,id.split('/')[0]) && /\/[0-2]$/.test(id)) : []);
  } catch { temporary = true; }
}
function persist() {
  try { localStorage.setItem(progressKey,JSON.stringify({grade,done:[...done]})); }
  catch { temporary = true; }
}
function chrome(page) {
  const due = log.countDue();
  const tabs = [['today','today','Today',today],['explore','compass','Explore','#explore'],['math','math','Math labs','./math-labs.html'],
    ['memories','journal','Memory log','#memories'],['community','group','Community',community]];
  $('#head').innerHTML = `<div class="wrap top">
    <a class="brand" href="${home}"><img src="./yog-mark.png" alt="" width="38" height="38">YOG Universe</a>
    <nav aria-label="Learning spaces">${tabs.map(([id,glyph,label,url])=>`<a href="${url}" ${page===id?'aria-current="page"':''}>${icon(glyph)}${label}${id==='memories'&&due?`<b aria-label="${due} due">${due}</b>`:''}</a>`).join('')}</nav>
    <a class="portal" href="${site?'./universe/':home}">${site?'Get the app':school?'School':'Studio'} ${icon('right')}</a>
  </div>`;
  $('#foot').innerHTML = `<a href="${home}">${site?'YOG Software':school?'Return to School':'Learning studio'}</a>
    <span id="storage">${temporary||log.temporary?'Storage unavailable. Changes may last only in this tab.':'Practice stays in this browser profile.'}</span>
    <button id="clear-checks">Reset mini-labs</button>
    <a href="${site?'./universe/privacy.html#practice':school?'/privacy#practice':'./privacy.html#practice'}">Privacy</a>`;
  $('#clear-checks').onclick = () => confirmAction('Reset mini-labs?', 'Clear the grade choice and mini-lab checks in this browser? Your memory log, math labs and School records stay as they are.', 'Reset mini-labs', () => {
    done.clear();
    grade = 3;
    try { localStorage.removeItem(progressKey); temporary = false; } catch { temporary = true; }
    if (page==='today'||location.hash === '#explore') route();
    else location.hash = 'explore';
  });
}
function gradePicker() {
  return `<label class="picker">Choose grade
    <select id="grade">${grades.map(n=>`<option value="${n}" ${grade===n?'selected':''}>${gradeLabel(n)}</option>`).join('')}</select></label>`;
}
function selectGrade(render) {
  $('#grade').onchange = event => {
    grade = Number(event.target.value);
    persist();
    history.replaceState(null,'',`#${render===together?'community':'explore'}/${grade}`);
    render();
    $('#grade').focus({preventScroll:true});
  };
}
function firstOpen(id) {
  const index = labs[id].steps.findIndex((_,i)=>!done.has(id+'/'+i));
  return index===-1?0:index;
}
function subjectCards(pair=false) {
  return `<div class="shelf">${Object.entries(subjects).map(([subject,name])=>{
    const id = unitId(subject), lab = labs[id];
    const count = lab.steps.filter((_,i)=>done.has(id+'/'+i)).length;
    return `<a href="#play/${id}/${pair?0:firstOpen(id)}${pair?'/pair':''}" data-subject="${subject}" class="volume">
      <div class="cover"></div>
      <div class="book">
        <div class="label">${icon(subject)} ${name}</div>
        <h3>${esc(lab.title)}</h3><p>${esc(lab.intro)}</p>
        <div class="open">${pair?'Start together':count===3?'Play again':count?'Continue':'Start lab'} ${icon('right')}
          <span>${count?count+' / 3 done':'3 activities'}</span>
        </div>
      </div></a>`;
  }).join('')}</div>`;
}
function demoShelf() {
  let records;
  try { records = JSON.parse(localStorage.getItem('yog.math-labs.v1'))?.labs; } catch { /* Optional bookmarks */ }
  return `<section class="wrap block" id="math"><div class="row"><h2>Math labs</h2><a class="link" href="./math-labs.html">All three collections ${icon('right')}</a></div>
    <div class="shelf demos">${Object.entries(demos).map(([lab,[title,intro,path,start]])=>{
      const last = records?.[lab]?.last;
      const resume = typeof last === 'string' && /^[a-z0-9-]+$/.test(last);
      return `<a class="volume" href="./${path}#${resume?last:start}">
        <img src="./math/${lab}.webp" alt="" loading="lazy">
        <div class="book"><h3>${title}</h3><p>${intro}</p><div class="open">${resume?'Resume':'Open lab'} ${icon('right')}</div></div></a>`;
    }).join('')}</div></section>`;
}
function journey() {
  chrome('today');
  document.title = 'My learning path · YOG Universe';
  main.innerHTML = '<div class="jp-wrap wrap"></div>';
  mountJourney(main.firstElementChild,{grade,done,onGrade(n) {
    grade=n;
    persist();
    if (temporary) $('#storage').textContent='Changes may last only in this tab.';
  }});
}
function explore() {
  chrome('explore');
  const due = log.countDue();
  main.innerHTML = `<section class="night"><div class="wrap">
    <div class="label">${icon('star')} K–12 Discovery Studio</div>
    <h1>What will you<br><em>discover today?</em></h1>
    <div class="tools"><button class="primary" id="surprise">${icon('compass')} Surprise me</button>
    <a class="partner" href="${due?'#memories':community}">${due?icon('journal')+' Review '+due+' '+(due===1?'memory':'memories'):icon('group')+' Play together'}</a></div>
    </div></section>
    <section class="wrap block"><div class="row"><h2>Pick a subject</h2>${gradePicker()}</div>
    ${subjectCards()}</section>
    <section class="wrap block"><div class="row"><h2>Test an idea</h2></div>
      <div class="shelf demos">${Object.entries(models).map(([id,lab],n)=>
        `<a class="volume" href="#play/${id}/${firstOpen(id)}"><div class="book">
        <div class="label">${icon(lab.subject)} ${['Logic & induction','History of astronomy','Quantum physics'][n]}</div>
        <h3>${lab.title}</h3><p>${lab.intro}</p><div class="open">Investigate ${icon('right')}</div></div></a>`).join('')}</div>
    </section>${demoShelf()}`;
  selectGrade(explore);
  $('#surprise').onclick = () => {
    const all = Object.keys(subjects).flatMap(subject=>[0,1,2].map(i=>unitId(subject)+'/'+i));
    const fresh = all.filter(id=>!done.has(id));
    const pool = fresh.length?fresh:all;
    location.hash = 'play/'+pool[Math.floor(Math.random()*pool.length)];
  };
}
function together() {
  chrome('community');
  main.innerHTML = `<section class="night small"><div class="wrap"><div class="label">${icon('group')} Community</div>
    <h1>Play together</h1><p>Bring a friend, classmate or grown-up. One device is enough.</p></div></section>
    <section class="wrap block"><ol class="rounds">
      <li><h3>Make a prediction</h3><p>One person guesses what will happen. The other tries it out.</p></li>
      <li><h3>Switch roles</h3><p>Trade places for the second activity. Ask what surprised your partner.</p></li>
      <li><h3>Teach it back</h3><p>Work out the last answer together. Find an example from your day.</p></li>
    </ol><div class="row"><h2>Choose a team lab</h2>${gradePicker()}</div>${subjectCards(true)}
    <aside class="callout"><div><h3>Get or share a lesson pack</h3><p>Ask a teacher or school office for a private invitation. In School, open Community → Use invitation to check the sender. School administrators can choose Host a group to invite a class.</p></div>
    <a class="quiet" href="${school?'/k12/community.html#join':site?'./universe/#invitations':'https://yogsoftware.com/universe/#invitations'}">${school?'Join with an invitation':'Invitation guide'} ${icon('right')}</a></aside></section>`;
  selectGrade(together);
}
function demoURL(ref) {
  const [lab,id] = ref.split('/');
  return './'+demos[lab][2]+'#'+id;
}
function play(id,i,pair,fromPath=false) {
  const lab = labs[id], step = lab.steps[i], subject = lab.subject || subjectOf(id);
  const extra = !lab.subject && subject!=='ela';
  const path = n => `#play/${id}/${n}${pair?'/pair':fromPath?'/today':''}`;
  const back = pair?community:fromPath?today:'#explore/'+grade;
  const prompt = ['Player 1 predicts. Player 2 tries it.','Trade places. Player 2 predicts this time.','Work together. Can you teach this to each other?'];
  chrome(pair?'community':'explore');
  document.title = step.title+' · YOG Universe';
  main.innerHTML = `<article class="wrap work" data-subject="${subject}">
    <div class="row"><a href="${back}" class="link">${icon('back')} ${pair?'Play together':fromPath?'My learning path':lab.subject?'Explore labs':gradeLabel(grade)+' labs'}</a>
    <nav aria-label="Lab steps" class="steps">${lab.steps.map((s,n)=>`<a href="${path(n)}" ${i===n?'aria-current="step"':''} aria-label="${n+1}. ${esc(s.title)}${done.has(id+'/'+n)?', complete':''}">${done.has(id+'/'+n)?icon('check'):n+1}</a>`).join('')}</nav></div>
    <div class="label">${icon(subject)} ${subjects[subject]} &nbsp; / &nbsp; ${esc(lab.title)}</div>
    <h1>${esc(step.title)}</h1>
    ${pair?`<p class="team">${icon('group')} ${prompt[i]}</p>`:''}
    <div class="bench">
      <section><p class="task">${esc(step.task)}</p><div id="model"></div>
        <div class="tools"><button class="link" id="reset">${icon('reset')} Start over</button>
        ${'speechSynthesis' in window?`<button class="link" id="listen">${icon('speaker')} Read aloud</button>`:''}</div>
        ${extra?`<details class="reason"><summary>${subject==='math'?'Reason it out':subject==='science'?'Start from first principles':'Compare perspectives'}</summary><div id="extension"></div></details>`:''}
      </section>
      <section class="challenge">
        <div class="label">${icon('star')} Try it · ${i+1} of 3</div>
        <h2>${esc(step.question)}</h2>
        <div id="options"></div><div id="feedback" role="status"></div>
        <div id="result"></div>
      </section>
    </div>
    <div class="row bottom">
    ${subject==='math'?`<a href="${demoURL(lab.subject?'foundation/induction':related[grade])}" class="link">${icon('math')} Try a related math demo ${icon('right')}</a>`:''}
    ${lab.source?`<a class="link" target="_blank" rel="noopener noreferrer" href="${lab.source[1]}">${lab.source[0]} ↗</a>`:''}
    ${subject==='science'&&!lab.subject?`<a class="link" href="#play/model-sky/0">Earth and Sun ${icon('right')}</a>
      <a class="link" href="#play/model-light/0">Light and interference ${icon('right')}</a>`:''}
    ${school&&!lab.subject?`<a href="/k12/#lesson/${id}/${i}" class="link">Open this idea in School ${icon('right')}</a>`:''}
    <a href="${pair?'#play/'+id+'/'+i:path(i)+'/pair'}" class="link">${icon('group')} ${pair?'Play solo':'Play with a partner'}</a></div>
    </article>`;
  step.mount($('#model'));
  if (extra) (subject==='social-studies'?perspectives:principles)($('#extension'),id,i);
  $('#reset').onclick = () => play(id,i,pair,fromPath);
  if ($('#listen')) $('#listen').onclick = () => {
    speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance([step.title,step.task,$('#model').innerText,step.question,...Array.from($('#options').children,b=>b.textContent),$('#feedback').innerText,$('.reason[open] #extension')?.innerText].filter(Boolean).join('. '));
    line.lang='en-US';
    speechSynthesis.speak(line);
  };
  const options = step.choices.map((_,n)=>n);
  for (let n=options.length-1;n>0;n--) {
    const k = Math.floor(Math.random()*(n+1));
    [options[k],options[n]] = [options[n],options[k]];
  }
  for (const n of options) {
    const b = document.createElement('button');
    b.textContent = step.choices[n];
    $('#options').append(b);
    b.onclick = () => {
      for (const other of $('#options').children) other.removeAttribute('class');
      if (n!==0) {
        b.className = 'retry';
        $('#feedback').textContent = 'Try this clue. '+step.hint;
        return;
      }
      b.className = 'correct';
      for (const other of $('#options').children) other.disabled = true;
      done.add(id+'/'+i);
      persist();
      if (temporary) $('#storage').textContent = 'Mini-lab checks last only in this tab.';
      const mark = $('.steps [aria-current]');
      mark.innerHTML = icon('check');
      mark.setAttribute('aria-label', (i+1)+'. '+step.title+', complete');
      const next = [(i+1)%3,(i+2)%3].find(n=>pair?n>i:!done.has(id+'/'+n));
      const finish = next===undefined;
      $('#feedback').innerHTML = `<div class="victory">${icon('star')} ${finish?pair?'Team lab complete!':'All three ideas explored!':'You figured it out!'}</div>${esc(step.idea)}`;
      $('#result').innerHTML = `<div id="keep"></div><a class="primary" href="${finish?back:path(next)}">${finish?(fromPath?'See my next step':'Choose another lab'):pair?'Switch roles':'Next activity'} ${icon('right')}</a>`;
      log.mount($('#keep'),{id:id+'/'+i,title:step.title,idea:step.idea});
      $('#result summary').focus({preventScroll:true});
      $('#feedback').scrollIntoView({block:'nearest'});
    };
  }
}

function modal(title,content) {
  dialog.innerHTML = `<div class="row"><h2 id="dialog-title">${esc(title)}</h2><button class="x" aria-label="Close">×</button></div>${content}`;
  dialog.querySelector('.x').onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function confirmAction(title, body, action, fn) {
  modal(title, `<p>${esc(body)}</p><div class="tools"><button class="quiet" id="cancel">Cancel</button>
    <button class="primary" id="yes">${esc(action)}</button></div>`);
  $('#cancel').onclick = () => dialog.close();
  $('#yes').onclick = () => { dialog.close(); fn(); };
}
function source(id) {
  const [unit, part] = id.split('/');
  if (Object.hasOwn(models,unit)) return [models[unit].title,'#play/'+id,models[unit].subject];
  if (Object.hasOwn(labs,unit)) return [gradeLabel(gradeOf(unit))+' · '+subjects[subjectOf(unit)],'#play/'+id,subjectOf(unit)];
  if (unit==='community') return ['Star relay',school?'/k12/community.html#play':'','science'];
  if (unit==='quest') return ['Studio quest',site?'':'./index.html#quest/'+part,'ela'];
  return [demos[unit][0],demoURL(id),'math'];
}
function recall(entry) {
  const [label,href] = source(entry.id);
  const [unit,index] = entry.id.split('/');
  const step = labs[unit]?.steps[index];
  modal(entry.title, `<div class="label">${label}</div>
    <p>Try to explain this idea in your own words. Can you give an example?</p>
    ${step?`<details class="clue"><summary>Reopen the experiment</summary><p>${esc(step.task)}</p><div id="replay"></div></details>`:''}
    <button class="primary" id="show-idea">Reveal my memory</button>
    <div id="answer" hidden>
      <p class="recall-idea">${esc(entry.idea)}</p>
      <p>${esc([entry.mood,entry.note].filter(Boolean).join(' · '))}</p>
      <div class="tools"><button class="primary" id="got">I remembered</button>
      <button class="quiet" id="again">Try again tomorrow</button></div>
      ${href?`<a class="link" href="${href}">Revisit activity ${icon('right')}</a>`:''}
    </div>`);
  if (step) step.mount($('#replay'));
  $('#show-idea').onclick = () => {
    $('#show-idea').hidden = true;
    $('#answer').hidden = false;
    $('#got').focus();
  };
  function rate(remembered) {
    const next = log.review(entry.id,remembered);
    dialog.close();
    memories(next?`Next review for “${next.title}” · ${log.date(next.due)}`:'This memory was removed.');
    $('#message').focus();
  }
  $('#got').onclick = () => rate(true);
  $('#again').onclick = () => rate(false);
}
function memories(message='') {
  chrome('memories');
  const entries = log.list(), due = entries.filter(m=>m.due<=log.day()).length;
  main.innerHTML = `<section class="night small"><div class="wrap">
    <div class="label">${icon('journal')} ${entries.length} saved · ${due} ready to review</div>
    <h1>Memory log</h1>
    ${entries.length?`<button id="review" class="primary">${icon('star')} ${due?'Start review':'Practice early'}</button>`:'<p>Save something you want to remember after a discovery.</p>'}
    </div></section>
    <section class="wrap block">
      <div class="row"><h2>${entries.length?'Your discoveries':'Your first memory'}</h2>
        <div class="tools"><button class="link" id="import">Import</button>
        <input type="file" hidden accept=".json,application/json" id="file">
        ${entries.length?'<button class="link" id="export">Export JSON</button><button class="link" id="clear">Clear log</button>':''}</div>
      </div>
      <p>Review after 1 day, then at intervals of 7, 21, 45 and 90 days. Choose “Try again tomorrow” for a shorter gap.</p>
      <p class="privacy">${log.temporary?'Browser storage is unavailable. Export now to keep these memories.':'This log is shared by everyone using this browser profile. Keep exported files private.'}</p>
      <p id="message" tabindex="-1" role="status">${esc(message)}</p>
      <div id="entries"></div>
      ${entries.length?'':`<div class="callout"><div><h3>What made you smile?</h3><p>Try a lab, solve a question and open “Save a memory” to add the idea and a feeling.</p></div>
        <a class="primary" href="#explore">Explore labs ${icon('right')}</a></div>`}
    </section>`;
  for (const m of entries) {
    const [label,href,subject] = source(m.id);
    const entry = document.createElement('article');
    entry.className = 'entry';
    entry.dataset.subject = subject;
    entry.innerHTML = `<div class="stamp"></div><div>
      <div class="label">${label} · ${log.date(m.created)}</div><h3>${esc(m.title)}</h3>
      ${m.mood||m.note?`<p class="joy">${m.mood?`<strong>${esc(m.mood)}</strong> `:''}${esc(m.note)}</p>`:''}
      <details><summary>What I learned</summary><p>${esc(m.idea)}</p></details>
      <div class="tools">${href?`<a href="${href}">Revisit activity</a>`:''}<button class="edit">Edit</button><button class="remove">Delete</button></div>
      </div><div class="timing"><strong>${m.due<=log.day()?'Ready today':log.date(m.due)}</strong>
      <span>${m.reviews} ${m.reviews===1?'review':'reviews'}</span>
      <button class="quiet">${m.due<=log.day()?'Review':'Practice early'}</button></div>`;
    entry.querySelector('.quiet').onclick = () => recall(m);
    entry.querySelector('.edit').onclick = () => {
      modal('Edit memory','<div id="editor"></div>');
      log.mount($('#editor'),m,'#memories',()=>{ dialog.close(); memories('Memory updated.'); });
    };
    entry.querySelector('.remove').onclick = () => confirmAction('Delete memory?',m.title,'Delete',()=>{
      log.remove(m.id);
      memories(log.temporary?'Removed from this tab only.':'Memory deleted.');
    });
    $('#entries').append(entry);
  }
  if (entries.length) {
    $('#review').onclick = () => recall(entries[0]);
    $('#clear').onclick = () => confirmAction('Clear memory log?','Delete all saved memories and review dates in this browser? This cannot be undone.','Clear log',()=>{
      log.clear();
      memories(log.temporary?'Cleared this tab only. Earlier browser data may remain.':'Memory log cleared.');
    });
    $('#export').onclick = log.download;
  }
  $('#import').onclick = () => $('#file').click();
  $('#file').onchange = async e => {
    const input = e.target, file = input.files[0];
    input.value = '';
    if (!file) return;
    try {
      if (file.size>5*1024*1024) throw new Error('Too large');
      const raw = await file.text();
      if (!input.isConnected) return;
      const count = log.restore(raw);
      memories(`Added ${count} new memories. Existing entries were kept.`);
    } catch {
      if (input.isConnected) $('#message').textContent = 'Choose a YOG memories JSON file. Your log is unchanged.';
    }
  };
}
function route(event) {
  if (dialog.open) dialog.close();
  window.speechSynthesis?.cancel();
  load();
  const [page,unit,part,pair] = location.hash.slice(1).split('/');
  if ((page==='explore'||page==='community') && /^(?:[0-9]|1[0-2])$/.test(unit)) grade=Number(unit);
  document.title = (page==='memories'?'Memory log':page==='community'?'Community':'Explore')+' · YOG Universe';
  if (page==='memories') {
    memories();
    if (unit==='review' && log.countDue()) {
      history.replaceState(null,'','#memories');
      recall(log.list()[0]);
    }
  }
  else if (page==='community') together();
  else if (page==='play' && Object.hasOwn(labs,unit) && /^[0-2]$/.test(part)) {
    if (!Object.hasOwn(models,unit)) grade = gradeOf(unit);
    persist();
    play(unit,Number(part),pair==='pair',pair==='today');
  } else if (!school && (!page || page==='today')) {
    journey();
  } else explore();
  if (event && !dialog.open) {
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
$('.skip').onclick = event => {event.preventDefault(); main.focus();};
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted) route();});
window.addEventListener('storage',e=>{
  if (e.key===progressKey || e.key===null) load();
  if (!main.querySelector('.sk-dialog[open]') && main.querySelector('.jp-wrap') && [progressKey,pathKey,log.key,'yog.study-shelf.v1','yog.math-labs.v1',null].includes(e.key)) journey();
  if (!dialog.open && location.hash==='#memories' && (e.key===log.key || e.key===null)) memories();
});
route();
