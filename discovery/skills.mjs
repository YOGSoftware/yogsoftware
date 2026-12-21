import {stem} from './stem.mjs';
import {stories} from './stories.mjs';
import {routeFor,goals} from './routes.mjs';
import {subjectOf,subjects} from './path-state.mjs';

export const labs = {...stem,...stories};
export const idsFor = unit => labs[unit].steps.map((_,i)=>unit+'/'+i);
export const concepts = Object.keys(labs).flatMap(idsFor);
export const levels = {taste:'Just a taste',apply:'Use it',stretch:'Go deeper'};
export const states = {mastered:'Mastered',learning:'Learned, still building',practice:'Needs practice',new:'Not checked'};
export const keyFor = owner=>'yog.skills.v1.'+(owner??'guest');
export const stepFor = id=>labs[id.split('/')[0]].steps[Number(id.split('/')[1])];
const units = list=>[...new Set(list.filter(id=>Object.hasOwn(labs,id)))];
const focus = {
  explore:[],college:['ela','math'],engineer:['math','science'],scientist:['science','math'],
  writer:['ela','social-studies'],designer:['ela','math'],business:['math','social-studies']
};
export function depthFor(state,goal,unit) {
  const subject=subjectOf(unit);
  const selected = state.levels[goal+'/'+subject];
  const priority=focus[goal]??[];
  return selected || (subject===priority[0] ? 'stretch' : priority.length && !priority.includes(subject) ? 'taste' : 'apply');
}
export function cleanState(raw) {
  const state={records:{},levels:{},favorites:[],last:[]};
  for(const id of concepts) {
    const r=raw?.records?.[id];
    if(r && [0,1,2,3].includes(r.pass) && Number.isSafeInteger(r.day) && r.day>0 && ['core','transfer'].includes(r.kind)) {
      state.records[id]={pass:r.pass,day:r.day,kind:r.kind,retained:r.pass===3&&r.retained===true};
    }
    if(Array.isArray(raw?.favorites) && raw.favorites.includes(id)) state.favorites.push(id);
  }
  for(const {id} of goals) for(const subject of Object.keys(subjects)) {
    const key=id+'/'+subject;
    const level=raw?.levels?.[key];
    if(Object.hasOwn(levels,level)) state.levels[key]=level;
  }
  if(Array.isArray(raw?.last)) state.last=raw.last.filter(id=>Object.hasOwn(state.records,id)).slice(0,concepts.length);
  return state;
}
const session=new Map();
export function readSkills(owner) {
  const key=keyFor(owner);
  if(session.has(key)) return cleanState(session.get(key));
  try {return cleanState(JSON.parse(localStorage.getItem(key)));} catch {return cleanState();}
}
export function saveSkills(state,owner) {
  const key=keyFor(owner);
  const cleaned=cleanState(state);
  try {
    localStorage.setItem(key,JSON.stringify(cleaned));
    session.delete(key);
    return true;
  } catch {
    session.set(key,cleaned);
    return false;
  }
}

export function status(id,{state,done,practiced}) {
  const r=state.records[id];
  if (r) return r.pass===3 ? 'mastered' : r.pass ? 'learning' : 'practice';
  return done.has(id)||practiced.has(id.split('/')[0]) ? 'learning':'new';
}

// A successful repeat of one question cannot satisfy the other check.
// A miss clears earlier passes. A later retest can rebuild the evidence.
export function recordResults(state,answers,day) {
  const tested=new Set();
  // A miss in either half of a pair flags the concept for practice.
  for(const {id,kind,correct} of [...answers].sort((a,b)=>Number(b.correct)-Number(a.correct))) {
    if(!concepts.includes(id)||!['core','transfer'].includes(kind)||typeof correct!=='boolean') throw Error('Invalid check');
    const r=state.records[id];
    const pass=correct ? (r?.pass??0) | (kind==='core'?1:2) : 0;
    const retained=pass===3 && (r?.retained || (r?.pass===3 && day>r.day));
    state.records[id]={pass,kind,day,retained};
    tested.add(id);
  }
  state.last=[...tested];
}
export function meetsTarget(id,context) {
  const {state,goal}=context, r=state.records[id];
  const level=depthFor(state,goal,id.split('/')[0]);
  return level==='taste' ? Boolean(r?.pass) : level==='apply' ? r?.pass===3 : Boolean(r?.retained);
}
export function scopeUnits({grade,goal,planned,activeUnit},scope) {
  const route=routeFor(goal,grade).map(s=>s.unit);
  if(scope==='unit') return units([activeUnit]);
  if(scope==='plan') return units(planned);
  if(scope==='grade') return route;
  if(scope==='all') return Array.from({length:13},(_,g)=>routeFor(goal,g).map(s=>s.unit)).flat();
  return units([...planned,...route]);
}
export function ranked(context,ids) {
  const {state,planned,goal,day}=context;
  const weight = id=>{
    const unit=id.split('/')[0], r=state.records[id];
    const level=depthFor(state,goal,unit);
    let value=({practice:90,learning:40,new:30,mastered:0})[status(id,context)];
    if (meetsTarget(id,context)) value-=55;
    if (state.favorites.includes(id)) value+=22;
    if (planned.includes(unit)) value+=30;
    if (level==='stretch') value+=12;
    if (r && r.day===day) value-=18;
    if (r?.pass===3 && day>r.day && !r.retained && level==='stretch') value+=55;
    return value;
  };
  return ids.map(id=>({id,w:weight(id)})).sort((a,b)=>b.w-a.w).map(x=>x.id);
}
export function makeTest(context,ids,mode) {
  const {state,goal}=context;
  const batch=[...new Set(ids.filter(id=>concepts.includes(id)))];
  const pool=mode==='quick' ? ranked(context,batch).slice(0,6) : batch;
  const questions=pool.map(id=>{
    const r=state.records[id];
    const kind=r?.pass===1?'transfer':r?.pass===2?'core':r?.pass===3?(r.kind==='transfer'?'core':'transfer'):
      r?.kind || (depthFor(state,goal,id.split('/')[0])==='stretch'?'transfer':'core');
    return {id,kind:mode==='pair'?'core':mode==='challenge'?'transfer':kind};
  });
  if(mode==='pair') return questions.concat(pool.map(id=>({id,kind:'transfer'})));
  return questions;
}

export function suggestion(context) {
  const {grade,goal,state}=context;
  if(!state.favorites.length && !Object.keys(state.records).length && !Object.keys(state.levels).length) return null;
  const ids=routeFor(goal,grade).flatMap(s=>idsFor(s.unit));
  const open=ranked(context,ids).filter(id=>!meetsTarget(id,context));
  const next=open.find(id=>{
    const r=state.records[id];
    return !(r?.pass===3 && r.day===context.day);
  });
  return next || null;
}
