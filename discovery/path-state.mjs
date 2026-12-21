import {goals, routeFor, milestonesFor, coursesFor} from './routes.mjs';

export const pathKey = 'yog.path.v1';
export const progressKey = 'yog.explore.v1';
export const subjects = {math:'Math', science:'Science', ela:'Language arts', 'social-studies':'Social studies'};
export const subjectOf = id => id.replace(/^g\d+-/,'');
export const gradeOf = id => Number(id.split('-')[0].slice(1));
export const gradeLabel = n => n ? 'Grade '+n : 'Kindergarten';
export const bandFor = grade => grade<3 ? 0 : grade<6 ? 1 : grade<9 ? 2 : 3;

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) || {}; }
  catch { return {}; }
}

export function labProgress() {
  const data = read(progressKey);
  return {
    grade:Number.isInteger(data.grade) && data.grade>=0 && data.grade<=12 ? data.grade : 3,
    done:new Set(Array.isArray(data.done) ? data.done.filter(id=>typeof id==='string') : [])
  };
}

function clean(data) {
  const goal = goals.find(g=>g.id===data.goal)?.id ?? goals[0].id;
  const projects = new Set(Array.isArray(data.projects) ? data.projects : []);
  const valid = goals.flatMap(g=>[0,1,2,3].map(i=>g.id+'/'+i));
  return {goal, projects:valid.filter(id=>projects.has(id))};
}

// Never copy answers, notes or school records into the path preference.
const visit = new Map();
const preferenceKey = owner=>owner==='guest'?pathKey:pathKey+'.'+owner;
export function getPath(owner='guest') {
  const key=preferenceKey(owner);
  return visit.get(key) ?? clean(read(key));
}
export function savePath(state,owner='guest') {
  const key=preferenceKey(owner);
  const path = clean(state);
  try {
    localStorage.setItem(key,JSON.stringify(path));
    visit.delete(key);
    return true;
  } catch {
    visit.set(key,path);
    return false;
  }
}

export function dailyRoute({goal, grade, done, practiced=new Set(), planned=[], selected}) {
  const steps = routeFor(goal,grade).map(step=>{
    const unit = step.unit;
    const open = [0,1,2].filter(i=>!done.has(unit+'/'+i));
    return {...step, checks:3-open.length, index:open[0]??0, complete:!open.length || practiced.has(unit)};
  });
  const remaining = steps.filter(s=>!s.complete);
  const next = planned.map(unit=>remaining.find(s=>s.unit===unit)).find(Boolean)
    ?? remaining.find(s=>s.checks) ?? remaining[0];
  return {steps, next, active:steps.find(s=>s.unit===selected) ?? next ?? steps[0]};
}

export function printableRoute(goalId,grade) {
  const goal = goals.find(g=>g.id===goalId) ?? goals[0];
  const route = routeFor(goal.id,grade);
  return [
    'YOG Universe  •  '+goal.title, goal.description,
    '', gradeLabel(grade)+' practice projects', '',
    ...route.map((s,i)=>`[ ] ${i+1}. ${subjects[subjectOf(s.unit)]} · ${s.skill}\n${s.why}\n${s.project}\n`),
    'Longer projects', '',
    ...milestonesFor(goal.id).map(m=>`[ ] Grades ${m.band} · ${m.title}\n${m.task}\n`),
    'High school course ideas to discuss',
    ...coursesFor(goal.id).map(c=>c.title+' (SCED '+c.code+')'),
    '', 'What changed my mind? What will I try next?',
    '', 'These are ideas to explore. Check local course and admission requirements with a teacher or counselor.'
  ].join('\n');
}
