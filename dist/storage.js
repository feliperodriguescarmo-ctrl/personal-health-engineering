/* IndexedDB with atomic optimistic concurrency. A v1 local copy is never removed. */
window.CargaStore=(()=>{
 const legacy='caderno-carga-v1',fallback='caderno-carga-v2-fallback';
 let db=null,mode='pending',revision=0,snapshot=null;
 const safeGet=k=>localStorage.getItem(k);
 const issue=(message,raw)=>Object.assign(new Error(message),{raw});
 let openingPromise;
 function open(){
  if(!window.indexedDB)return Promise.reject(new Error('Sem IndexedDB'));
  return openingPromise??=new Promise((resolve,reject)=>{
   const req=indexedDB.open('caderno-carga',1);
   req.onupgradeneeded=()=>{req.result.createObjectStore('sessions');req.result.createObjectStore('meta')};
   req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result)};
   req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Feche as outras abas para abrir o armazenamento.'));
  });
 }
 function loadIdb(){
  return new Promise((resolve,reject)=>{const tx=db.transaction(['sessions','meta'],'readonly'),s=tx.objectStore('sessions'),keys=s.getAllKeys(),vals=s.getAll(),meta=tx.objectStore('meta').get('data');
   tx.oncomplete=()=>{const m=meta.result;if(!m){resolve(null);return}resolve({data:{version:2,...m.data,days:Object.fromEntries(keys.result.map((k,i)=>[k,vals.result[i]]))},revision:m.revision})};tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });
 }
 function writeIdb(next,prevRev,changes,previous){
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(['sessions','meta'],'readwrite'),records=tx.objectStore('sessions'),m=tx.objectStore('meta'),req=m.get('data');let conflict=false;
   req.onsuccess=()=>{
    if((req.result?.revision??0)!==prevRev){conflict=true;tx.abort();return}
    for(const k of changes)if(Object.hasOwn(next.days,k))records.put(next.days[k],k);else records.delete(k);
    const {days,version,...data}=next;m.put({revision:prevRev+1,data},'data');
    if(previous)m.put(previous,'pre-restore');
   };
   tx.oncomplete=()=>resolve(prevRev+1);
   tx.onabort=tx.onerror=()=>reject(conflict?new Error('Outra aba salvou antes. Exporte suas alterações e recarregue.'):tx.error||new Error('Falha ao gravar'));
  });
 }
 async function save(data,previous){
  const next={...data,version:2};const changes=new Set();
  for(const k of Object.keys(next.days))if(JSON.stringify(next.days[k])!==JSON.stringify(snapshot?.days[k]))changes.add(k);
  for(const k of Object.keys(snapshot?.days??{}))if(!Object.hasOwn(next.days,k))changes.add(k);
  if(mode==='idb')revision=await writeIdb(next,revision,changes,previous);
  else if(mode==='local'){
   const current=JSON.parse(safeGet(fallback)||'null');
   if((current?.revision??0)!==revision)throw Error('Outra aba salvou antes. Exporte suas alterações e recarregue.');
   if(previous)localStorage.setItem(fallback+'-pre-restore',JSON.stringify(previous));
   localStorage.setItem(fallback,JSON.stringify({data:next,revision:revision+1}));revision++;
  }else throw Error('Armazenamento indisponível. Exporte antes de sair.');
  snapshot=next;
 }
 async function init(make,valid){
  try{db=await open();mode='idb'}catch{mode='local'}
  let entry=null;
  try{if(mode==='idb')entry=await loadIdb();else entry=JSON.parse(safeGet(fallback)||'null')}catch(e){throw issue('Não foi possível ler o armazenamento. Nenhum registro foi alterado.',mode==='local'?safeGet(fallback):null)}
  if(entry){if(!valid(entry.data)){snapshot=entry.data;revision=entry.revision;throw issue('Os registros salvos não passaram na validação.',JSON.stringify(entry.data))}
   revision=entry.revision;snapshot=entry.data;return structuredClone(entry.data);}
  let raw=null;
  try{raw=safeGet(fallback)||safeGet(legacy)}catch{if(mode==='local')throw issue('Este navegador não permite armazenamento local.',null)}
  if(raw){let old;try{const val=JSON.parse(raw);old=val.data??{...val,version:1}}catch{throw issue('A cópia anterior não pôde ser lida. Ela foi preservada.',raw)}
   if(!valid(old))throw issue('A cópia anterior precisa de recuperação. Ela foi preservada.',raw);
   // Keep the entire original v1 record intact; verification uses the same data schema on reload.
   await save(old);return structuredClone(old);
  }
  return make();
 }
 async function recovery(){
  if(mode==='idb')return new Promise((resolve,reject)=>{const tx=db.transaction('meta','readonly'),r=tx.objectStore('meta').get('pre-restore');r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>reject(r.error)});
  return JSON.parse(safeGet(fallback+'-pre-restore')||'null');
 }
 return {init,save,recovery,mode:()=>mode};
})();
