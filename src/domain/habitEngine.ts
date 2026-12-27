/** Deterministic, local-only fictional settlement progression. */
export const HABITS = [
  {id:'water',label:'Water',description:'Check in with yourself',icon:'droplet'},
  {id:'sleep',label:'Rest',description:'Reflect on your rest',icon:'moon'},
  {id:'exercise',label:'Movement',description:'Make time for movement',icon:'activity'},
  {id:'journal',label:'Journal',description:'Capture a reflection',icon:'book-open'},
] as const;
export type HabitID = typeof HABITS[number]['id'];
export type DayKey = string;
export type Progress = {version:1; revision:number; days:Record<DayKey, HabitID[]>};
export const UNITS_PER_HABIT = 10;
export const MAX_DAYS = 20000;
export const MILESTONES = [
  {id:'camp',label:'First Light',description:'A warm lantern in an abandoned refuge.',cost:0,icon:'sunrise'},
  {id:'station',label:'Water Station',description:'Old pipes and a sheltered collection point.',cost:40,icon:'droplet'},
  {id:'workshop',label:'Workshop',description:'Tools and a place to repair what was lost.',cost:100,icon:'tool'},
  {id:'garden',label:'Greenhouse',description:'New life takes root beyond the camp.',cost:180,icon:'feather'},
  {id:'beacon',label:'Signal Beacon',description:'A new light guides travelers home.',cost:300,icon:'radio'},
] as const;

export function localDay(now:Date = new Date()):DayKey {
  if (!Number.isFinite(now.getTime())) throw new Error('Invalid date');
  const y=now.getFullYear();
  return String(y).padStart(4,'0')+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
}
export function isDay(key:unknown):key is DayKey {
  if (typeof key!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const d=new Date(key+'T12:00:00Z');
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===key;
}
export function dayOffset(day:DayKey, offset:number):DayKey {
  if(!isDay(day)||!Number.isSafeInteger(offset)||Math.abs(offset)>366)throw new Error('Invalid day offset');
  // Calendar arithmetic, independent of DST shifts and current device timezone.
  const date=new Date(day+'T12:00:00Z');
  date.setUTCDate(date.getUTCDate()+offset);
  return date.toISOString().slice(0,10);
}
export function emptyProgress():Progress { return {version:1,revision:0,days:{}}; }
function isHabit(value:unknown): value is HabitID {
  return HABITS.some(h=>h.id===value);
}
function object(value:unknown):value is Record<string,unknown> {
  return typeof value==='object'&&value!==null&&!Array.isArray(value);
}
export function validateProgress(value:unknown):Progress {
  if(!object(value)||value.version!==1||!Number.isSafeInteger(value.revision)||Number(value.revision)<0||!object(value.days)) throw new Error('Invalid or unsupported progress file');
  const entries=Object.entries(value.days);
  if(entries.length>MAX_DAYS)throw new Error('Progress exceeds supported history limit');
  const days:Record<string,HabitID[]>={};
  for(const [key,habits] of entries.sort(([a],[b])=>a.localeCompare(b))) {
    if(!isDay(key)||!Array.isArray(habits)||habits.length<1||habits.length>HABITS.length||!habits.every(isHabit)||new Set(habits).size!==habits.length)throw new Error('Invalid daily check-ins');
    days[key]=HABITS.filter(h=>habits.includes(h.id)).map(h=>h.id);
  }
  const completed=Object.values(days).reduce((sum,habits)=>sum+habits.length,0);
  if(Number(value.revision)<completed)throw new Error('Invalid progress revision');
  return {version:1,revision:Number(value.revision),days};
}

export function checkedToday(state:Progress,day:DayKey):HabitID[] {
  if(!isDay(day))throw new Error('Invalid day');
  return [...(state.days[day]??[])];
}

/** Only one check-in per habit per local calendar day; explicit same-day undo. */
export function setHabit(state:Progress,day:DayKey,habit:HabitID,completed:boolean):Progress {
  state=validateProgress(state);
  if(!isDay(day)||!isHabit(habit)||typeof completed!=='boolean')throw new Error('Invalid check-in');
  const before=state.days[day]??[];
  if(before.includes(habit)===completed)return state;
  if(state.revision===Number.MAX_SAFE_INTEGER)throw new Error('Progress revision limit reached');
  if(completed&&!(day in state.days)&&Object.keys(state.days).length>=MAX_DAYS)throw new Error('History limit reached; progress preserved');
  const next=HABITS.filter(h=>h.id===habit?completed:before.includes(h.id)).map(h=>h.id);
  const days={...state.days};
  if(next.length)days[day]=next;else delete days[day];
  return {version:1,revision:state.revision+1,days};
}

export function summarize(state:Progress,day:DayKey) {
  state=validateProgress(state);
  if(!isDay(day))throw new Error('Invalid day');
  const total=Object.values(state.days).reduce((sum,habits)=>sum+habits.length,0);
  const supplies=total*UNITS_PER_HABIT;
  const achieved=MILESTONES.filter(m=>m.cost<=supplies);
  const current=achieved[achieved.length-1];
  const next=MILESTONES.find(m=>m.cost>supplies)??null;
  return {today:checkedToday(state,day).length,total,supplies,activeDays:Object.keys(state.days).length,
    current,next,achieved:achieved.length,
    fraction:next?Math.max(0,Math.min(1,(supplies-current.cost)/(next.cost-current.cost))):1,
    week:Array.from({length:7},(_,i)=>{const date=dayOffset(day,i-6);return{date,count:checkedToday(state,date).length};})};
}
