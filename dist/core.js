/* Data model, numeric normalization and metrics; no UI or network. */
(function(root){
const dateOf=k=>k.slice(0,10);
const validDate=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const t=new Date(d+'T00:00:00Z');return Number.isFinite(+t)&&t.toISOString().slice(0,10)===d;};
const decimal=(input,int=false)=>{
 if(typeof input!=='string')return null;const s=input.trim().replace(',','.');
 if(!s)return '';
 if(!(int?/^\d+$/:/^\d+(?:\.\d{1,3})?$/).test(s)||Number(s)>(int?10000:100000))return null;
 return String(Number(s));
};
const positive=(v)=>Number(v)>0;
const work=d=>d?.entries.flatMap(e=>(e.sets??[]).filter(s=>s.done&&!s.warm))??[];
const cardio=e=>!e.sets&&(positive(e.min)||positive(e.km));
const active=d=>work(d).length>0||!!d?.entries.some(cardio);
const status=d=>d.finished&&active(d)?'Finalizado':d.entries.some(e=>e.sets?.some(s=>s.done)||cardio(e))?'Em andamento':'Rascunho';
const volume=sets=>sets.reduce((a,s)=>a+Number(s.kg)*Number(s.reps),0);
const hasOwn=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
function validate(o,built,kinds,plans){
 const obj=x=>x&&Object.getPrototypeOf(x)===Object.prototype;
 const str=(s,n)=>typeof s==='string'&&s.length<=n;
 const dec=(s,int=false)=>str(s,24)&&decimal(s,int)!==null;
 if(!obj(o)||![1,2].includes(o.version)||!obj(o.days)||!obj(o.templates)||!Array.isArray(o.custom)||o.custom.length>1500||!Array.isArray(o.favorites))return false;
 if(!o.custom.every(m=>obj(m)&&str(m.id,100)&&/^custom-[a-z0-9-]+$/.test(m.id)&&str(m.name,70)&&m.name.trim()&&str(m.gear,44)&&m.gear.trim()&&kinds.includes(m.kind)&&str(m.g,5)))return false;
 const m=new Map([...built,...o.custom].map(x=>[x.id,x]));
 if(m.size!==built.length+o.custom.length||!o.favorites.every(i=>m.has(i)))return false;
 if(!plans.every(k=>hasOwn(o.templates,k)&&Array.isArray(o.templates[k])&&o.templates[k].length<=250&&new Set(o.templates[k]).size===o.templates[k].length&&o.templates[k].every(i=>m.has(i))))return false;
 const keys=Object.keys(o.days);
 if(keys.length>30000||!keys.every(k=>validDate(dateOf(k))&&/^\d{4}-\d{2}-\d{2}(~[a-z0-9-]{1,50})?$/.test(k)))return false;
 return keys.every(k=>{const d=o.days[k];return obj(d)&&[...plans,'livre'].includes(d.plan)&&typeof d.finished==='boolean'&&Array.isArray(d.entries)&&d.entries.length<=250&&d.entries.every(e=>{
  if(!obj(e)||!m.has(e.id))return false;
  if(m.get(e.id).kind==='cardio')return dec(e.min)&&dec(e.km)&&str(e.mode,70)&&(!hasOwn(e,'notes')||str(e.notes,250));
  return Array.isArray(e.sets)&&e.sets.length<=30&&e.sets.every(s=>obj(s)&&dec(s.kg)&&dec(s.reps,true)&&typeof s.done==='boolean'&&typeof s.warm==='boolean'&&(!s.done||(positive(s.reps)&&s.kg!=='')));
 });});
}
const rootApi={dateOf,validDate,decimal,work,cardio,active,status,volume,validate};
if(typeof module!=='undefined')module.exports=rootApi;else root.Carga=rootApi;
})(typeof window!=='undefined'?window:globalThis);
