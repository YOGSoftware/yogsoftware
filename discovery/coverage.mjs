import {stem} from './stem.mjs';
import {stories} from './stories.mjs';
import {resourceIndex} from './shelf.mjs';

const labs = {...stem, ...stories};
const subjects = {math:'Mathematics', ela:'Language arts', science:'Science', 'social-studies':'Social studies'};
const grades = Array.from({length:13}, (_, i) => i);
const gradeName = n => n ? 'Grade '+n : 'Kindergarten';

// Count each unit once, even when both the School lesson and the mini-lab are complete.
// Extra experiments, other quests and unknown storage entries do not affect the totals.
export function coverageFor({done = new Set(), practiced = new Set(), app = false}) {
  const totals = {completed:0, started:0, checks:0, lessons:0};
  const rows = Object.entries(subjects).map(([subject, name]) => {
    const cells = grades.map(grade => {
      const unit = 'g'+grade+'-'+subject;
      const checks = labs[unit].steps.filter((_, i) => done.has(unit+'/'+i)).length;
      const lesson = app && practiced.has(unit);
      const complete = lesson || checks === 3;
      totals.checks += checks;
      if (lesson) totals.lessons++;
      if (complete) totals.completed++;
      else if (checks) totals.started++;
      return {unit, name, grade, title:labs[unit].title, checks, lesson, complete};
    });
    return {subject, name, cells, completed:cells.filter(cell => cell.complete).length};
  });
  return {...totals, rows};
}

const check = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m3 10 5 5L17 5" stroke-width="2.6"/></svg>';
const saved = '<svg viewBox="0 0 16 16" class="cv-save" aria-hidden="true"><path d="M3 2h10v12l-5-3-5 3Z" fill="currentColor"/></svg>';
const shared = '<svg viewBox="0 0 16 16" class="cv-share" aria-hidden="true"><path d="M4 8 12 3M4 8l8 5"/><g fill="currentColor"><circle cx="4" cy="8" r="2"/><circle cx="12" cy="3" r="2"/><circle cx="12" cy="13" r="2"/></g></svg>';

function stat(value, total, text) {
  return `<div><b>${value}</b> / ${total}<span>${text}</span></div>`;
}
function buttonFor(cell, selected) {
  const state = cell.complete ? 'complete' : cell.checks ? 'partial' : 'new';
  const active = cell.unit === selected;
  return `<div role="gridcell">
    <button type="button" data-coverage="${cell.unit}" class="cv-${state}" tabindex="${active ? 0 : -1}" ${active ? 'aria-current="true"' : ''}>
      <span class="cv-mobile">${cell.grade || 'K'}</span>
      <span class="cv-material"></span>
      <span class="cv-mark">${cell.complete ? check : cell.checks ? cell.checks+'/3' : ''}</span>
    </button></div>`;
}

// The grid has a single tab stop. Arrows move by grade or subject, including on a wrapped row.
function gridKey(event, buttons) {
  if (event.altKey || event.metaKey || event.shiftKey) return;
  const index = buttons.indexOf(event.target);
  if (index < 0) return;
  const col = index % grades.length;
  const destinations = {
    ArrowLeft: index - (col > 0 ? 1 : 0),
    ArrowRight: index + (col < 12 ? 1 : 0),
    ArrowUp: index - grades.length,
    ArrowDown: index + grades.length,
    Home: event.ctrlKey ? 0 : index - col,
    End: event.ctrlKey ? buttons.length-1 : index - col + 12
  };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  buttons[destinations[event.key]]?.focus();
}

export function mountCoverage(host, {grade, unit, done, practiced, onPick, app}) {
  const {rows, completed, checks, lessons} = coverageFor({done, practiced, app});
  const cells = rows.flatMap(row => row.cells);
  const selected = cells.find(cell => cell.unit === unit) || cells.find(cell => cell.grade === grade) || cells[0];
  host.innerHTML = `<section class="cv-panel" aria-label="My K–12 progress">
    <div class="cv-head">
      <h2>My K–12 progress</h2>
      <div class="cv-stats">
        ${stat(completed,52,'Units explored')}${stat(checks,156,'Lab activities')}${app ? stat(lessons,52,'School lessons') : ''}
      </div>
    </div>
    <p>Choose a square to open its activities and materials. Explore a unit by finishing all three lab activities${app ? ' or its School lesson' : ''}.</p>
    <div class="cv-board" role="grid" aria-label="Use the arrow keys to move by grade and subject. Press Enter to open a unit.">
      <div class="cv-row cv-grades" role="row">
        <span role="columnheader">Grade</span>
        ${grades.map(n => `<span role="columnheader" ${grade===n?'class="cv-here"':''}>${n || 'K'}</span>`).join('')}
      </div>
      ${rows.map(row => `<div class="cv-row cv-${row.subject}" role="row">
        <div role="rowheader"><i aria-hidden="true"></i>${row.name} <span>${row.completed}/13</span></div>
        ${row.cells.map(cell => buttonFor(cell, selected.unit)).join('')}
      </div>`).join('')}
    </div>
    <div class="cv-preview"><strong></strong><span></span></div>
    <div class="cv-key">
      <span><i class="cv-new"></i>Ready</span><span><i class="cv-partial">1/3</i>In progress</span>
      <span><i class="cv-complete">${check}</i>Explored</span>
      <span>${saved} Saved</span><span>${shared} Shared</span>
    </div>
  </section>`;
  const grid = host.querySelector('.cv-board');
  const buttons = [...grid.querySelectorAll('button')];
  const preview = host.querySelector('.cv-preview');
  let current = cells.indexOf(selected), active = current;
  const captions = [];
  function show(index) {
    current = index;
    const cell = cells[index];
    preview.firstElementChild.textContent = [gradeName(cell.grade),cell.name,cell.title].join(' · ');
    preview.lastElementChild.textContent = captions[index];
  }
  function refreshMaterials() {
    const counts = resourceIndex();
    cells.forEach((cell, index) => {
      const {saved:kept, shared:received} = counts[cell.unit] || {};
      const caption = [cell.checks+'/3 activities'];
      if (cell.lesson) caption.push('School lesson done');
      if (kept) caption.push(kept+' saved');
      if (received) caption.push(received+' shared');
      captions[index] = caption.join(' · ');
      const button = buttons[index];
      button.querySelector('.cv-material').innerHTML = (kept ? saved : '') + (received ? shared : '');
      button.title = [gradeName(cell.grade),cell.name,cell.title,captions[index]].join(' · ');
      const status = cell.complete ? 'Explored' : cell.checks ? 'In progress' : 'Ready';
      button.setAttribute('aria-label', button.title + ' · ' + status);
    });
    show(current);
  }
  refreshMaterials();
  buttons.forEach((button, index) => {
    button.onclick = () => onPick(cells[index].unit);
    button.onfocus = () => {
      buttons[active].tabIndex = -1;
      button.tabIndex = 0;
      active = index;
      show(index);
    };
    button.onpointerenter = () => show(index);
  });
  grid.onpointerleave = grid.onfocusout = () => show(grid.contains(document.activeElement) ? active : cells.indexOf(selected));
  grid.onkeydown = event => gridKey(event, buttons);
  return {refreshMaterials};
}
