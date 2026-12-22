// Shared by the installed school, the learning studio and the company website.
'use strict';
const {lab,edition} = document.documentElement.dataset;
const site = edition === 'site';
const installed = !site && (document.documentElement.dataset.edition === 'portable' || location.pathname.startsWith('/learn/'));
const graph = lab === 'function';
const $ = sel => document.querySelector(sel);
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
  history:'M3 20h18M4 17h16M6 17V9m4 8V9m4 8V9m4 8V9M2 7l10-5 10 5Z',
  foundation:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M8 5l9 5m-1-6L7 9',
  function:'M4 3v17h17M2 15c7 0 4-9 9-9s2 9 6 9q3 0 5-7',
  arrow:'M3 12h17m-6-6 6 6-6 6', left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
  table:'M3 4h18v16H3ZM3 9h18M3 14h18M10 9v11',
  close:'M5 5l14 14m0-14L5 19', external:'M5 19 19 5M6 5h13v13',
  check:'M4 12l5 5L20 6', reset:'M4 4v6h6M4 10a8.4 8.4 0 1 1 1 7',
  compass:'M12 2a10 10 0 1 0 .01 0M17 7l-3 7-7 3 3-7Z',
  sun:'M3 17h18M6 14a6 6 0 1 1 12 0M5 20h14M2 13h1m18 0h1M4 6l1 1m14 0 1-1m-8-4v2',
  medal:'M12 2a7 7 0 1 0 .01 0M7 14l-2 8 7-3 7 3-2-8m-8-5 2 2 4-4',
  down:'m6 9 6 6 6-6', plus:'M5 12h14m-7-7v14', minus:'M5 12h14'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const collections = {
  history:{...window.mathHistory,name:'Math History Explorer',short:'History',file:'math-history-demo.html',unit:'Chapter',
    tagline:'From counting to calculus',intro:'Record a harvest in Egypt, complete a square in Baghdad and connect area with rates of change in Europe.'},
  foundation:{...window.mathFoundation,name:'Foundation Builder',short:'Foundations',file:'foundation-demo.html',unit:'Lesson',
    tagline:'From sets to number systems',intro:'Start with a handful of stones. Construct arithmetic and see why we need fractions, real numbers and complex numbers.'},
  function:{...window.mathFunctions,name:'Function Modeler',short:'Functions',file:'function-demo.html',unit:'Model',
    tagline:'From parent functions to historical models',intro:'Transform a graph, test a definition and fit models to evidence from the history of science.'}
};
const books = Object.entries(collections);
const book = collections[lab];
const dialog = $('dialog');
const number = n => String(n).padStart(2,'0');
let lesson, index;
const progress=window.mathProgress(collections,()=>{
  updateCount();
  if(book) refreshNav(); else library();
});
const done=l=>progress.completed(lab,l.id);
const editionLink = site ? 'universe/index.html' : installed ? '/k12/' : './index.html';
const homeLink = installed ? '/k12/' : './explore.html';

function updateCount() {
  $('#tally').innerHTML=icon('medal')+`<span>Progress</span> ${progress.total}/${progress.size}`;
  $('#privacy').textContent=progress.temporary?'Progress lasts for this visit only.':'Practice stays in this browser.';
}
function mast() {
  $('#mast').innerHTML=`<div class="wrap mast-inner">
    <a href="${homeLink}" class="brand"><img src="./yog-mark.png" width="34" height="34" alt="">YOG Universe</a>
    <nav aria-label="Math labs">${books.map(([id,c])=>`<a href="./${c.file}" ${id===lab?'aria-current="page"':''}>${icon(id)}${c.short}</a>`).join('')}</nav>
    <button class="plain" id="tally" data-action="progress" aria-label="View practice progress"></button>
  </div>`;
  $('#foot').innerHTML=`<a href="./math-labs.html">${icon('book')} Math labs</a>
    <a href="${homeLink}">${icon('compass')} My path</a>
    <a href="./explore.html#memories">Memory log</a>
    <span id="privacy"></span>
    <a href="${site?'./universe/privacy.html':installed?'/privacy':'./privacy.html'}#practice">Privacy</a>
    <a href="${editionLink}">${site?'Get YOG Universe':installed?'Return to School':'Learning studio'} ${icon('external')}</a>`;
  updateCount();
}
function library() {
  $('#work').innerHTML=`<div class="wrap bookshelf">
    <a class="kicker" href="${homeLink}">${icon('left')} My learning path</a><h1>Math labs</h1>
    <div class="books">${books.map(([id,c])=>{
      const last = c.lessons.find(l=>l.id===progress.last(id));
      return `<article><a class="cover" href="./${c.file}" aria-label="Start ${c.name}"><img src="./math/${id}.webp" alt=""></a>
        <div class="book-body"><div class="kicker">${icon(id)} ${progress.count(id)} of ${c.lessons.length} complete</div>
        <h2><a href="./${c.file}">${c.name}</a></h2><p>${c.intro}</p>
        <a class="primary" href="./${c.file}${last?'#'+last.id:''}">${last?'Resume · '+esc(last.title):'Start exploring'} ${icon('arrow')}</a></div></article>`;
    }).join('')}</div>
    <aside class="shelf-tools"><p>Each lab includes worked examples and practice checks. Bring your progress from another device using a saved practice file.</p>
    <button class="quiet" data-action="progress">${icon('medal')} Manage progress</button></aside></div>`;
}
function show(title,body,kind='') {
  dialog.className=kind;
  dialog.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${esc(title)}</h2><button class="square" data-action="close" aria-label="Close">${icon('close')}</button></div>${body}`;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function render() {
  if(!book) return library();
  index=Math.max(0,book.lessons.findIndex(l=>l.id===location.hash.slice(1)));
  lesson=book.lessons[index];
  progress.visit(lab,lesson.id);
  updateCount();
  document.title=lesson.title+' · '+book.name+' · YOG Universe';
  const course=window.mathCourse[lab][lesson.id];
  const url=`./explore.html#play/g${course.grade}-math/0`;
  const controls=lesson.controls.map((c,i)=>control(c,i)).join('');
  $('#work').innerHTML=`
    <section class="hero">
      <div class="wrap"><div class="hero-text">
      <div class="kicker"><i></i> Mathematics &nbsp; / &nbsp; Volume ${{history:'I',foundation:'II',function:'III'}[lab]}</div>
      <h1>${book.name}</h1><p>${book.tagline}</p></div></div>
    </section>
    <div class="wrap">
      <nav id="path" aria-label="${book.name} navigation"></nav>
      <article id="study" tabindex="-1" aria-labelledby="topic">
        <div class="topic">
          <div class="kicker">${icon(lab==='history'?'sun':lab)} ${esc(lesson.era)}</div>
          <h2 id="topic">${esc(lesson.title)}</h2>
          ${lesson.parent?`<p class="rule">${esc(lesson.chapter)}</p>`:''}
          <p class="intro">${esc(lesson.intro)}</p>
          <div class="task">${icon('compass')}<p>${esc(lesson.task)}</p></div>
          ${graph?`<div class="controls">${controls}</div>`:''}
        </div>
        <section class="plate" aria-label="Interactive ${graph?'graph':'illustration'}">
          <div class="plate-head"><span>${lesson.parent?'Transformation':esc(lesson.chapter)}</span>
            ${graph?`<button class="plain" data-action="table">${icon('table')} Table</button>`:''}
            <button class="plain" data-action="reset">${icon('reset')} Reset</button>
          </div>
          ${graph?`<div class="formula" id="formula"></div>`:''}
          <svg id="diagram" role="img" viewBox="0 0 ${graph?'580 320':'540 278'}"></svg>
          ${graph?`<div class="legend"><span><i></i>${lesson.parent?'Transformed':'Model'}</span>
            ${lesson.parent?'<label><input type="checkbox" id="compare" checked> <i></i> Parent</label>':''}
            ${lesson.points?'<span class="data">● &nbsp;Data</span>':''}
            <label class="probe-label" for="probe">Trace <output id="xy" for="probe"></output></label></div>
            <input type="range" id="probe" aria-label="Trace the graph" min="${lesson.x[0]}" max="${lesson.x[1]}" step="${lesson.x[1] <= 4 ? 0.001 : 0.01}">
            ${lesson.parent?'<div id="intervals"></div>':''}`:
            `<div class="formula" id="formula"></div>`}
          ${graph?'':`<div class="controls">${controls}</div>`}
          <p id="note"></p>
        </section>
        ${graph?'':`<section class="concept"><h3>Key idea</h3><p>${esc(lesson.principle)}</p></section>`}
        <div class="actions">
          <button class="primary" data-action="check" id="check"></button>
          <button class="plain" data-action="example">${icon('book')} ${graph?'Definition & example':'Worked example'}</button>
        </div>
      </article>
      ${window.mathReasoning(lab,lesson)}
      <div class="extras">
        <button class="plain" data-action="sources">${icon('book')} Sources & reading</button>
        <a href="${url}">${course.grade?'Grade '+course.grade:'Kindergarten'} math mini-lab ${icon('arrow')}</a>
      </div>
    </div>`;
  refreshNav();
  reset();
  if(graph) {
    const svg=$('#diagram');
    svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId); trace(e);};
    svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))trace(e);};
  }
}
function control(c,i) {
  const lo=c.choices?0:c.min, hi=c.choices?c.choices.length-1:c.max;
  const label=esc(c.label);
  return `<div class="slider">
    <div class="param"><label for="p${i}">${label}</label><output id="v${i}" for="p${i}"></output></div>
    <div class="track">
      <button data-step="-1" data-param="${i}" aria-label="Decrease ${label}">${icon('minus')}</button>
      <input type="range" min="${lo}" max="${hi}" step="${c.step||1}" id="p${i}">
      <button data-step="1" data-param="${i}" aria-label="Increase ${label}">${icon('plus')}</button>
    </div></div>`;
}
function reset() {
  lesson.controls.forEach((c,i)=>{ $('#p'+i).value=c.choices?c.choices.indexOf(c.value):c.value; });
  if(graph) {
    $('#probe').value=lesson.parent?1:lesson.x[0]+(lesson.x[1]-lesson.x[0])*.25;
    if($('#compare')) $('#compare').checked=true;
  }
  draw();
}
function trace(event) {
  const svg=$('#diagram');
  const x=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
  $('#probe').value=lesson.x[0]+(lesson.x[1]-lesson.x[0])*(x-64)/492;
  draw();
}
function parameters() {
  return lesson.controls.map((c,i)=>{
    const n=$('#p'+i).valueAsNumber;
    return c.choices?c.choices[n]:n;
  });
}
function draw() {
  const params=parameters();
  lesson.controls.forEach((c,i)=>{
    const input=$('#p'+i);
    const n=input.valueAsNumber;
    const label=String(params[i]).replace('-','−')+(c.unit||'');
    input.setAttribute('aria-valuetext',label);
    $('#v'+i).textContent=label;
    input.previousElementSibling.disabled=n<=Number(input.min);
    input.nextElementSibling.disabled=n>=Number(input.max);
  });
  const probe=graph?+$('#probe').valueAsNumber.toFixed(9):0;
  const {svg,formula,note,value,domain,range}=graph?
    window.mathPlot(lesson,params,probe,$('#compare')?.checked||false):lesson.draw(params);
  $('#diagram').innerHTML=svg;
  $('#diagram').setAttribute('aria-label',lesson.title+'. '+formula+'. '+note);
  $('#formula').textContent=formula;
  $('#note').textContent=note;
  if(graph) {
    const xy='('+fmt(probe)+', '+fmt(value)+')';
    $('#xy').textContent=xy;
    $('#probe').setAttribute('aria-valuetext',xy);
    if(lesson.parent) $('#intervals').innerHTML=`<span><b>Domain</b> ${esc(domain)}</span><span><b>Range</b> ${esc(range)}</span>`;
  }
}
const fmt=x=>Number.isFinite(x)?String(+x.toPrecision(5)).replace('-','−'):'undefined';
function traceExample() {
  const x=$('#probe').valueAsNumber;
  const [a,b,h,k]=parameters();
  const u=b*(x-h), v=lesson.parent.f(u);
  const result=Number.isFinite(v)
    ? `The parent gives f(${fmt(u)}) ≈ ${fmt(v)}. Scaling by ${fmt(a)} and adding ${fmt(k)} gives g(${fmt(x)}) ≈ ${fmt(a*v+k)}.`
    : `The parent has no real output at ${fmt(u)}, so ${fmt(x)} is outside the domain of g.`;
  return `<h3>Your trace</h3><p>At x = ${fmt(x)}, the inner input b(x − h) is ${fmt(u)}. ${result}</p>`;
}
function table() {
  const params=parameters();
  const [a,b,h]=params;
  const [lo,hi]=lesson.x;
  const probe=$('#probe').valueAsNumber;
  const observation=lesson.points;
  const [xLabel,yLabel]=lesson.axes;
  let heading,guide,rows;
  if(observation) {
    heading=[xLabel,'Observed','Model','Residual'];
    guide=`Outputs are in ${yLabel.toLowerCase()}. A residual is the observation minus the prediction. Change the model and compare the errors again.`;
    rows=observation.map(([x,y])=>{
      const estimate=lesson.f(x,params);
      return [x,y,estimate,y-estimate];
    });
  } else if(lesson.parent) {
    heading=['u','f(u)','x','g(x)'];
    guide='Read across to see where a parent point lands. The new input is x = h + u/b and the new output is g(x) = k + a·f(u). Some points may be outside the graph window.';
    const uTrace=+(b*(probe-h)).toFixed(10);
    rows=[...new Set([-2,-1,-.5,0,.5,1,2,uTrace])].sort((u,v)=>u-v).map(u=>{
      const x=h+u/b;
      const parent=lesson.parent.f(u);
      return [u,parent,x,params[3]+a*parent];
    });
  } else {
    heading=lesson.axes;
    guide='These are model predictions at the current settings. The table includes your traced input.';
    const values=[probe,...(lesson.breaks||[]),...Array.from({length:9},(_,i)=>lo+(hi-lo)*i/8)];
    rows=[...new Set(values)].sort((x,y)=>x-y).map(x=>[x,lesson.f(x,params)]);
  }
  show(observation?'Compare with observations':'Table of values',`
    <p>${esc(guide)}</p><table>
      <caption>${esc(lesson.describe(params).formula)}</caption>
      <thead><tr>${heading.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${fmt(v)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table><p>Values are rounded to five significant figures.</p>`);
}
function refreshNav() {
  const list=book.lessons;
  const current=index+1;
  const rail=list.map((l,i)=>`<a href="#${l.id}" title="${i+1}. ${esc(l.title)}" aria-label="${i+1}. ${esc(l.title)}${done(l)?', complete':''}" ${index===i?'aria-current="step"':''}><i>${done(l)?icon('check'):''}</i></a>`).join('');
  const group=graph?`<div class="modes">
    <button class="quiet" data-action="families" aria-pressed="${!!lesson.parent}">${icon('function')} Function library ${icon('down')}</button>
    <button class="quiet" data-action="cases" aria-pressed="${!lesson.parent}">${icon('history')} Historical models ${icon('down')}</button></div>`:
    `<button class="quiet" data-action="contents">${icon('list')} All ${book.unit.toLowerCase()}s ${icon('down')}</button><div class="rail">${rail}</div>`;
  $('#path').innerHTML=group+`<div class="paging">
    <span><span class="unit">${book.unit}</span> <b>${number(current)}</b> / ${list.length}</span>
    <button class="square" data-action="prev" aria-label="Previous ${book.unit.toLowerCase()}" ${index===0?'disabled':''}>${icon('left')}</button>
    <button class="square" data-action="next" aria-label="Next ${book.unit.toLowerCase()}" ${current===list.length?'disabled':''}>${icon('right')}</button></div>`;
  $('#check').innerHTML=done(lesson)?icon('check')+' Review check':'Check understanding '+icon('arrow');
}
function contents(which) {
  const items=book.lessons.map((l,i)=>({l,i})).filter(({l})=>!graph||Boolean(l.parent)===(which==='families'));
  const title=graph ? which==='families'?'Function library':'Historical models' : book.name;
  show(title,`<p>${items.filter(({l})=>done(l)).length} of ${items.length} complete</p>
    <div class="contents">${items.map(({l,i})=>`<a href="#${l.id}" ${i===index?'aria-current="step"':''}>
      <b>${done(l)?icon('check'):number(i+1)}</b><span>${esc(l.title)}<small>${esc(l.parent?l.chapter:l.era)}</small></span></a>`).join('')}</div>`, 'wide');
}
const matches={ferris:'cosine',boyle:'reciprocal',kepler:'cubic',galileo:'quadratic',huygens:'root',longitude:'absolute',postage:'step',richter:'log',radiocarbon:'exponential',hubble:'linear'};
function example(){
  const related=graph&&book.lessons.find(l=>matches[l.id]===lesson.id||matches[lesson.id]===l.id);
  show(lesson.title,`<h3>${lesson.parent?'Definition':'Key idea'}</h3><p>${esc(lesson.principle)}</p>
    ${lesson.parent?'<h3>Reading the controls</h3><p>For g(x) = a f(b(x − h)) + k, each point (u, v) moves to (h + u/b, k + av). A negative b reflects left to right and a negative a reflects top to bottom, before shifting. The scale controls skip zero to keep the transformation reversible.</p>':''}
    ${lesson.parent?traceExample():''}
    <h3>Worked example</h3><p>${esc(lesson.worked)}</p>
    <div class="tools"><button class="primary" data-action="check">Try the check ${icon('arrow')}</button>
    ${related?`<a href="#${related.id}">${esc(related.title)} ${icon('arrow')}</a>`:''}</div>`);
}
function sources(){
  const links=pairs=>pairs.map(([label,href])=>`<a href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(label)} ${icon('external')}</a>`).join('');
  show('Sources & reading',`<h3>${esc(lesson.title)}</h3><p>${esc(lesson.chapter)}</p>
    <div class="links">${links(lesson.sources||[])}</div><p>${esc(book.reference)}</p>
    <div class="links">${links(book.sources.filter(s=>!lesson.sources?.includes(s)))}</div>`);
}
function quiz(){
  const {q,options}=lesson.check;
  show('Check understanding',`<p class="question">${esc(q)}</p>
    <div class="answers">${options.map((o,i)=>`<button class="quiet" data-answer="${i}"><b>${'ABC'[i]}</b>${esc(o)}</button>`).join('')}</div>
    <div role="status" id="feedback"></div><div id="after"></div>`);
}
function answer(button) {
  const {answer,hint,why}=lesson.check;
  const ok=Number(button.dataset.answer)===answer;
  for(const b of dialog.querySelectorAll('[data-answer]')){
    b.disabled=ok;
    b.dataset.result=b===button?(ok?'yes':'no'):'';
  }
  $('#feedback').innerHTML=`<h3>${ok?'Correct':'Try again'}</h3><p>${esc(ok?why:hint)}</p>`;
  if(ok) {
    progress.complete(lab,lesson.id);
    updateCount();
    refreshNav();
    const remaining=book.lessons.find(l=>!done(l));
    $('#after').innerHTML=index+1<book.lessons.length?
      `<button class="primary" data-action="next">Next ${book.unit.toLowerCase()} ${icon('arrow')}</button>`:
      remaining?`<a class="primary" href="#${remaining.id}">First unfinished ${book.unit.toLowerCase()} ${icon('arrow')}</a>`:
      `<a class="primary" href="./math-labs.html">Explore other labs ${icon('arrow')}</a>`;
    const keepsake=document.createElement('div');
    $('#after').before(keepsake);
    window.yogMemory.mount(keepsake,{id:lab+'/'+lesson.id,title:lesson.title,idea:lesson.principle});
    keepsake.querySelector('summary').focus();
  }
}
function go(delta){
  const l=book.lessons[index+delta];
  if(l) location.hash=l.id;
}
const actions={
  progress:()=>progress.open(dialog), close:()=>dialog.close(),
  check:quiz,reset,example,sources,table,prev:()=>go(-1),next:()=>go(1),
  contents, families:()=>contents('families'),cases:()=>contents('cases')
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button, a');
  if(!b) return;
  if(b.hasAttribute('data-step')) {
    const input=$('#p'+b.dataset.param);
    input.stepUp(+b.dataset.step);
    draw();
  } else if(b.hasAttribute('data-answer')) answer(b);
  else if(b.dataset.action) actions[b.dataset.action]?.();
  else if(b.closest('dialog') && b.getAttribute('href')?.startsWith('#')) dialog.close();
});
$('#work').addEventListener('input',draw);
window.addEventListener('hashchange',()=>{
  if(dialog.open)dialog.close();
  render();
  if(book){
    $('#study').focus({preventScroll:true});
    if($('#path').getBoundingClientRect().top<0) $('#path').scrollIntoView();
  }
});
mast();
render();
