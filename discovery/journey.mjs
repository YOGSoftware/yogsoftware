import {mountSkills} from './skills-view.mjs';
import {readSkills,suggestion,stepFor,status} from './skills.mjs';
import {stem} from './stem.mjs';
import {stories} from './stories.mjs';
import {goals, milestonesFor, coursesFor} from './routes.mjs';
import {mountCoverage, coverageFor} from './coverage.mjs';
import {mountShelf, resourceCounts} from './shelf.mjs';
import {getPath, savePath, dailyRoute, printableRoute, subjects, subjectOf, gradeOf, gradeLabel, bandFor} from './path-state.mjs';

const labs = {...stem,...stories};
const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyphs = {
  sun:'M3 17h18M6 14a6 6 0 1 1 12 0M5 20h14M2 13h1m18 0h1M4 6l1 1m14 0 1-1m-8-4v2',
  arrow:'M3 12h17m-6-6 6 6-6 6', down:'m6 9 6 6 6-6',
  goal:'M5 22V3m0 1c6-5 8 4 15 0v10c-7 4-9-5-15 0',
  chart:'M3 20V4m0 16h18M8 16v-3m5 3V9m5 7V5',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  files:'M2 7V4h7l2 3h11v13H2zM2 10h20',
  math:'M3 21V3l18 18H3Zm5-5v-3l3 3H8Zm4-12 8 8m-6-9 7 7',
  science:'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  'social-studies':'M12 2a10 10 0 1 0 .01 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  pencil:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5M5 15l4 4',
  check:'m4 12 5 5L20 6', save:'M4 14v6h16v-6M12 3v12m-5-5 5 5 5-5',
  review:'M4 4v6h6M4 10a8.4 8.4 0 1 1 1 7',
  compass:'M12 2a10 10 0 1 0 .01 0M17 7l-3 7-7 3 3-7Z'
};
const icon = key => `<svg class="jp-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[key==='ela'?'book':key]}"/></svg>`;

function trail(steps,active) {
  return `<div class="jp-trail" role="group" aria-label="Choose an idea to practice">
    <svg viewBox="0 0 800 50" preserveAspectRatio="none" aria-hidden="true">
      <path d="M100 32C175 32 218 14 300 14S420 32 500 32 620 14 700 14"/></svg>
    ${steps.map(step=>{
      const subject = subjectOf(step.unit);
      return `<button type="button" class="jp-stop${step.complete?' jp-complete':''}" data-stop="${step.unit}"
          aria-pressed="${step===active}" aria-label="${subjects[subject]}, ${esc(step.skill)}, ${step.complete?'explored':step.checks+' of 3 activities'}">
        <span>${icon(step.complete?'check':subject)}</span>
        <strong>${esc(step.skill)}</strong><small>${subjects[subject]}</small></button>`;
    }).join('')}
  </div>`;
}

function projectPlan(path,grade,app) {
  const goal = goals.find(g=>g.id===path.goal);
  const milestones = milestonesFor(goal.id);
  return `<section class="jp-plan" aria-label="Projects for my goal">
    <div class="jp-row"><h2>${esc(goal.title)}</h2><button type="button" class="jp-link" data-print>${icon('save')} Download path</button></div>
    <p>${esc(goal.description)}</p>
    <ol>${milestones.map((m,i)=>{
      const id = goal.id+'/'+i;
      const here = bandFor(grade)===i;
      return `<li ${here?'aria-current="step"':''}>
        <div class="jp-kicker">Grades ${m.band}${here?' · Here now':''}</div>
        <h3>${esc(m.title)}</h3><p>${esc(m.task)}</p>
        <label><input type="checkbox" data-project="${id}" ${path.projects.includes(id)?'checked':''} aria-label="I finished the project, ${esc(m.title)}"> Project done</label>
        <div class="jp-grades" role="group" aria-label="Practice by grade">
          ${Array.from({length:13},(_,g)=>g).filter(g=>bandFor(g)===i).map(g=>
            `<button type="button" data-visit="${g}" ${g===grade?'aria-current="true"':''} aria-label="Explore ${gradeLabel(g)}">${g||'K'}</button>`).join('')}
        </div>
      </li>`;
    }).join('')}</ol>
    <h3>High school courses to ask about</h3>
    <div class="jp-courses">${coursesFor(goal.id).map(c=>app ?
      `<button type="button" data-course="${c.code}">${esc(c.title)} ${icon('book')}</button>` :
      `<span>${esc(c.title)}</span>`).join('')}</div>
    <p class="jp-note">These are ideas to explore. Ask a teacher or counselor which courses your school offers and what your next program requires.</p>
  </section>`;
}

function downloadPlan(goal,grade) {
  const file = new Blob([printableRoute(goal,grade)],{type:'text/plain;charset=utf-8'});
  const link = document.createElement('a');
  link.download = 'YOG-'+goal+'-grade-'+grade+'.txt';
  link.href = URL.createObjectURL(file);
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
}

function extensions(base,grade,done,studio) {
  let records;
  try { records = JSON.parse(localStorage.getItem('yog.math-labs.v1'))?.labs; } catch { /* Optional. */ }
  const demos = Object.entries(window.mathCourse || {}).flatMap(([lab,lessons])=>
    Object.entries(lessons).map(([id,item])=>({
      lab,id,...item,complete:Array.isArray(records?.[lab]?.done)&&records[lab].done.includes(id)
    })));
  const related = demos.filter(d=>d.grade===grade);
  const demo = related.find(d=>!d.complete) || related[0];
  const experiment = ['proof','sky','light'].flatMap(s=>[0,1,2].map(n=>'model-'+s+'/'+n));
  const extra = experiment.filter(id=>done.has(id)).length;
  const cards = [
    [base+'explore.html#explore/'+grade,'compass','Explore labs',gradeLabel(grade)+' · Play solo or together'],
    [demo ? base+(demo.lab==='history'?'math-history':demo.lab)+'-demo.html#'+demo.id : base+'math-labs.html','math','Math demos',demos.filter(d=>d.complete).length+' / '+demos.length+' · '+(demo?.label||'Choose a demo')],
    [base+'explore.html#play/'+(experiment.find(id=>!done.has(id))||experiment[0]),'science','Test an idea',extra+' / 9 · Proof, astronomy & light']
  ];
  if (studio) cards.push([base+'index.html','book','Studio quests',studio.count+' / '+studio.total+' · Open the studio']);
  return `<section class="jp-extras" aria-label="More ways to learn">${cards.map(([url,glyph,title,text])=>
    `<a href="${url}">${icon(glyph)}<span>${title}<small>${esc(text)}</small></span></a>`).join('')}</section>`;
}

// School passes its live practice evidence and plan. The public edition only
// reads the local activity checks. Changing the goal never edits either set.
export function mountJourney(host,{grade,done,practiced=new Set(),planned=[],app=false,guest=true,owner="guest",onGrade,studio}) {
  const base = app ? '/learn/' : './';
  const explore = app ? '/learn/explore.html' : '';
  const path = getPath(owner);
  const state=readSkills(owner);
  const data = {done,practiced,app};
  const completed = coverageFor(data).completed;
  const due = window.yogMemory.countDue();
  const date = new Date().toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});
  const view = document.createElement('div');
  view.className = 'jp';
  host.replaceChildren(view);
  const find = s=>view.querySelector(s);
  let panel = 'progress', activeUnit, coverage;
  view.innerHTML = `<div class="jp-heading">
      <h1>My learning path</h1>
      <div class="jp-picks">
        <label class="jp-select jp-goal">${icon('goal')}<span>Goal</span>
          <select id="goal" aria-label="My learning goal">${goals.map(g=>`<option value="${g.id}">${esc(g.title)}</option>`).join('')}</select>${icon('down')}</label>
        <label class="jp-select"><select id="grade" aria-label="Choose grade">${Array.from({length:13},(_,g)=>`<option value="${g}">${gradeLabel(g)}</option>`).join('')}</select>${icon('down')}</label>
      </div>
    </div>
    <div class="jp-status" role="status"></div>
    ${due?`<a class="jp-due" href="${explore}#memories/review">${icon('review')} Warm up with ${due} ${due===1?'memory':'memories'} ready for review ${icon('arrow')}</a>`:''}
    <div class="jp-stage"></div>
    <div class="jp-options" role="group" aria-label="View more of my path">
      <button type="button" data-panel="progress" aria-controls="jp-progress">${icon('chart')} Progress <b>${completed}/52</b></button>
      <button type="button" data-panel="skills" aria-controls="jp-skills">${icon('check')} Skills</button>
      <button type="button" data-panel="goals" aria-controls="jp-goals">${icon('goal')} Goal path</button>
      <button type="button" data-panel="sheets" aria-controls="jp-sheets">${icon('files')} Materials <b hidden></b></button>
    </div>
    <div id="jp-progress" class="jp-panel"></div>
    <div id="jp-skills" class="jp-panel" hidden></div>
    <div id="jp-goals" class="jp-panel" hidden></div>
    <div id="jp-sheets" class="jp-panel" hidden></div>
    <div class="jp-related"></div>
    <p class="jp-fine">${app&&!guest?'School lessons sync to your account. ':''}Skill checks, goals, projects, mini-labs and saved materials belong to this browser profile. ${app&&guest?'Guest lessons stay here too. ':''}Practice shows what you’ve tried. It doesn’t certify mastery.</p>`;
  find('#goal').value = path.goal;
  function persist() {
    find('.jp-status').textContent = savePath(path,owner) ? '' : 'Storage unavailable. Goal and project changes last for this visit.';
  }
  function selectPanel(id) {
    panel = id;
    for (const button of view.querySelectorAll('[data-panel]')) {
      const current = button.dataset.panel===id;
      button.setAttribute('aria-pressed',String(current));
      find('#jp-'+button.dataset.panel).hidden = !current;
    }
  }
  function updateBadge() {
    const {saved} = resourceCounts(activeUnit);
    const badge = find('[data-panel=sheets] b');
    badge.textContent = saved+' saved';
    badge.hidden = !saved;
  }
  view.addEventListener('yog-shelf-change',()=>{coverage.refreshMaterials(); updateBadge();});
  let test;
  function show(selected,keepSkills=false) {
    const context={grade,goal:path.goal,done:guest?done:new Set(),practiced,planned,state,guest,owner,day:window.yogMemory.day()};
    const focus=selected?null:suggestion(context);
    const {steps,active,next} = dailyRoute({goal:path.goal,grade,done,practiced,planned,selected:selected||focus?.split('/')[0]});
    activeUnit = active.unit;
    const lab = labs[activeUnit], subject = subjectOf(activeUnit);
    const plannedNext = next===active && planned.includes(activeUnit);
    const action = focus?'Practice this idea':active.checks===3 ? 'Play again' : active.checks ? 'Continue lab' : 'Start mini-lab';
    const labLink = id=>{
      const open = id===activeUnit ? (focus?Number(focus.split("/")[1]):active.index) : [0,1,2].find(i=>!done.has(id+'/'+i));
      return explore+'#play/'+id+'/'+(open??0)+'/today';
    };
    find('#grade').value = String(grade);
    find('.jp-stage').innerHTML = `<section class="jp-landscape" aria-label="${gradeLabel(grade)} activities">
      <div class="jp-hero">
        <div class="jp-copy" aria-live="polite">
          <div class="jp-kicker">${icon('sun')} ${esc(date)} <span>·</span> ${next ? plannedNext?'My plan':subjects[subject] : '4 of 4 explored'}${active.checks && !active.complete ? ' · '+active.checks+'/3 done' : ''}</div>
          <h2 tabindex="-1">${esc(lab.title)}</h2>
          <p>${focus?`<strong>${status(focus,context)==='practice'?'Try again':state.favorites.includes(focus)?'From your interests':'Up next'} · ${esc(stepFor(focus).title)}</strong> `:''}${esc(active.why)}</p>
          <div class="jp-actions">
            <a class="jp-start" href="${labLink(activeUnit)}">${action} ${icon('arrow')}</a>
            ${app?`<button type="button" data-start="k12:${activeUnit}">${practiced.has(activeUnit)?'Revisit lesson':'Full lesson'}</button>`:
            `<a href="#play/${activeUnit}/0/pair">Play together</a>`}
            <button type="button" data-quiz>${icon('check')} Take a test</button>
          </div>
        </div>
        ${trail(steps,active)}
      </div>
      <div class="jp-try">
        ${icon('pencil')}<p><strong>Try it</strong> ${esc(active.project)}</p>
        ${!next&&grade<12?`<button class="jp-link" type="button" data-advance>Try grade ${grade+1} ${icon('arrow')}</button>`:
          `<button class="jp-link" type="button" data-guide>${!next?'See final project':'View goal path'} ${icon('arrow')}</button>`}
      </div></section>`;
    for (const button of view.querySelectorAll('[data-stop]')) button.onclick=()=>{
      const id = button.dataset.stop;
      show(id);
      find('[data-stop="'+id+'"]').focus({preventScroll:true});
    };
    const advance = find('[data-advance]');
    if (advance) advance.onclick=()=>pickGrade(grade+1);
    const guide = find('[data-guide]');
    if (guide) guide.onclick=()=>reveal('goals');
    if(!keepSkills) test=mountSkills(find('#jp-skills'),{...context,activeUnit},{
      explore,refresh:()=>show(undefined,true),reveal:()=>reveal('skills')
    });
    find('[data-quiz]').onclick=()=>{
      selectPanel('skills');
      test();
    };
    coverage = mountCoverage(find('#jp-progress'),{...data,grade,unit:activeUnit,onPick:unit=>pickGrade(gradeOf(unit),unit)});
    find('#jp-goals').innerHTML = projectPlan(path,grade,app);
    for (const button of view.querySelectorAll('[data-visit]')) button.onclick=()=>pickGrade(Number(button.dataset.visit));
    find('[data-print]').onclick = ()=>downloadPlan(path.goal,grade);
    for (const check of view.querySelectorAll('[data-project]')) check.onchange=()=>{
      path.projects = path.projects.filter(id=>id!==check.dataset.project);
      if (check.checked) path.projects.push(check.dataset.project);
      persist();
    };
    const sheets = find('#jp-sheets');
    sheets.innerHTML = '<div></div>';
    mountShelf(sheets.firstElementChild,{unit:activeUnit,school:app,labLink});
    if (app) sheets.insertAdjacentHTML('beforeend',`<div class="jp-links">
      <button class="jp-link" type="button" data-download-grade="${grade}">${icon('save')} Download ${gradeLabel(grade)} workbook</button>
      <button class="jp-link" type="button" data-connections="k12:${activeUnit}">${icon('compass')} See connected skills</button>
      <button class="jp-link" type="button" data-plan-node="k12:${activeUnit}">${icon('goal')} ${planned.includes(activeUnit)?'Remove from my plan':'Add to my plan'}</button>
    </div>`);
    updateBadge();
    find('.jp-related').innerHTML = extensions(base,grade,done,studio);
    selectPanel(panel);
  }
  function pickGrade(n,unit) {
    grade=n;
    onGrade(grade);
    show(unit);
    find('.jp-copy h2').focus({preventScroll:true});
    find('.jp-heading').scrollIntoView({block:'start'});
  }
  function reveal(id) {
    selectPanel(id);
    const options = find('.jp-options');
    find('[data-panel='+id+']').focus({preventScroll:true});
    if (options.getBoundingClientRect().bottom+250>innerHeight || options.getBoundingClientRect().top<0)
      options.scrollIntoView({block:'start'});
  }
  for (const button of view.querySelectorAll('[data-panel]')) button.onclick=()=>reveal(button.dataset.panel);
  find('#goal').onchange=e=>{
    path.goal=e.target.value;
    persist();
    panel='goals';
    show();
  };
  find('#grade').onchange=e=>{
    grade=Number(e.target.value);
    onGrade(grade);
    show();
  };
  show();
}
