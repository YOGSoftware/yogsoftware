import {idsFor,levels,states,stepFor,depthFor,cleanState,saveSkills,status,
  recordResults,meetsTarget,scopeUnits,ranked,makeTest} from './skills.mjs';
import {transfer} from './transfer.mjs';
import {gradeOf,gradeLabel,subjectOf,subjects} from './path-state.mjs';
import {goals,routeFor} from './routes.mjs';
import {principles} from './principles.mjs';
import {perspectives} from './perspectives.mjs';

const esc = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unitOf = id=>id.split('/')[0];
const label = unit=>gradeLabel(gradeOf(unit))+' · '+subjects[subjectOf(unit)];
const options = (pairs,current)=>pairs.map(([id,title])=>`<option value="${id}" ${id===current?'selected':''}>${esc(title)}</option>`).join('');
const chip = state=>`<span class="sk-chip" data-state="${state}">${states[state]}</span>`;
const modes = {quick:'Quick check',single:'One per concept',pair:'Both checks',challenge:'New situations'};
const evidence = ['No correct check yet','Core idea ✓','New situation ✓','Both checks ✓'];

export function mountSkills(host,ctx,{explore,refresh,reveal}) {
  const {state,goal,owner}=ctx;
  const goalLabel=goals.find(g=>g.id===goal).title;
  const find=s=>host.querySelector(s);
  const scopes=[['goal','Goal + current plan'],['unit',label(ctx.activeUnit)],['grade',gradeLabel(ctx.grade)+' · all subjects']];
  if(ctx.planned.length) scopes.push(['plan','My plan only']);
  scopes.push(['all','All K–12']);
  const filters=[['any','All concepts'],['star','My interests'],['open','Below my target'],...Object.entries(states)];
  let inProgress=false;
  let scope='goal',filter='any',saved=true,shown=[],mode='quick';
  host.innerHTML=`<section class="sk-board">
    <div class="sk-line"><div><div class="jp-kicker">${esc(goalLabel)}</div><h2>My skills</h2></div>
      <button type="button" data-test class="sk-go">Take a test</button></div>
    <div class="sk-tools">
      <label>Focus<select data-scope>${options(scopes,scope)}</select></label>
      <label>Show<select data-filter>${options(filters,filter)}</select></label>
    </div>
    <div data-chart aria-live="polite"></div>
    <details class="sk-help"><summary>How do my targets work?</summary>
      <p>One correct check or a completed activity means you’re building a skill. Get the core idea and a new situation right to show mastery here. A miss starts a fresh pair. Try again whenever you like.</p>
      <p><b>Just a taste</b> aims for one correct check. <b>Use it</b> aims for both. <b>Go deeper</b> adds a successful return on another day. Pick a depth for each subject and goal. Star an idea to see it sooner.</p>
      <p>These are practice estimates based on a small set of questions. They don’t award credits. Checks and interests stay in this browser for ${ctx.guest?'guests':'this account'}. Anyone using this browser profile may be able to read local data.</p>
      <button type="button" data-clear>Clear checks and interests</button>
    </details>
    <p data-warn role="status"></p>
    <div data-units></div>
    </section><dialog class="sk-dialog" aria-labelledby="sk-title"></dialog>`;
  const dialog=find('dialog');
  const labLink=id=>`<a class="sk-link" href="${explore}#play/${id}/today">Practice in lab →</a>`;
  const eligible=(id,f)=>f==='any'||(f==='star'?state.favorites.includes(id):f==='open'?!meetsTarget(id,ctx):status(id,ctx)===f);
  function draw() {
    const units=scopeUnits(ctx,scope),all=units.flatMap(idsFor);
    shown=all.filter(id=>eligible(id,filter));
    const counts=Object.keys(states).map(s=>[s,all.filter(id=>status(id,ctx)===s).length]);
    find('[data-chart]').innerHTML=`<div class="sk-line"><strong>${all.filter(id=>meetsTarget(id,ctx)).length} of ${all.length} at my target</strong>
      <span>${shown.length} shown</span></div>
      <div class="sk-bar" aria-hidden="true">${counts.map(([s,n])=>n?`<span data-state="${s}" style="flex:${n}"></span>`:'').join('')}</div>
      <div class="sk-key">${counts.map(([s,n])=>`<button data-mark="${s}" aria-pressed="${filter===s}">${chip(s)} ${n}</button>`).join('')}</div>`;
    find('[data-test]').disabled=!shown.length;
    find('[data-units]').innerHTML=shown.length?units.map(unit=>{
      const ids=idsFor(unit).filter(id=>shown.includes(id));
      if(!ids.length) return '';
      const key=goal+'/'+subjectOf(unit);
      const auto=depthFor({levels:{}},goal,unit);
      return `<section class="sk-unit"><div class="sk-line"><h3>${label(unit)}</h3>
        <label>Depth <select data-depth="${key}" aria-label="${label(unit)} depth">${options([['','Goal · '+levels[auto]],...Object.entries(levels)],state.levels[key]||'')}</select></label></div>
        ${ids.map(id=>{
          const title=esc(stepFor(id).title),star=state.favorites.includes(id),r=state.records[id];
          const detail=r?(r.retained?'Remembered on a later day':evidence[r.pass]):status(id,ctx)==='learning'?'Practiced in a lesson':'';
          return `<div class="sk-item"><button type="button" data-star="${id}" aria-label="Interested in ${title}" aria-pressed="${star}">${star?'★':'☆'}</button>
            <div><b>${title}</b><small>${detail}${meetsTarget(id,ctx)?' · Target met':r?.pass===3?' · Check again another day':''}</small></div>
            ${chip(status(id,ctx))}
            <div class="sk-actions"><button data-study="${id}">Explore</button><button data-one="${id}" aria-label="Test ${title}">Test</button></div></div>`;
        }).join('')}</section>`;
    }).join(''):'<p>No matches here. Change the filter or star a concept to add it to your interests.</p>';
  }
  function persist() {
    saved=saveSkills(state,owner);
    find('[data-warn]').textContent=saved?'':'Storage unavailable. Changes last for this visit.';
    refresh();
    draw();
  }
  function frame(title,body,kicker=goalLabel) {
    dialog.innerHTML=`<div class="sk-line"><div class="jp-kicker">${esc(kicker)}</div><button type="button" data-close aria-label="Close">×</button></div>
      <h2 tabindex="-1" id="sk-title">${esc(title)}</h2>${body}`;
    if(!dialog.open) dialog.showModal();
    dialog.querySelector('h2').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function study(id,deep=false) {
    const unit=unitOf(id),subject=subjectOf(unit),step=stepFor(id);
    const level=deep?'stretch':depthFor(state,goal,unit);
    const project=routeFor(goal,gradeOf(unit)).find(s=>s.unit===unit).project;
    frame(step.title,`<p>${esc(step.idea)}</p>
      ${level!=='taste'?`<p>${esc(step.task)}</p><div data-model></div>`:''}
      ${level==='stretch'?`<h3>Make it yours</h3><p>${esc(project)}</p><div data-extra></div>
        <button data-hard="${id}">Try a new situation</button>`:`<button data-deep="${id}">Go deeper</button>`}
      <div class="sk-foot">${labLink(id)}<button class="sk-go" data-one="${id}">Test this skill</button></div>`,label(unit)+' · '+levels[level]);
    if(level!=='taste') step.mount(find('[data-model]'));
    if(level==='stretch'&&subject!=='ela') (subject==='social-studies'?perspectives:principles)(find('[data-extra]'),unit,Number(id.split('/')[1]));
  }
  function setup(ids=shown,selected=mode) {
    if(!ids.length) {
      filter='any';
      find('[data-filter]').value=filter;
      draw();
      ids=shown;
    }
    mode=selected;
    frame('Take a test',`<p>${ids.length===1?esc(stepFor(ids[0]).title):`${ids.length} concepts · ${esc(scopes.find(([id])=>id===scope)[1])} · ${esc(filters.find(([id])=>id===filter)[1])}`}</p>
      <div class="sk-modes">${Object.entries(modes).map(([id,title],i)=>`<button data-mode="${id}" aria-pressed="${mode===id}"><b>${title} · ${makeTest(ctx,ids,id).length}</b>
        <small>${['Up to six, starting with practice needs, plans and interests.','Check the next skill for each idea in your selection.','Core idea first, then apply it in a different setting.','Apply each idea in an unfamiliar example.'][i]}</small></button>`).join('')}</div>
      <p>No timer. Choose “I’m not sure” to flag an idea for practice. Finish early to keep your answered questions.</p>
      <div class="sk-foot"><button data-board>Choose concepts</button><button data-begin class="sk-go">Start test</button></div>`);
    for(const button of dialog.querySelectorAll('[data-mode]')) button.onclick=()=>{
      mode=button.dataset.mode;
      for(const b of dialog.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed',String(b===button));
    };
    find('[data-begin]').onclick=()=>run(makeTest(ctx,ids,mode));
  }
  function run(queue) {
    const answers=[];
    function finish() {
      inProgress=false;
      ctx.day=window.yogMemory.day();
      recordResults(state,answers,ctx.day);
      persist();
      report(answers);
    }
    function ask() {
      const {id,kind}=queue[answers.length],step=stepFor(id),core=kind==='core',q=core?step:transfer[id];
      const order=q.choices.map((_,i)=>i);
      for(let i=order.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [order[i],order[j]]=[order[j],order[i]];
      }
      frame(step.title,`<progress aria-label="Questions answered" value="${answers.length}" max="${queue.length}"></progress>
        ${core?`<p>${esc(step.task)}</p><div data-model></div>`:''}
        <h3>${esc(q.question)}</h3>
        <div class="sk-choices">${order.map((i,n)=>`<button data-choice="${i}" aria-pressed="false"><b>${'ABCD'[n]}</b>${esc(q.choices[i])}</button>`).join('')}
        <button data-choice="-1" aria-pressed="false">I’m not sure</button></div>
        <div class="sk-foot"><span>${label(unitOf(id))}</span>
        ${answers.length?`<button data-early>Finish with ${answers.length} answered</button>`:''}
        <button class="sk-go" data-next disabled>${answers.length+1===queue.length?'See results':'Next question'}</button></div>`,
        `${answers.length+1} / ${queue.length} · ${core?'Core idea':'New situation'}`);
      if(core) step.mount(find('[data-model]'));
      if(answers.length) find('[data-early]').onclick=finish;
      let selected;
      const next=find('[data-next]'),choices=dialog.querySelectorAll('[data-choice]');
      for(const button of choices) button.onclick=()=>{
        for(const b of choices) b.setAttribute('aria-pressed',String(button===b));
        selected=Number(button.dataset.choice);
        next.disabled=false;
      };
      next.onclick=()=>{
        next.disabled=true;
        answers.push({id,kind,q,selected,correct:selected===0});
        inProgress=true;
        if(answers.length<queue.length) return ask();
        finish();
      };
    }
    ask();
  }
  function report(answers) {
    const misses=[...new Set(answers.filter(a=>!a.correct).map(a=>a.id))];
    const ids=[...new Set(answers.map(a=>a.id))];
    const next=misses[0]||ranked(ctx,ids).find(id=>!meetsTarget(id,ctx));
    frame(`${answers.filter(a=>a.correct).length} of ${answers.length} correct`,
      `<p>${ids.filter(id=>meetsTarget(id,ctx)).length} of ${ids.length} concepts at your target. ${saved?'':'Storage unavailable. Changes last for this visit.'}</p>
      ${next?`<button data-study="${next}">Explore next · ${esc(stepFor(next).title)}</button>`:'<p>You met this target. Try a deeper project or revisit the ideas on another day.</p>'}
      <div class="sk-foot"><button class="sk-go" data-board>See my skills</button><button data-retry>${misses.length?'Retry missed concepts':'Test again'}</button></div>
      ${answers.map(({q,id,kind,selected,correct})=>`<details class="sk-result" ${correct?'':'open'}><summary>${correct?'✓':'Try again ·'} ${esc(stepFor(id).title)} · ${kind==='core'?'Core':'New situation'}</summary>
        <p>${esc(q.question)}</p>${correct?'':`<p>Your choice · ${esc(q.choices[selected]||'I’m not sure')}</p>`}
        <b>${esc(q.choices[0])}</b><p>${esc(q.idea)}</p>
        <div class="sk-line">${chip(status(id,ctx))} ${labLink(id)}</div></details>`).join('')}`,'Your results');
    find('[data-retry]').onclick=()=>setup(misses.length?misses:ids,'single');
  }
  function canExit() {
    if(inProgress&&!window.confirm('Leave and discard your answers? You can finish early to keep them.')) return false;
    inProgress=false;
    return true;
  }
  dialog.oncancel=e=>{if(!canExit()) e.preventDefault();};
  host.onchange=e=>{
    const {dataset:d,value}=e.target;
    if(!e.target.closest('.sk-board')) return;
    if('scope' in d) scope=value;
    else if('filter' in d) filter=value;
    else if(d.depth) {
      if(value) state.levels[d.depth]=value;
      else delete state.levels[d.depth];
      const index=[...host.querySelectorAll('[data-depth]')].indexOf(e.target);
      persist();
      host.querySelectorAll('[data-depth]')[index]?.focus({preventScroll:true});
      return;
    } else return;
    draw();
  };
  host.onclick=e=>{
    if(e.target.closest('.sk-link')) dialog.close();
    const button=e.target.closest('button');
    if(!button) return;
    const d=button.dataset;
    if('close' in d&&canExit()) dialog.close();
    if('board' in d) {dialog.close();reveal();}
    if('test' in d) setup();
    if(d.mark) {filter=filter===d.mark?'any':d.mark;find('[data-filter]').value=filter;draw();find('[data-mark="'+d.mark+'"]').focus({preventScroll:true});}
    if(d.star) {
      state.favorites=state.favorites.includes(d.star)?state.favorites.filter(id=>id!==d.star):[...state.favorites,d.star];
      persist();
      find('[data-star="'+d.star+'"]')?.focus({preventScroll:true});
    }
    if(d.study||d.deep) study(d.study||d.deep,!!d.deep);
    if(d.one||d.hard) setup([d.one||d.hard],d.hard?'challenge':'single');
    if('clear' in d) frame('Clear your skill checks?',`<p>This removes this profile’s checks, interests and depth choices in this browser. Lessons and memories stay here.</p><div class="sk-foot"><button data-close>Cancel</button><button data-confirm>Clear my checks</button></div>`);
    if('confirm' in d) {Object.assign(state,cleanState());dialog.close();persist();}
  };
  draw();
  return ()=>setup();
}
