const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const script=require('node:fs').readFileSync('worker/drive-apps-script.gs','utf8');
test('dashboard preserves the canonical training session',()=>{
 assert.match(script,/data\.action === 'dashboard'/);
 assert.match(script,/session: training\.session \|\| \{\}/);
 assert.match(script,/cardio: training\.cardio \|\| \{\}/);
 assert.match(script,/approval_status: training\.approval_status \|\| training\.status/);
});
test('manual isolation, deletion of one session and trash of last session',()=>{
 const folders=new Map();
 const context={PropertiesService:{getScriptProperties:()=>({getProperty:k=>k})},Utilities:{newBlob:text=>text},DriveApp:{getFolderById(id){
 if(!folders.has(id)){
 const folder={getFilesByName:()=>({hasNext:()=>!!folder.text,next:()=>({getBlob:()=>({getDataAsString:()=>folder.text}),setContent:t=>folder.text=t,setTrashed:()=>delete folder.text})}),createFile:t=>folder.text=t};
 folders.set(id,folder);
 }
 return folders.get(id)
 }},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})}};
 vm.runInNewContext(script+'\nvalidSignature=()=>true;reply=v=>v;',context);
 const date='2026-12-14',other=date+'~b';
 function post(action,...ids){
 const payload=JSON.stringify({action,sentAt:Date.now(),days:[{date,sessions:ids.map(id=>({id}))}]});
 assert.equal(context.doPost({postData:{contents:JSON.stringify({signature:'',payload})}}).ok,true);
 }
 post('sync',date,other);
 post('manual',date);
 const [root,manual]=folders.values();
 assert.equal(JSON.parse(root.text).sessions.length,2);
 assert.equal(JSON.parse(manual.text).sessions.length,1);
 post('remove',date);
 assert.equal(manual.text,undefined);
 assert.equal(JSON.parse(root.text).sessions[0].id,other);
 post('remove',other);
 post('remove',other);
 assert.equal(root.text,undefined)
});
