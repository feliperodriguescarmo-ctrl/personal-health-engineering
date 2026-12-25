'use strict';
const $=s=>document.querySelector(s);
const icons={exercises:'M5 5h14M5 12h14M5 19h14M3 5h.01M3 12h.01M3 19h.01',data:'M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4',train:'M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12',history:'M4 10a8 8 0 1 1 1 7M4 5v5h5m3-3v5l3 2',progress:'M3 3v18h18M6 15l4-4 4 2 5-6',health:'M3 12h4l2-5 4 10 2-5h6',left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',check:'m5 12 4 4L19 6',more:'M5 12h.1m6.9 0h.1m6.9 0h.1',close:'m6 6 12 12M18 6 6 18',plus:'M12 5v14M5 12h14'};
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[n]+'"/></svg>';
const artPaths={bar:'M9 33h52M13 23v20m6-25v30m6-27v24m19-24v24m6-27v30m6-25v20M27 49h16m-12 1-3 6m11-6 3 6',dumb:'M13 39l23-23m-26 15 10 10m-5-15 10 10m3-18 10 10m-5-15 10 10M30 48l19-19m-23 13 10 10m-5-15 10 10m1-18 10 10m-5-15 10 10',press:'M15 53h43m-39 0V15h26l10 10v28M19 20h26l8 8M24 41h17m-11 0v12m8-12V31m-4 0h9m0 12v10m5-14V26',cable:'M15 53h43M20 52V13h31v39M21 16h29M45 19v15l-5 5m2 1h-8m-10-11h7v21h-7zm0 6h7m-7 5h7m-7 5h7',leg:'M10 52h52M19 51l26-29m-5 28 15-24m-36 24-7-12 6-4 9 10m15-23 10 7m-6-9 10 7m-6-10 10 7',body:'M12 50h46m-36-3 10-11 11 5 10-6m-21 1 3-14m-2 7 12 3m-9-10a4.5 4.5 0 1 0 0-.1',cardio:'M15 49h43l4-5-9-4H19l-7 6zm35-9 6-23h8m-8 3h-8m-21 7 8-5 4 6 8 2m-12-8-4-5m8 11-6 10m6-10 7 9m-9-24a3.5 3.5 0 1 0 0-.1'};
const art=(t,hero=false)=>'<svg aria-hidden="true" '+(hero?'class="heroart"':'')+' viewBox="0 0 70 64" fill="none"><path d="M4 54h62M9 9h52M4 20h62M4 31h62M4 42h62M13 7v50m11-50v50m11-50v50m11-50v50m11-50v50" stroke="#39452e" stroke-width=".45"/><path d="'+artPaths[t]+'" stroke="'+(hero?'#d2ff61':'currentColor')+'" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="9" r="1.1" fill="#9dbf56"/><circle cx="61" cy="54" r="1.1" fill="#9dbf56"/></svg>';
const groups={A:'Peito e tríceps',B:'Costas e bíceps',C:'Ombro e trapézio',D:'Pernas',E:'Bíceps e tríceps ou cardio'};
const raw=[
['supino','Supino reto','Barra','A','bar'],['supino-hal','Supino reto','Halteres','A','dumb'],['supino-maq','Supino na máquina','Máquina vertical','A','press'],['inclinado','Supino inclinado','Halteres','A','dumb'],['inclinado-bar','Supino inclinado','Barra','A','bar'],['inclinado-maq','Supino inclinado','Máquina','A','press'],['crucifixo','Crucifixo','Máquina · Peck deck','A','press'],['cross','Crucifixo','Polia','A','cable'],['cross-low','Crucifixo na polia baixa','Polia · de baixo para cima','A','cable'],
['cross-mid','Crucifixo na polia média','Polia · na altura do peito','A','cable'],
['cross-high','Crucifixo na polia alta','Polia · de cima para baixo','A','cable'],
['cross-unilateral','Crucifixo unilateral na polia','Polia · um braço','A','cable'],
['fly-flat','Crucifixo reto','Halteres · banco reto','A','dumb'],
['fly-incline','Crucifixo inclinado','Halteres · banco inclinado','A','dumb'],
['fly-decline','Crucifixo declinado','Halteres · banco declinado','A','dumb'],
['reverse-fly-machine','Crucifixo inverso na máquina','Máquina · peck deck inverso','BC','press'],
['reverse-fly-dumbbell','Crucifixo inverso com halteres','Halteres','BC','dumb'],
['reverse-fly-cable','Crucifixo inverso na polia','Polia','BC','cable'],
['corda','Tríceps na corda','Polia alta','AE','cable'],['frances-corda','Tríceps francês na corda','Polia · acima da cabeça','AE','cable'],['triceps-unilateral','Tríceps unilateral na polia','Polia · um braço','AE','cable'],['triceps-sentado-maq','Extensão de tríceps sentado','Máquina','AE','press'],
['triceps-sentado-halter','Extensão de tríceps sentado','Halter · duas mãos','AE','dumb'],
['testa','Tríceps testa','Barra','AE','bar'],['puxada','Puxada alta','Polia','B','cable'],['remada','Remada baixa','Polia','B','cable'],['remada-maq','Remada','Máquina','B','press'],['serrote','Remada unilateral','Halter','B','dumb'],['rosca','Rosca direta','Barra','BE','bar'],['martelo','Rosca martelo','Halteres','BE','dumb'],['scott','Rosca Scott','Máquina','BE','press'],['desenv','Desenvolvimento','Halteres','C','dumb'],['desenv-maq','Desenvolvimento','Máquina','C','press'],['lateral','Elevação lateral','Halteres','C','dumb'],['lateral-pol','Elevação lateral','Polia','C','cable'],['face','Face pull','Polia','C','cable'],['encolhe','Encolhimento','Halteres','C','dumb'],['agacha','Agachamento','Barra','D','bar'],['leg','Leg press 45°','Máquina','D','leg'],['extensora','Cadeira extensora','Máquina','D','press'],['flexora','Mesa flexora','Máquina','D','press'],['rdl','Stiff','Barra','D','bar'],['pant','Panturrilha','Máquina','D','leg'],['abd','Abdominal','Peso corporal','X','body'],['abd-pol','Abdominal na polia','Polia','X','cable'],['punho','Rosca de punho','Halter','X','dumb'],['reversa','Rosca inversa','Barra','X','bar'],['caminhada','Caminhada','Esteira ou rua','EX','cardio'],['corrida','Corrida','Esteira ou rua','EX','cardio'],['bike','Bicicleta','Ergométrica ou rua','EX','cardio'],['eliptico','Elíptico','Máquina','EX','cardio']];
const routineExercises=[
 ['puxada-maq-barra','Puxada alta na máquina com barra','Máquina · barra','B','press'],
 ['puxada-maq-triangulo','Puxada alta na máquina com triângulo','Máquina · pegada neutra','B','press'],
 ['puxada-maq-supinada','Puxada alta na máquina com pegada supinada','Máquina · palmas voltadas para você','B','press'],
 ['remada-baixa-triangulo','Remada baixa com triângulo','Polia baixa · pegada neutra','B','cable'],
 ['remada-inclinada-polia','Remada inclinada na polia baixa','Polia baixa','B','cable'],
 ['pullover-polia','Pullover na polia alta','Polia alta','B','cable'],
 ['rosca-pol-unilateral','Rosca unilateral com pegador','Polia · um braço','BE','cable'],
 ['rosca-inclinada','Rosca inclinada com halteres','Banco inclinado','BE','dumb'],
 ['manguito-externo-polia','Rotação externa do manguito na polia','Polia · um braço','C','cable'],
 ['lateral-pol-unilateral','Elevação lateral unilateral na polia','Polia · um braço','C','cable'],
 ['frontal-pol-unilateral','Elevação frontal unilateral na polia','Polia · um braço','C','cable'],
 ['desenv-barra','Desenvolvimento de ombros com barra','Barra','C','bar'],
 ['desenv-maq-anilha','Desenvolvimento de ombros na máquina','Máquina com anilhas','C','press'],
 ['remada-alta-polia','Remada alta na polia com barra','Polia · barra','C','cable'],
 ['agacha-smith','Agachamento na barra guiada','Smith','D','bar'],
 ['cadeira-flexora','Cadeira flexora','Máquina · sentado','D','press'],
 ['leg-articulado','Leg press 45° articulado','Máquina articulada','D','leg'],
 ['cadeira-adutora','Cadeira adutora','Máquina','D','press'],
 ['cadeira-abdutora','Cadeira abdutora','Máquina','D','press'],
 ['pant-em-pe-livre','Panturrilha em pé sem peso','Peso corporal','D','body'],
 ['pant-em-pe-ombros','Panturrilha em pé na máquina','Máquina com apoio nos ombros','D','leg'],
];
const routineByGym={
  habitual:{
    A:['crucifixo','cross-low','supino','inclinado-bar','triceps-sentado-halter','triceps-unilateral'],
    B:['puxada-maq-barra','puxada-maq-triangulo','remada-inclinada-polia','pullover-polia','rosca-pol-unilateral','rosca-inclinada'],
    C:['manguito-externo-polia','lateral-pol-unilateral','frontal-pol-unilateral','desenv-barra','remada-alta-polia','reverse-fly-machine'],
    D:['extensora','agacha-smith','cadeira-flexora','leg-articulado','cadeira-adutora','cadeira-abdutora','pant-em-pe-livre'],
  },
  academia_b:{
    A:['supino-hal','inclinado','frances-corda'],
    B:['puxada-maq-barra','remada-baixa-triangulo','puxada-maq-supinada','remada-maq','pullover-polia','rosca-pol-unilateral','rosca-inclinada'],
    C:['manguito-externo-polia','lateral-pol-unilateral','frontal-pol-unilateral','desenv-maq-anilha','encolhe','face'],
    D:['extensora','agacha','cadeira-flexora','flexora','cadeira-adutora','cadeira-abdutora','pant-em-pe-ombros'],
  },
};
const gymLabels={habitual:'Outra academia',academia_b:'Academia B'};
const gymStorageKey='caderno-academia';
let routineGym='habitual';
try{
  if(localStorage.getItem(gymStorageKey)==='academia_b')routineGym='academia_b';
}catch{}
const defaults={A:['supino','inclinado','crucifixo','corda'],B:['puxada','remada','rosca','martelo'],C:['desenv','lateral','face','encolhe'],D:['agacha','leg','extensora','flexora','pant'],E:['rosca','martelo','corda','testa']};
const movement={supino:'supino-reto','supino-hal':'supino-reto','supino-maq':'supino-reto',inclinado:'supino-inclinado','inclinado-bar':'supino-inclinado','inclinado-maq':'supino-inclinado',crucifixo:'crucifixo',cross:'crucifixo','cross-low':'crucifixo',
 'cross-mid':'crucifixo','cross-high':'crucifixo','cross-unilateral':'crucifixo',
 'fly-flat':'crucifixo','fly-incline':'crucifixo','fly-decline':'crucifixo',
 'reverse-fly-machine':'crucifixo-inverso','reverse-fly-dumbbell':'crucifixo-inverso','reverse-fly-cable':'crucifixo-inverso',
 corda:'triceps-extensao','triceps-unilateral':'triceps-extensao','frances-corda':'triceps-frances', 'triceps-sentado-maq':'triceps-extensao-sentado','triceps-sentado-halter':'triceps-extensao-sentado'};
const aliases={
 'puxada-maq-supinada':'puxada alta supinada pegada invertida máquina articulada',
 'puxada-maq-triangulo':'puxada alta triângulo pegada fechada neutra',
 'remada-baixa-triangulo':'remada baixa na polia com triângulo',
 'rosca-inclinada':'rosca sentado com halteres inclinado banco inclinado bíceps',
 'rosca-pol-unilateral':'bíceps unilateral com pegador na polia rosca no cabo',
 'pullover-polia':'pull-over polia alta pullover no cabo',
 'manguito-externo-polia':'rotação manguito externo na polia rotador externo',
 'desenv-maq-anilha':'desenvolvimento ombro na máquina com anilha',
 'agacha':'agachamento livre com barra',
 'agacha-smith':'agachamento guiado barra guiada smith',
 'pant-em-pe-ombros':'panturrilha em pé com apoio no ombro com carga',
 'pant-em-pe-livre':'panturrilha em pé sem carga peso do corpo',
 'encolhe':'encolhimento de ombros para trapézio',
 'remada-maq':'remada sentada na máquina',
'supino-maq':'supino vertical chest press sentado supino reto máquina peito','supino-hal':'peito supino reto halter','supino':'peito supino reto barra','inclinado':'peito supino inclinado halter','inclinado-bar':'peito supino inclinado barra','inclinado-maq':'peito supino inclinado máquina','crucifixo':'crucifixo máquina peck deck voador peitoral','cross-low':'crossover na polia baixa crossover baixo para cima crucifixo baixo cabo baixo low to high cable fly peito','cross-mid':'crossover na polia média crucifixo horizontal crossover reto',
 'cross-high':'crossover na polia alta crossover cima para baixo crucifixo alto cabo alto',
 'cross-unilateral':'crossover unilateral crucifixo no cabo um braço',
 'fly-flat':'crucifixo com halteres no banco reto peito',
 'fly-incline':'crucifixo com halteres no banco inclinado peito',
 'fly-decline':'crucifixo com halteres no banco declinado peito',
 'reverse-fly-machine':'voador inverso peck deck reverso crucifixo reverso posterior de ombro deltoide posterior',
 'reverse-fly-dumbbell':'crucifixo reverso halter posterior de ombro deltoide posterior bent over reverse fly',
 'reverse-fly-cable':'crucifixo reverso cabo posterior de ombro deltoide posterior',
 'triceps-sentado-halter':'tríceps francês sentado com halter extensão acima da cabeça com halter duas mãos',
 'triceps-sentado-maq':'tríceps sentado máquina de tríceps extensão de tríceps na máquina seated triceps extension',
 'frances-corda':'triceps frances corda polia extensao acima cabeca overhead','triceps-unilateral':'triceps unilateral cabo polia uma mao'};
const built=[...raw,...routineExercises].map(([id,name,gear,g,kind])=>({id,name,gear,g,kind}));
const fresh=()=>({days:{},custom:[],favorites:[],templates:structuredClone(defaults)});
const {dateOf,validDate,decimal,work:doneSets,active:activeDay,cardio:realCardio,status:sessionStatus,volume}=Carga;
let db=fresh(),saveState='opening',saveError='',recoveryRaw=null,recoveryLocked=false,saveQueue=Promise.resolve(),pending=0,lastBackup='',undoOp=null,offlineReady=false;
const validBackup=o=>Carga.validate(o,built,Object.keys(artPaths),Object.keys(groups));

const localDate=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const parse=d=>new Date(dateOf(d)+'T12:00:00');
const shift=(d,n)=>{let t=parse(d);t.setDate(t.getDate()+n);return localDate(t)};
const fmtDate=(d,o)=>new Intl.DateTimeFormat('pt-BR',o).format(parse(d));
const num=(n,max=2)=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:max});
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cat=()=>[...built,...db.custom];
const item=id=>cat().find(i=>i.id===id)??{id,name:'Exercício',gear:'',kind:'body',g:'X'};
const byDate=()=>Object.keys(db.days).sort((a,b)=>b.localeCompare(a));
const keysOn=d=>byDate().filter(k=>dateOf(k)===d);
const day=()=>db.days[sessionKey];
const vol=d=>volume(doneSets(d));
const prettyPlan=d=>{if(d.plan!=='E')return groups[d.plan]??'Treino livre';const strength=d.entries.some(e=>e.sets),cardio=d.entries.some(e=>!e.sets);return 'E · '+(strength&&cardio?'Misto':cardio||d.cardioOnly?'Cardio':'Braços')};

const bodyweight=m=>m.kind==='body';
const describeSet=(m,s)=>bodyweight(m)?s.reps+' reps':num(s.kg)+' kg × '+s.reps;
const isPerHand=m=>m.kind==='dumb'&&m.id!=='triceps-sentado-halter';
const gearLabel=m=>isPerHand(m)?m.gear+' · kg por mão':m.gear;
const gearArt={
 supino:'M11 51h51M17 50V15m38 35V15M14 21h44m-32 19h20m-16 0v11m12-11v11M23 18v7m27-7v7',
 inclinado:'M10 51h51M25 49l10-21 11 6-12 17m-10-1h26M19 25l12-9m-14 5 6 8m8-17 5 8m7 4 12-9m-14 6 6 8m8-18 5 8',
 crucifixo:'M12 52h48M20 52V14h31v38M36 22v17m-10 2h20m-10 0v11M23 28v6h8m16-6v6h-7',
 'frances-corda':'M11 53h50M49 52V12H17v40m4-35h10l13 10m-14-10 6-5m8 15 3-5m-17 8 7 5v14m0-14 7-8m-7 21-7 4',
 'triceps-unilateral':'M11 53h50M52 52V13H17v39m6-34h10v12m0 0 9 5m-8-2 3 11m1 8V40l7-6m-7 15-6 4m15-25a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 'supino-maq':'M9 53h52M18 52V13h36v39M27 45V30l10-8m-8 15h19m-19 8h12m-9 0v8m10-29 8 8m-3 0V18',
 corda:'M12 52h48M18 52V12h34v40M25 18h14v12m0 0-6 10m6-10 6 10m-15 2 4-4m14 4-4-4',
 puxada:'M12 53h48M18 53V12h32v41M50 14H34v9m0 0-9 4m9-4 9 4M29 44h11m-7 0v9m-8-24v12m17-12v12',
 remada:'M10 52h51M18 52V15h11v37M24 33h30m-6 12v7m-6-7h13M35 34l4 4h12m-14 3 2-3',
 rosca:'M14 46l10-8 7 4 12-8 12 5m-39 1 5 9m31-15 5 9M29 19l6 9 9-10m-9 10v9',
 desenv:'M10 53h51M29 53V29h8v13h12m-6 0v11M20 27l11-11m-14 7 7 7m5-16 6 6m7-4 11 11m-12-7 5-6m5 16 6-7',
 lateral:'M35 22v24m0-21L19 35m16-10 16 10M14 31l8 12m27 0 8-12M27 52l8-6 9 6M38 15a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 agacha:'M9 53h52M16 52V14m38 38V14M12 23h46m-34-4v8m22-8v8m-10 5-7 8 9 4v8m-10-1 1-11',
 leg:'M8 53h54M15 51l33-34m-31 27-7-8 7-5 9 8m22-23 10 10m-14-5 11 10m-22 8 8-5 9 9V51',
 extensora:'M9 53h53M20 51V20h10v16h19m-25 0v17m25-17v16m-2-10h8m-19-16h14v9M52 47h7',
 abd:'M9 52h52m-43-5 13-8 8 4 11-2m-20-2-3-7 6-7m-5 7 12-3m-3-8a3 3 0 1 0-6 0 3 3 0 1 0 6 0'
};
const thumb=m=>'<div class="thumb">'+(gearArt[m.id]?'<svg viewBox="0 0 70 64" aria-hidden="true" fill="none"><path d="M8 13h54M8 32h54M8 52h54M17 9v47m18-47v47m18-47v47" stroke="#526351" stroke-width=".45"/><path d="'+gearArt[m.id]+'" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>':art(m.kind))+'</div>';

let date=localDate(),sessionKey=date,details=false,focusIndex=null,historyRange='',historyStatus='',historyExercise='',historyLimit=40,trendRange='90',tab=new URLSearchParams(location.search).get('tab')==='health'?'health':'train',plan='A',selectedExercise='',metric='load',filter='',modal=null,timer;
const labels={train:'Treino',exercises:'Exercícios',history:'Histórico',progress:'Evolução',health:'Saúde'};

function healthDashboard(){
 return '<section class="health-page"><div class="health-head"><div><div class="kicker">Painel biométrico</div><h1>Saúde</h1><p class="sub">Histórico, recuperação, condicionamento e treino.</p></div>'+btn('Atualizar','health-reload','ghost')+'</div><div id="healthContent" aria-live="polite">'+blank('Atualizando indicadores','Lendo fontes autenticadas do Drive…')+'</div></section>';
}
const healthMetric=(label,value,unit='')=>'<div class="metric"><small>'+h(label)+'</small><strong>'+h(value)+'</strong><small>'+h(unit)+'</small></div>';
const healthNumber=(value,digits=0)=>value==null||!Number.isFinite(Number(value))?'—':Number(value).toLocaleString('pt-BR',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const healthDuration=minutes=>{
 if(minutes==null||!Number.isFinite(Number(minutes)))return '—';
 const total=Math.max(0,Math.round(Number(minutes))),hours=Math.floor(total/60),rest=total%60;
 return hours?(hours+'h'+(rest?String(rest).padStart(2,'0')+'min':'')):(rest+'min');
};
const healthStatus=status=>({approved_by_user:'Aprovado por você',approved:'Aprovado por você',proposed:'Aguardando aprovação',pending:'Pendente',partial:'Dados parciais',complete:'Dados completos',consolidated:'Consolidado'}[status]||String(status||'—').replaceAll('_',' '));
const trainingSummary=training=>{
 const session=training.session||training.plan||{};
 const split=session.split||training.split||'';
 const name=session.name||training.name||training.title||'';
 const title=split?('Treino '+split+(name?' · '+name:'')):(name||'Treino ainda não definido');
 const sets=session.work_sets||training.work_sets;
 const cardio=training.cardio||session.cardio||{};
 const cardioMinutes=cardio.duration_minutes||training.cardio_minutes;
 const details=[sets!=null?sets+' séries de trabalho':'',cardioMinutes!=null?cardioMinutes+' min de cardio':''].filter(Boolean).join(' · ');
 return {title,details};
};
async function loadHealth(){
 const target=$('#healthContent');if(!target)return;
 try{
  const response=await fetch('/api/health',{cache:'no-store',headers:{Accept:'application/json'}});const data=await response.json();
  if(response.status===401){target.innerHTML='<div class="blank"><strong>Entre para ver seus indicadores</strong><p>A autenticação protege os dados do P01, P02 e P03.</p><a class="primary health-signin" target="_top" href="/signin-with-chatgpt?return_to='+encodeURIComponent('/?tab=health')+'">Entrar com ChatGPT</a></div>';return}
  if(response.status===403){target.innerHTML=blank('Área privada','A Dashboard de Saúde é restrita à conta proprietária.');return}
  if(!response.ok||!data.ok)throw new Error(data.error||'unavailable');
  if(!target.isConnected)return;
  window.HealthDashboard.render(target,data);

 }catch(error){target.innerHTML=blank('Não foi possível carregar a Dashboard','Confira se a sincronização do Drive está vinculada neste site e tente novamente.')}
}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function statusBar(){
 const el=$('#savebar');
 const message=recoveryLocked?'Histórico protegido · precisa de recuperação':({opening:'Abrindo histórico…',pending:'Salvando…',saved:'Salvo neste aparelho',error:saveError||'Falha ao salvar'}[saveState]);
 el.className=saveState==='error'||recoveryLocked?'warning':'';
 el.innerHTML='<span>'+h(message)+'</span>'+(offlineReady?'<small>Offline disponível</small>':'')+((saveState==='error'||recoveryLocked)?btn('Seus dados','data','ghost'):'')+(undoOp?btn('Desfazer','undo','ghost'):'');
}
function save(previous=null){
 if(recoveryLocked)return Promise.resolve(false);
 const next=structuredClone(db);pending++;saveState='pending';statusBar();
 const job=saveQueue.then(async()=>{
  try{await CargaStore.save(next,previous);saveState='saved';return true}
  catch(e){saveState='error';saveError=e.message||'Falha ao salvar';return false}
  finally{pending--;if(pending&&saveState!=='error')saveState='pending';statusBar()}
 });saveQueue=job;return job;
}
function doSave(){const job=save();paint(true);return job}
function undoable(fn){const key=sessionKey,before=structuredClone(day());undoOp={key,before};fn();doSave();statusBar()}

function btn(label,action,cls='',more=''){return '<button type="button" class="'+cls+'" data-act="'+action+'" '+more+'>'+label+'</button>'}
function ib(name,label,action,more=''){return btn(ico(name),' '+action,'iconbtn','aria-label="'+h(label)+'" title="'+h(label)+'" '+more)}
function hero(k,t,sub,type='bar'){return '<section class="hero">'+art(type,true)+'<div class="kicker">'+k+'</div><h1>'+t+'</h1><p class="sub">'+sub+'</p></section>'}
function section(t,s=''){return '<div class="sectionhead"><h2>'+t+'</h2><small>'+s+'</small></div>'}
function blank(t,s){return '<div class="blank"><strong>'+t+'</strong>'+s+'</div>'}
function prev(id){for(const key of byDate()){if(key>=sessionKey)continue;const sets=db.days[key].entries.find(x=>x.id===id)?.sets?.filter(x=>x.done&&!x.warm);if(sets?.length)return sets}return []}
function newEntry(id){const m=item(id);return m.kind==='cardio'?{id,min:'',km:'',mode:'',notes:''}:{id,sets:Array.from({length:3},()=>({kg:'',reps:'',done:false,warm:false}))}}
function add(id,extra=false){const d=day();if(item(id).kind==='cardio'||!d.entries.some(e=>e.id===id)){const en=newEntry(id);if(extra)en.extra=true;d.entries.push(en);focusIndex=d.entries.length-1;}}
const validDateKey=k=>typeof k==='string'&&validDate(dateOf(k));
function workout(){
 if(recoveryLocked)return blank('Histórico protegido','Abra Seus dados para preservar a cópia original ou restaurar um backup válido.');
 const d=day(),start=shift(date,-((parse(date).getDay()+6)%7)),names=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
 const week=names.map((nm,i)=>{const dt=shift(start,i);return btn('<span>'+nm+'</span><strong>'+parse(dt).getDate()+'</strong><i class="'+(keysOn(dt).some(k=>activeDay(db.days[k]))?'logged':'')+'"></i>','day','day '+(dt===date?'selected':''),'data-date="'+dt+'" aria-pressed="'+(dt===date)+'" aria-label="'+fmtDate(dt,{dateStyle:'full'})+'"')}).join('');
 const dates='<div class="datebar">'+ib('left','Semana anterior','week','data-step="-7"')+'<input type="date" aria-label="Data do treino" id="date" value="'+date+'">'+ib('right','Próxima semana','week','data-step="7"')+btn('Hoje','today','ghost')+'</div><div class="week">'+week+'</div>';
 const sessions=keysOn(date);
 const sessionList=sessions.length?'<div class="session-tabs">'+sessions.map((k,i)=>btn('Sessão '+(sessions.length-i)+' · '+(db.days[k].plan==='livre'?'Livre':db.days[k].plan),'day',k===sessionKey?'selected':'','data-date="'+h(k)+'"')).join('')+btn('+ Nova sessão','new-session','ghost')+'</div>':'';
 if(d){
  const entries=d.entries,ready=doneSets(d).length;
  const pendingIndex=entries.findIndex(e=>e.sets?.some(s=>!s.done&&!s.warm));
  const idx=focusIndex!==null&&entries[focusIndex]?focusIndex:pendingIndex!==-1?pendingIndex:0;
  const total=entries.reduce((n,e)=>n+(e.sets?.filter(s=>!s.warm).length??0),0);
  const bar='<div class="train-summary"><div><div class="kicker">'+(d.plan==='livre'?'SESSÃO LIVRE':(d.fromTemplate?'FICHA ':'TREINO ')+d.plan)+'</div><h1>'+h(prettyPlan(d))+'</h1><small>'+fmtDate(date,{day:'numeric',month:'short'})+' · '+sessionStatus(d)+' <span id="sessionCount">· '+ready+'/'+total+' séries</span></small></div>'+btn(details?'Fechar datas':'Datas','toggle-dates','ghost','aria-expanded="'+details+'"')+'</div>';
  return bar+(details?dates+sessionList:'')+'<div class="ex-list">'+(entries.length?entries.map((e,i)=>renderEntry(e,i,i===idx)).join(''):blank('Sessão pronta','Adicione um exercício ou um extra.'))+'</div><div class="actions train-tools">'+btn('+ Exercício','catalog','primary')+btn('+ Extra','extras')+btn('Opções','session','ghost')+'</div><div class="sectionhead">'+btn(d.finished?'Reabrir sessão':'Finalizar treino','finish','block '+(d.finished?'ghost':'primary'))+'</div>';
 }
 const recent=byDate().find(k=>db.days[k].finished&&db.days[k].plan!=='livre');
 const open=byDate().find(k=>k<localDate()&&!db.days[k].finished&&activeDay(db.days[k]));
 return hero('Seu diário de treino',date===localDate()?'Treino de hoje':'Seu treino',fmtDate(date,{weekday:'long',day:'numeric',month:'long'}))+dates+sessionList+
 (open&&date===localDate()?btn('Retomar '+h(prettyPlan(db.days[open]))+' · '+fmtDate(open,{day:'numeric',month:'short'}),'day','block ghost','data-date="'+h(open)+'"'):'')+section('Qual grupo você vai treinar?',recent?'Última: '+db.days[recent].plan:'A–E')+
 '<div class="split">'+Object.keys(groups).map(k=>btn(k,'plan',k===plan?'selected':'','data-plan="'+k+'" aria-label="'+groups[k]+'" aria-pressed="'+(k===plan)+'"')).join('')+'</div><div class="panel session"><h3>'+groups[plan]+'</h3><p class="sub">Monte o treino do dia, um exercício por vez</p>'+btn('Escolher primeiro exercício','start','primary block')+'<div class="actions" style="margin-top:7px">'+(db.templates[plan].length?btn('Usar ficha pronta','start-template','ghost'):'')+btn('Editar ficha','template','ghost')+btn('Treino livre','free','ghost')+(plan==='E'?btn('Só cardio','cardio','ghost'):'')+'</div></div>';
}
function renderCardioLocation(entry,index,finished){
 const previous=String(entry.mode??'').trim();
 const options=['Esteira','Rua',''];
 const selected=options.find(value=>value.toLowerCase()===previous.toLowerCase());
 return '<fieldset class="cardio-location"'+(finished?' disabled':'')+'><legend>Local</legend>'+
  '<div class="cardio-location-options">'+options.map(value=>
   '<label><input type="radio" name="cardio-location-'+index+'" data-cardio-location data-e="'+index+'" value="'+value+'"'+
   (value===selected?' checked':'')+'><span>'+(value||'Não informar')+'</span></label>'
  ).join('')+'</div>'+
  (selected===undefined?'<small class="sub" data-previous-location>Local registrado: '+h(previous)+'</small>':'')+
  '</fieldset>';
}
function renderEntry(e,ei,open){
 const m=item(e.id),p=prev(e.id),done=e.sets?.filter(s=>s.done&&!s.warm).length??0;
 const heading='<div class="info"><h3>'+h(m.name)+'</h3><small>'+h(gearLabel(m))+(e.extra?' · Extra':'')+'</small></div>';
 const head='<div class="ex-head">'+thumb(m)+heading+ib('more','Opções de '+m.name,'exmenu','data-e="'+ei+'"')+'</div>';
 if(!open)return '<article class="exercise compact" id="ex-'+ei+'">'+btn(thumb(m)+heading+'<span class="micro">'+(e.sets?done+'/'+e.sets.filter(s=>!s.warm).length:realCardio(e)?'Registrado':'Cardio')+'</span>','focus-ex','entry-open','data-e="'+ei+'" aria-expanded="false"')+'</article>';
 const start='<article class="exercise focus-ex" id="ex-'+ei+'"><div class="kicker">EXERCÍCIO '+String(ei+1).padStart(2,'0')+' / '+day().entries.length+'</div>'+head;
 if(m.kind==='cardio'){
  const pace=Number(e.min)>0&&Number(e.km)>0?(['corrida','caminhada'].includes(e.id)?num(Number(e.min)/Number(e.km))+' min/km':num(Number(e.km)*60/Number(e.min))+' km/h'):'';
  const locationOptions=['corrida','caminhada'].includes(e.id);
  const fields=[['min','Minutos','decimal'],['km','Distância (km)','decimal']];
  if(!locationOptions)fields.push(['mode','Local','text']);
  return start+'<div class="fields">'+fields.map(([f,l,im])=>'<label>'+l+'<input data-cardio="'+f+'" data-e="'+ei+'" inputmode="'+im+'" value="'+h(f==='mode'?e.mode:String(e[f]).replace('.',','))+'"></label>').join('')+'</div>'+
   (locationOptions?renderCardioLocation(e,ei,day().finished):'')+'<p class="sub" data-pace>'+h(pace)+'</p></article>';
 }
 const next=e.sets.findIndex(s=>!s.done),last=p.length?'Última: '+p.map(s=>describeSet(m,s)).join(' · '):'Sem registro anterior';
 let work=0,aq=0;
 return start+'<div class="exercise-control"><p class="sub">'+h(last)+'</p>'+btn('+ Aquecimento','warm','ghost','data-e="'+ei+'"')+'</div><div class="set setlabels '+(bodyweight(m)?'bodyweight':'')+'"><span>Série</span>'+(bodyweight(m)?'':'<span>'+(isPerHand(m)?'kg/mão':'kg')+'</span>')+' <span>Reps</span><span>Feita</span></div>'+
 e.sets.map((s,i)=>{const w=s.warm?aq++:work++;const l=s.warm?'Aquecimento '+(w+1):'Série '+(w+1),suggest=!s.warm&&!s.done&&!s.kg&&!s.reps?p[w]??p.at(-1):null;
 const field=(f,mode,lab,placeholder)=>'<input type="text" inputmode="'+mode+'" value="'+h(s[f].replace('.',','))+'" placeholder="'+placeholder+'" aria-label="'+h(m.name)+' · '+l+' · '+lab+'" data-e="'+ei+'" data-i="'+i+'" data-field="'+f+'">';
 return '<div class="set-wrap"><div class="set '+(bodyweight(m)?'bodyweight ':'')+(s.done?'done ':'')+(i===next?'next-set':'')+'" data-row="'+i+'"><span class="badge '+(s.warm?'warm':'')+'" aria-label="'+l+'">'+(s.warm?'AQ '+(w+1):String(w+1).padStart(2,'0'))+'</span>'+(bodyweight(m)?'':field('kg','decimal','carga','—'))+field('reps','numeric','repetições','8–12')+btn(ico('check'),'set','iconbtn '+(s.done?'selected':'ghost'),'data-e="'+ei+'" data-i="'+i+'" aria-pressed="'+s.done+'" aria-label="'+(s.done?'Desmarcar ':'Concluir ')+l+'"')+'</div><small class="input-error" aria-live="polite"></small><div class="quick-slot">'+(suggest?btn('Repetir '+describeSet(m,suggest),'repeat','ghost','data-e="'+ei+'" data-i="'+i+'" data-w="'+w+'"'):'')+'</div></div>'}).join('')+
 '<footer>'+btn('+ Série de trabalho','more','ghost','data-e="'+ei+'"')+'</footer></article>';
}

function option(value,label,current){return '<option value="'+h(value)+'" '+(value===current?'selected':'')+'>'+h(label)+'</option>'}
function choices(id,label,opts,current){return '<label class="filter-label">'+label+'<select id="'+id+'">'+opts.map(([k,v])=>option(k,v,current)).join('')+'</select></label>'}
function recentKeys(days){return byDate().filter(k=>!days||(dateOf(k)>=shift(localDate(),1-Number(days))&&dateOf(k)<=localDate()))}
function workoutHistory(){
 const keys=recentKeys(historyRange).filter(k=>{
  const d=db.days[k];return (!filter||d.plan===filter)&&(!historyStatus||sessionStatus(d)===historyStatus)&&(!historyExercise||d.entries.some(x=>x.id===historyExercise));
 });
 const ee=[...new Set(byDate().flatMap(k=>db.days[k].entries.map(x=>x.id)))];
 return hero('Arquivo de sessões','Histórico','Encontre suas sessões por data, ficha ou exercício.','dumb')+
 '<div class="filter-grid">'+choices('historyfilter','Ficha',[['','Todas'],...Object.entries(groups),['livre','Treino livre']],filter)+
 choices('historyrange','Período',[['','Todos'],['30','30 dias'],['90','90 dias'],['365','365 dias']],historyRange)+
 choices('historystatus','Estado',[['','Todos'],...['Rascunho','Em andamento','Finalizado'].map(x=>[x,x])],historyStatus)+
 choices('historyexercise','Exercício',[['','Todos'],...ee.map(id=>[id,item(id).name+' · '+item(id).gear])],historyExercise)+'</div>'+
 section('Sessões',keys.length+' no filtro')+(keys.length?keys.slice(0,historyLimit).map(k=>{const d=db.days[k],strength=d.entries.filter(e=>e.sets?.some(s=>s.done&&!s.warm)).length,activities=d.entries.filter(realCardio);
  return '<article class="history">'+btn('<span><strong>'+fmtDate(k,{day:'2-digit',month:'long',year:'numeric'})+'</strong><small>'+h(prettyPlan(d))+' · '+strength+' exercícios · '+doneSets(d).length+' séries</small>'+(activities.length?'<small>'+h(activities.map(x=>item(x.id).name+' '+(x.min?num(x.min)+' min':'')).join(' · '))+'</small>':'')+'</span><em>'+sessionStatus(d)+'</em>','day','','data-date="'+h(k)+'"')+'</article>'
 }).join('')+(keys.length>historyLimit?btn('Carregar mais','history-more','block ghost'):''):blank('Nenhuma sessão neste filtro','Experimente outro intervalo ou ficha.'));
}
function progress(){
 const keys=recentKeys(trendRange).filter(k=>activeDay(db.days[k])),strength=keys.filter(k=>doneSets(db.days[k]).length);
 const allLifts=[...new Set(strength.flatMap(k=>db.days[k].entries.filter(e=>e.sets?.some(s=>s.done&&!s.warm)).map(e=>e.id)))];
 if(!allLifts.includes(selectedExercise))selectedExercise=allLifts[0]??'';
 const thisWeek=shift(localDate(),-((parse(localDate()).getDay()+6)%7));
 const days=new Set(keys.map(dateOf));
 const seven=Array.from({length:7},(_,i)=>{const start=shift(thisWeek,-(6-i)*7);return {start,n:[...days].filter(k=>k>=start&&k<=shift(start,6)).length}});
 const max=Math.max(1,...seven.map(x=>x.n));
 const weeks='<div class="barchart" role="img" aria-label="'+seven.map(x=>x.start+': '+x.n+' dias de treino').join('; ')+'">'+seven.map(x=>'<div class="barcol"><div style="height:'+ (x.n/max*90) +'%"><b>'+x.n+'</b></div><span>'+fmtDate(x.start,{day:'2-digit',month:'2-digit'})+'</span></div>').join('')+'</div>';
 const blocks=keys.flatMap(k=>db.days[k].entries.filter(realCardio));
 const cardioTypes=[...new Set(blocks.map(e=>e.id))];
 const cardioHtml=cardioTypes.map(id=>{
 const list=blocks.filter(e=>e.id===id),mins=list.reduce((a,e)=>a+Number(e.min),0),km=list.reduce((a,e)=>a+Number(e.km),0),paired=list.filter(e=>Number(e.min)>0&&Number(e.km)>0);
 const t=paired.reduce((a,e)=>a+Number(e.min),0),d=paired.reduce((a,e)=>a+Number(e.km),0);
 const pace=t&&d?(['corrida','caminhada'].includes(id)?num(t/d)+' min/km':num(d*60/t)+' km/h'):'Sem dados pareados';
 return '<div class="metric"><small>'+h(item(id).name)+' · '+list.length+' blocos</small><strong>'+num(mins)+' min · '+num(km)+' km</strong><small>'+pace+'</small></div>'
 }).join('');
 const pts=strength.slice().reverse().map(k=>{
 const sets=db.days[k].entries.filter(e=>e.id===selectedExercise).flatMap(e=>e.sets?.filter(s=>s.done&&!s.warm)??[]);
 if(!sets.length)return null;
 const best=sets.reduce((a,b)=>+b.kg>+a.kg||(+b.kg===+a.kg&&+b.reps>+a.reps)?b:a);
 return {k,l:+best.kg,r:+best.reps,v:volume(sets),sets};
 }).filter(Boolean);
 const last=pts.at(-1),prior=pts.at(-2), unit=metric==='reps'?'reps':metric==='volume'?'kg·rep':'kg';
 const common=prior&&last?[...new Set(last.sets.map(s=>Number(s.kg)))].filter(w=>prior.sets.some(s=>+s.kg===w)).sort((a,b)=>b-a)[0]:undefined;
 const matchingWeight=last?.l??0;
 const repsAt=(o,w)=>o.sets.filter(s=>+s.kg===w).map(s=>+s.reps);
 const sum=a=>a.reduce((acc,n)=>acc+n,0);
 const graph=pts.map(o=>({...o,y:metric==='load'?o.l:metric==='volume'?o.v:sum(repsAt(o,matchingWeight))})).filter(o=>metric!=='reps'||repsAt(o,matchingWeight).length);
 const best=pts.reduce((a,b)=>!a||b.l>a.l||(b.l===a.l&&b.r>a.r)?b:a,null);
 return hero('Consistência e desempenho','Evolução','Só séries de trabalho e atividades registradas.','leg')+
 choices('trendrange','Período',[['30','30 dias'],['90','90 dias'],['365','365 dias'],['','Tudo']],trendRange)+section('Visão geral','Sessões com registros reais')+
 '<div class="metrics">'+[['Dias de treino',days.size],['Sessões de força',strength.length],['Sessões com cardio',keys.filter(k=>db.days[k].entries.some(realCardio)).length],['Séries de trabalho',strength.reduce((a,k)=>a+doneSets(db.days[k]).length,0)]].map(([l,v])=>'<div class="metric"><small>'+l+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+
 section('Frequência','Até 7 semanas no período')+'<div class="panel">'+weeks+'</div>'+section('Cardio','Por atividade')+(blocks.length?'<div class="metrics">'+cardioHtml+'</div>':blank('Sem cardio no período','Registre minutos ou distância na sessão.'))+
 section('Por exercício','Variações separadas')+(last?
 choices('trendselect','Exercício',allLifts.map(id=>[id,item(id).name+' · '+item(id).gear]),selectedExercise)+
 '<div class="actions" style="margin-top:8px">'+Object.entries({load:'Carga',volume:'Volume',reps:'Reps na carga'}).map(([k,v])=>btn(v,'metric',k===metric?'selected':'','data-value="'+k+'" aria-pressed="'+(k===metric)+'"')).join('')+'</div>'+
 '<div class="metrics"><div class="metric"><small>Melhor série no período</small><strong>'+num(best.l)+' kg × '+best.r+'</strong><small>'+fmtDate(best.k,{dateStyle:'short'})+'</small></div><div class="metric"><small>Última sessão</small><strong>'+num(last.l)+' kg × '+last.r+'</strong><small>'+fmtDate(last.k,{dateStyle:'short'})+'</small></div></div>'+
 '<p class="comparison">'+(common!==undefined?'<strong>Na mesma carga · '+num(common)+' kg:</strong> '+repsAt(prior,common).join('/')+' → '+repsAt(last,common).join('/')+' reps <span class="sub">('+sum(repsAt(prior,common))+' → '+sum(repsAt(last,common))+' no total)</span>':prior?'As duas últimas sessões não têm carga em comum.':'Registre mais uma sessão para comparar.')+'</p>'+
 '<div class="panel">'+(metric==='reps'?'<p class="sub">Total de reps a '+num(matchingWeight)+' kg na variação escolhida.</p>':'')+plot(graph,unit)+
 '<details><summary>Ver pontos do gráfico</summary><ul class="point-list">'+graph.slice(-40).reverse().map(o=>'<li>'+fmtDate(o.k,{dateStyle:'short'})+' · '+num(o.y)+' '+unit+' · melhor série '+num(o.l)+' kg × '+o.r+'</li>').join('')+'</ul></details></div><p class="sub metric-note">Volume pela carga lançada: kg anotados × reps. O exercício indica se a carga é por mão. Útil para comparar a mesma variação.</p>':
 blank('Ainda sem séries de trabalho','Conclua uma série para começar a acompanhar.'));
}
function plot(p,unit){
 const lo=Math.min(...p.map(o=>o.y)),hi=Math.max(...p.map(o=>o.y)),t0=+parse(p[0].k),tn=+parse(p.at(-1).k);
 const x=o=>tn===t0?187:54+260*(+parse(o.k)-t0)/(tn-t0);
 const y=o=>hi===lo?68:106-(o.y-lo)*76/(hi-lo);
 const points=p.length<=600?p:p.filter((_,i)=>i===p.length-1||i%Math.ceil(p.length/600)===0);
 return '<svg class="chart" viewBox="0 0 350 148" role="img" aria-label="Evolução em '+unit+' ao longo das datas. Dados disponíveis na lista abaixo.">'+
 (hi===lo?[[68,hi]]:[[30,hi],[68,(hi+lo)/2],[106,lo]]).map(([y,n])=>'<line x1="50" x2="320" y1="'+y+'" y2="'+y+'"/><text x="46" y="'+(y+4)+'" text-anchor="end">'+num(n,1)+'</text>').join('')+
 '<polyline points="'+points.map(o=>x(o)+','+y(o)).join(' ')+'"/>'+points.map(o=>'<circle cx="'+x(o)+'" cy="'+y(o)+'" r="3"><title>'+dateOf(o.k)+' · '+num(o.y)+' '+unit+'</title></circle>').join('')+
 '<text x="'+x(p[0])+'" y="133" text-anchor="'+(tn===t0?'middle':'start')+'">'+fmtDate(p[0].k,{day:'2-digit',month:'2-digit'})+'</text>'+(tn!==t0?'<text x="315" y="133" text-anchor="end">'+fmtDate(p.at(-1).k,{day:'2-digit',month:'2-digit'})+'</text>':'')+'</svg>'
}

const catalogGroups=[
 ['A','Peito e tríceps'],['B','Costas e bíceps'],['C','Ombro e trapézio'],
 ['D','Pernas'],['E','Bíceps e tríceps'],['X','Extras e cardio'],
];
let catalogQuery='';
const openCatalogGroups=new Set(['A']);
function catalogMatches(exercise,terms){
 const searchable=norm(exercise.name+' '+exercise.gear+' '+(aliases[exercise.id]??''));
 return terms.every(term=>searchable.includes(term));
}
function catalogList(){
 const terms=norm(catalogQuery).trim().split(/\s+/).filter(Boolean);
 const exercises=cat().filter(exercise=>catalogMatches(exercise,terms));
 const groupKeys=catalogGroups.map(([key])=>key).join('');
 const groupEntries=[...catalogGroups,['other','Outros exercícios']];
 return groupEntries.map(([key,title])=>{
  const entries=exercises.filter(exercise=>{
   if(key==='other')return ![...groupKeys].some(group=>exercise.g.includes(group));
   if(key==='E')return exercise.g.includes(key)&&exercise.kind!=='cardio';
   return exercise.g.includes(key);
  }).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')||a.gear.localeCompare(b.gear,'pt-BR'));
  if(!entries.length)return '';
  const code=key==='X'?'':key==='other'?'':key;
  return '<details class="catalog-group" data-catalog-group="'+key+'" '+(terms.length||openCatalogGroups.has(key)?'open':'')+'>'+
   '<summary>'+ (code?'<span class="catalog-code">'+code+'</span>':'')+'<span class="catalog-group-name">'+title+'</span>'+
   '<span class="catalog-count" aria-label="'+entries.length+' exercícios">'+entries.length+'</span>'+
   '<span class="catalog-chevron" aria-hidden="true">'+ico('right')+'</span></summary>'+
   '<ul class="catalog-rows">'+entries.map(exercise=>'<li>'+thumb(exercise)+'<div><strong>'+h(exercise.name)+'</strong><small>'+h(gearLabel(exercise))+'</small></div></li>').join('')+'</ul></details>';
 }).join('')||blank('Nenhum exercício encontrado','Tente outro nome ou equipamento.');
}
function exerciseCatalog(){
 return '<section class="catalog-page"><h1>Exercícios</h1>'+
  '<label class="catalog-search"><span>Buscar exercício</span><input type="search" id="catalogSearch" placeholder="Nome ou aparelho" value="'+h(catalogQuery)+'" autocomplete="off" aria-controls="catalogResults"></label>'+
  '<div id="catalogResults">'+catalogList()+'</div></section>';
}
function paint(keep=false){
 const main=$('#main'),scroll=window.scrollY,nav=$('#nav');
 const content=tab==='health'?healthDashboard():tab==='exercises'?exerciseCatalog():recoveryLocked?blank('Histórico protegido','Abra Seus dados para baixar a cópia original ou importar um backup.'):tab==='train'?workout():tab==='history'?workoutHistory():progress();
 main.innerHTML='<div '+(keep?'':'class="appear"')+'>'+content+'</div>';
 if(tab==='health')queueMicrotask(loadHealth);
 if(!nav.querySelector('[data-tab]')){
  nav.innerHTML=Object.entries(labels).map(([key,label])=>btn(ico(key)+label,'tab','','data-tab="'+key+'"')).join('');
 }
 nav.querySelectorAll('[data-tab]').forEach(button=>{
  const active=button.dataset.tab===tab;
  button.classList.toggle('active',active);
  if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
 });
 document.querySelectorAll('.focus-ex input').forEach(input=>{if(day()?.finished)input.readOnly=true});
 if(keep)window.scrollTo(0,scroll);else window.scrollTo(0,0);
}
function navigate(next){
 if(!Object.hasOwn(labels,next)||next===tab)return;
 tab=next;
 window.history.replaceState(null,'',tab==='health'?'?tab=health':location.pathname);
 paint();
}
document.addEventListener('toggle',event=>{
 const group=event.target;
 const key=group.dataset?.catalogGroup;
 if(!key||!group.isConnected||catalogQuery.trim())return;
 if(group.open)openCatalogGroups.add(key);else openCatalogGroups.delete(key);
},true);
let opener=null;function show(title,content){const dia=$('#dialog');if(!dia.open)opener=document.activeElement;$('#dialogBody').innerHTML='<div class="sectionhead"><h2 id="dialogTitle">'+title+'</h2>'+ib('close','Fechar','close')+'</div>'+content;if(!dia.open)dia.showModal()}
function hide(){modal=null;$('#dialog').close()}
function routineGymControl(group){
 if(!routineByGym.habitual[group])return '';
 return '<label class="routine-gym">Academia<select id="routineGym">'+
  Object.entries(gymLabels).map(([key,label])=>'<option value="'+key+'"'+(key===routineGym?' selected':'')+'>'+label+'</option>').join('')+
  '</select></label>';
}
function picker(type,ei){modal={type,ei};const titles={catalog:day()?.entries.length?'Adicionar exercício':'Escolher primeiro exercício',extras:'Extras do dia',template:'Editar ficha '+plan,replace:'Trocar exercício'};
show(titles[type],(type==='template'?'<p class="sub">Marque os exercícios padrão para os próximos treinos. Sessões antigas não mudam.</p>':'')+(type==='catalog'?routineGymControl(day()?.plan??plan):'')+'<input type="search" class="search" id="search" placeholder="Buscar nome ou aparelho" aria-label="Buscar exercício"><div id="picklist"></div><div class="modalbuttons">'+btn('Criar exercício personalizado','custom','ghost')+(type==='template'?btn('Reordenar ficha','template-order','ghost')+btn('Concluir edição','close','primary'):'')+'</div>');listPicks('')}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function listPicks(q){
let {type,ei}=modal;const current=day()?.plan??plan;
const recent=new Set(byDate().slice(0,12).flatMap(k=>db.days[k].entries.filter(e=>e.sets?.some(s=>s.done)||realCardio(e)).map(e=>e.id)));
const routine=type==='catalog'?routineByGym[routineGym][current]??[]:[];
const routineTitle='Minha rotina · '+gymLabels[routineGym];
const old=type==='replace'?item(day().entries[ei].id):null;
const sameName=m=>!!old&&m.id!==old.id&&((movement[m.id]&&movement[m.id]===movement[old.id])||norm(m.name)===norm(old.name));
const score=m=>Number(sameName(m))*32+Number(m.g.includes(current))*8+Number(db.favorites.includes(m.id))*4+Number(recent.has(m.id))*2;
const chosen=type==='template'?db.templates[plan]:day()?.entries.map(e=>e.id)??[];
const terms=norm(q).trim().split(/\s+/).filter(Boolean);
let options=cat().filter(i=>{
 const searchable=norm(i.name+' '+i.gear+' '+(aliases[i.id]??''));
 return (type!=='extras'||i.g.includes('X')||terms.length)&&terms.every(term=>searchable.includes(term));
});
options.sort((a,b)=>score(b)-score(a));
const markup=m=>btn(thumb(m)+'<strong>'+h(m.name)+'<span class="sub">'+h(m.gear)+'</span></strong><span>'+(chosen.includes(m.id)&&m.kind!=='cardio'?'✓':db.favorites.includes(m.id)?'★':'+')+'</span>','pick','pick '+(chosen.includes(m.id)&&type==='template'?'selected':''),'data-id="'+h(m.id)+'" '+(type==='template'?'aria-pressed="'+chosen.includes(m.id)+'"':chosen.includes(m.id)&&m.kind!=='cardio'?'disabled':''));
const aSections=['Peito · supino reto e vertical','Peito · supino inclinado','Peito · crucifixo','Tríceps · polia e corda','Tríceps · outras opções'];
const aCategory=m=>({'supino-reto':aSections[0],'supino-inclinado':aSections[1],crucifixo:aSections[2],'triceps-extensao':aSections[3],'triceps-frances':aSections[3],'triceps-extensao-sentado':aSections[4]}[movement[m.id]]??(m.id==='testa'?aSections[4]:'Sugeridos para A'));
const tailored=current==='A'&&type==='catalog';
const category=m=>sameName(m)?'Outras variações':routine.includes(m.id)?routineTitle:tailored&&m.g.includes('A')?aCategory(m):db.favorites.includes(m.id)?'Favoritos':recent.has(m.id)?'Recentes':m.g.includes(current)&&type!=='extras'?'Sugeridos para '+current:'Todos os exercícios';
const categories=[routineTitle,'Outras variações',...(tailored?aSections:[]),'Favoritos','Recentes','Sugeridos para '+current,'Todos os exercícios'];
$('#picklist').innerHTML=(q?options.map(markup).join(''):categories.map(l=>{const list=options.filter(m=>category(m)===l);if(l===routineTitle)list.sort((a,b)=>routine.indexOf(a.id)-routine.indexOf(b.id));return list.length?'<h3 class="pick-section">'+h(l)+'</h3>'+list.map(markup).join(''):''}).join(''))||'<p class="sub">Nenhum exercício encontrado.</p>';
}
let exportPeriod='90',exportWarm=false;
const visitEndpoint='/api/visits';
let visitRequest;
function recordVisit(){
 if(visitRequest)return visitRequest;
 let id='';
 try{
  id=sessionStorage.getItem('caderno-visita')||crypto.randomUUID();
  sessionStorage.setItem('caderno-visita',id);
 }catch{return Promise.resolve()}
 visitRequest=fetch(visitEndpoint,{method:'POST',headers:{'Content-Type':'text/plain'},body:id,keepalive:true,cache:'no-store'})
  .catch(()=>null).finally(()=>{visitRequest=null});
 return visitRequest;
}
async function visitsModal(){
 const current={type:'visits'};
 modal=current;
 show('Acessos ao Caderno','<p class="sub" role="status">Carregando visitas…</p>');
 try{
  await recordVisit();
  const response=await fetch(visitEndpoint,{cache:'no-store'});
  if(modal!==current)return;
  if(response.status===401){
   const back=encodeURIComponent('/?view=visits');
   show('Acessos ao Caderno','<p>Entre com a conta que publicou o Caderno para ver as visitas.</p><a class="access-signin" href="/signin-with-chatgpt?return_to='+back+'" target="_top">Entrar com ChatGPT</a>');
   return;
  }
  if(response.status===403){show('Acessos ao Caderno','<p>Este painel é exclusivo da conta proprietária do site.</p>');return}
  if(!response.ok)throw new Error('Acessos indisponíveis');
  const stats=await response.json();
  if(modal!==current)return;
  const last=stats.last?new Date(stats.last).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}):'Nenhuma visita registrada';
  show('Acessos ao Caderno','<div class="metrics"><div class="metric"><small>Visitas nos últimos 30 dias</small><strong>'+num(stats.total,0)+'</strong></div>'+
   '<div class="metric"><small>Última visita · horário de Brasília</small><strong>'+h(last)+'</strong></div></div>'+
   '<p class="sub">O Caderno conta uma abertura por sessão do navegador e exclui acessos do proprietário conectado. As visitas são anônimas.</p>'+
   btn('Atualizar','visits','ghost block'));
 }catch{
  if(modal===current)show('Acessos ao Caderno','<p class="sub">Não foi possível consultar as visitas agora.</p>'+btn('Tentar novamente','visits','ghost block'));
 }
}
const drivePath='/api/drive';
let driveInFlight;
function getDrivePreference(key){
 try{return localStorage.getItem('caderno-drive-'+key)}catch{return null}
}
function setDrivePreference(key,value){
 try{localStorage.setItem('caderno-drive-'+key,value)}catch{}
}
function driveDays(only){
 const today=localDate();
 const first=today.slice(0,8)+'01', week=shift(today,-6), since=first<week?first:week;
 const days=new Map();
 for(const key of byDate().reverse()){
  const date=dateOf(key), day=db.days[key];
  if((only?key!==only:date<since||date>today)||!activeDay(day))continue;
  const sessions=days.get(date)??[];
  sessions.push({id:key,plan:day.plan,finished:!!day.finished,entries:day.entries.map(entry=>{
   const exercise=item(entry.id);
   return {...entry,exercise:exercise.name,equipment:exercise.gear,loadPerHand:isPerHand(exercise)};
  })});
  days.set(date,sessions);
 }
 return [...days].map(([date,sessions])=>({date,sessions}));
}
async function driveStatus(){
 return fetch(drivePath,{cache:'no-store'});
}
async function driveModal(){
 const marker={type:'drive'};
 modal=marker;
 show('Google Drive','<p role="status">Conferindo conexão…</p>');
 try{
  const response=await driveStatus();
  if(modal!==marker)return;
  if(response.status===401){
   show('Google Drive','<p>Entre com a conta proprietária para configurar o envio.</p><a class="access-signin" target="_top" href="/signin-with-chatgpt?return_to=%2F%3Fview%3Ddrive">Entrar com ChatGPT</a>');return;
  }
  if(response.status===403){show('Google Drive','<p>Este envio está disponível para o proprietário do Caderno.</p>');return}
  if(!response.ok)throw Error();
  const {configured}=await response.json();
  if(modal!==marker)return;
  if(!configured){show('Google Drive','<p>Vincule a pasta privada do Caderno para enviar os treinos.</p>'+btn('Configurar Drive','drive-setup','primary block'));return}
  const last=getDrivePreference('last');
  const status=driveQueue().length?'Sincronização pendente. Toque em Sincronizar agora para tentar novamente.':last?'Último envio confirmado neste navegador: '+new Date(last).toLocaleString('pt-BR'):'Nenhum envio confirmado neste navegador.';
  show('Google Drive','<p class="sub" role="status" id="driveSyncStatus">'+h(status)+'</p>'+
   '<p class="sub">Sincronizar agora salva o mês corrente e os últimos 7 dias em Envios manuais. Excluir uma sessão remove as cópias nas duas pastas.</p>'+
   '<label class="include"><input type="checkbox" id="driveAuto" '+(getDrivePreference('auto')==='1'?'checked':'')+'> Enviar ao finalizar e na primeira abertura do dia</label>'+
   '<div class="modalbuttons">'+btn('Sincronizar agora','drive-now','primary block')+btn('Configurar conexão','drive-setup','ghost')+'</div>');
 }catch{if(modal===marker)show('Google Drive','<p>Não foi possível verificar a conexão com o Drive.</p>'+btn('Tentar novamente','drive','ghost block'))}
}
async function driveSetup(){
 const marker={type:'drive-setup'};
 modal=marker;
 show('Configurar Google Drive','<p role="status">Preparando a conexão…</p>');
 try{
  const response=await fetch(drivePath+'/setup',{cache:'no-store'});
  if(!response.ok)throw Error();
  const {script}=await response.json();
  if(modal!==marker)return;
  show('Configurar Google Drive',
   '<p>1. Para atualizar, abra o projeto do Caderno ou crie um projeto novo no <a target="_blank" rel="noopener" href="https://script.google.com/">Google Apps Script</a> com a conta da pasta Caderno de Carga.</p>'+
   '<p>2. Cole este código e salve. Mantenha o projeto privado: o código contém a chave da conexão.</p>'+
   '<textarea class="drive-setup-code" id="driveSetupScript" aria-label="Código para o Google Apps Script" rows="4" readonly>'+h(script)+'</textarea>'+
   btn('Copiar código','drive-copy','ghost block')+
   '<p>3. Para atualizar, use Implantar → Gerenciar implantações → Editar → Nova versão → Implantar. Mantenha a mesma URL. Para a primeira conexão, em Implantar → Nova implantação → Aplicativo da Web, selecione Executar como Eu e acesso Qualquer pessoa. O script valida a assinatura antes de gravar na pasta.</p>'+
   '<form id="driveSetupForm" class="modalbuttons"><label for="driveEndpoint">URL da implantação terminada em /exec</label><input type="url" id="driveEndpoint" required placeholder="https://script.google.com/macros/s/…/exec"><button type="submit" class="primary">Vincular e testar</button><p role="status" id="driveSetupStatus"></p></form>');
 }catch{if(modal===marker)show('Google Drive','<p>Não foi possível abrir a configuração. Tente novamente conectado como proprietário.</p>')}
}
async function driveError(response){
 const body=await response.json().catch(()=>({}));
 const messages={
  setup:'Vincule o Google Drive em Seus dados.',
  size:'O envio ultrapassou o limite de tamanho.',
  'google-login':'O Google pediu login para abrir o script. Confira o acesso da implantação.',
  'google-http':'O Google não respondeu à solicitação de envio.',
  'google-format':'O script do Google respondeu em um formato inesperado. Confira a URL /exec.',
  'google-rejected':'O Google recusou a operação. Atualize o script do Caderno em Configurar conexão e confira as permissões.',
  'drive-timeout':'O Google demorou para responder. Confira a pasta no Drive antes de tentar novamente.',
  'wrong-script':'A URL aponta para outro script. Use a implantação do Caderno de Carga.',
  url:'Cole a URL do aplicativo da Web terminada em /exec.',
 };
 if(response.status===401)return 'Entre como proprietário para sincronizar.';
 if(response.status===403)return 'O envio está disponível para o proprietário do Caderno.';
 return messages[body.error]??'Não foi possível enviar ao Drive.';
}
function driveQueue(){
 try{return JSON.parse(getDrivePreference('queue')||'[]')}catch{return []}
}
function queueSession(key,remove=false){
 if(getDrivePreference('auto')!=='1'&&!getDrivePreference('last'))return;
 const list=driveQueue().filter(job=>job.key!==key);
 list.push({key,remove,token:crypto.randomUUID()});
 setDrivePreference('queue',JSON.stringify(list));
 return syncDrive(true,true);
}
function syncDrive(automatic=false,queueOnly=false){
 if(recoveryLocked||saveState==='error'||(automatic&&!queueOnly&&getDrivePreference('auto')!=='1'))return;
 const message=text=>{
  const status=$('#driveSyncStatus');
  if(status)status.textContent=text;
  if(!automatic||text.includes('pendente'))toast(text);
 };
 const run=async()=>{
  if(!automatic)message('Enviando treinos ao Google Drive…');
  async function send(action,days){
   const response=await fetch(drivePath,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,days})});
   if(!response.ok)throw Error(await driveError(response));
   const result=await response.json();
   if(result.days!==days.length)throw Error('Envio incompleto.');
   setDrivePreference('last',new Date().toISOString());
  }
  let count=0;
  for(const job of driveQueue()){
   if(!driveQueue().some(x=>x.token===job.token))continue;
   const days=job.remove?[{date:dateOf(job.key),sessions:[{id:job.key}]}]:driveDays(job.key);
   if(days.length){
    await send(job.remove?'remove':'sync',days);
    count++;
   }
   setDrivePreference('queue',JSON.stringify(driveQueue().filter(x=>x.token!==job.token)));
  }
  const days=queueOnly?[]:driveDays();
  if(days.length)await send(automatic?'sync':'manual',days);
  if(days.length||count)message(days.length&&!automatic?'Envios manuais · '+days.length+' dia(s) atualizado(s)':'Drive atualizado');
  else if(!automatic)message('Nenhum treino registrado no período.');
 };
 driveInFlight=(driveInFlight||Promise.resolve()).then(run).catch(error=>message('Sincronização pendente. '+error.message));
 return driveInFlight;
}
function retryDrive(){
 if(driveQueue().length)syncDrive(true,true);
}
window.addEventListener('online',retryDrive);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)retryDrive()});

function dataModal(){
 modal={type:'data'};show('Seus dados','<p class="sub">Os registros ficam neste aparelho. Antes de limpar o Safari ou trocar de iPhone, guarde o backup fora do navegador.</p>'+
 (lastBackup&&!Number.isNaN(+new Date(lastBackup))?'<p class="sub">Último backup gerado: '+h(new Date(lastBackup).toLocaleString('pt-BR'))+'</p>':'<p class="sub">Nenhum backup gerado registrado.</p>')+
 '<div class="modalbuttons">'+(recoveryLocked?(recoveryRaw?btn('Baixar dados originais','raw','primary'):''):btn('Exportar para análise','export-options','primary')+btn('Baixar backup completo','json'))+
 btn('Importar backup JSON','import','ghost')+btn('Ver cópia pré-restauração','recovery','ghost')+btn('Acessos ao Caderno','visits','ghost')+btn('Google Drive','drive','ghost')+'</div><p class="sub">O site contabiliza visitas anônimas. Os dados de treino ficam no aparelho.</p>');
}
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);toast('Download solicitado')}
const exportKeys=()=>recentKeys(exportPeriod).slice().reverse();
function summaryText(){
 const keys=exportKeys().filter(k=>activeDay(db.days[k])||(exportWarm&&db.days[k].entries.some(e=>e.sets?.some(s=>s.done))));
 const count=keys.reduce((n,k)=>n+doneSets(db.days[k]).length,0);
 const intro='Caderno de Carga | '+(keys.length?dateOf(keys[0])+' a '+dateOf(keys.at(-1)):'Sem sessões realizadas no período')+' | '+keys.length+' sessões | '+count+' séries de trabalho. A carga de halteres segue a unidade indicada em cada exercício.';
 return [intro,...keys.slice(-20).map(k=>{const d=db.days[k];return [dateOf(k)+' — '+prettyPlan(d)+' ('+sessionStatus(d)+')',...d.entries.map(e=>{
  const m=item(e.id);if(realCardio(e))return '- '+m.name+': '+[e.min?num(e.min)+' min':'',e.km?num(e.km)+' km':'',e.mode].filter(Boolean).join(' · ');
  const sets=e.sets?.filter(s=>s.done&&(!s.warm||exportWarm))??[];return sets.length?'- '+m.name+' ('+m.gear+'): '+sets.map(s=>(s.warm?'AQ ':'')+describeSet(m,s)).join(' / '):'';
 }).filter(Boolean)].join('\n')}),...(keys.length>20?['Resumo com as 20 sessões mais recentes; veja o CSV para o período inteiro.']:[])].join('\n\n')
}
function exportModal(){show('Exportar para análise',choices('exportperiod','Período',[['30','30 dias'],['90','90 dias'],['365','365 dias'],['','Todo o histórico']],exportPeriod)+
 '<label class="include"><input type="checkbox" id="exportwarm" '+(exportWarm?'checked':'')+'> Incluir aquecimentos concluídos</label><label class="filter-label">Resumo copiável<textarea rows="5" readonly id="exportsummary">'+h(summaryText())+'</textarea></label><div class="modalbuttons">'+btn('Compartilhar CSV','export-share','primary')+btn('Baixar CSV','csv')+btn('Copiar resumo','export-copy','ghost')+'</div><p class="sub">Séries pendentes ficam no backup, não no CSV.</p>')}
async function copySummary(){const t=$('#exportsummary');if(!t)return;try{await navigator.clipboard.writeText(t.value);toast('Resumo copiado')}catch{t.focus();t.select();toast('Texto selecionado. Use Copiar no iPhone.');}}
async function csv(share=false){
 const rows=[['data','sessao_id','status_sessao','ficha','exercicio_id','exercicio','aparelho','tipo','bloco','serie','carga_kg','carga_por_mao','repeticoes','minutos','distancia_km','local_cardio']];
 for(const k of exportKeys()){const d=db.days[k];d.entries.forEach((e,i)=>{const m=item(e.id),base=[dateOf(k),k,sessionStatus(d),d.plan,e.id,m.name,m.gear];let w=0,a=0;
 if(e.sets){for(const s of e.sets){const j=s.warm?++a:++w;if(s.done&&(!s.warm||exportWarm))rows.push([...base,s.warm?'aquecimento':'trabalho',i+1,j,bodyweight(m)?'':s.kg,isPerHand(m)?'sim':'não',s.reps,'','','']);}}
 else if(realCardio(e))rows.push([...base,'cardio',i+1,'','','','',e.min,e.km,e.mode]);});}
 if(rows.length===1){toast('Nada realizado no período selecionado.');return}
 const cell=x=>'"'+String(x??'').replace(/^[\s]*[=+@\-]/,"'$&").replace(/"/g,'""')+'"';
 const name='treinos-'+localDate()+'.csv',type='text/csv;charset=utf-8',content='﻿'+rows.map(r=>r.map(cell).join(';')).join('\r\n');
 if(share&&typeof File!=='undefined'&&navigator.share){const file=new File([content],name,{type});if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Caderno de Carga'});return}catch(err){if(err.name==='AbortError')return}}}
 download(name,content,type);
}

function setDay(k){if(!validDateKey(k))return;date=dateOf(k);sessionKey=Object.hasOwn(db.days,k)?k:keysOn(date)[0]??date;plan=groups[day()?.plan]?day().plan:plan;tab='train';focusIndex=null;details=false;paint()}

function customForm(){const back=modal;modal={type:'custom',back};show('Novo exercício','<form id="customform"><div class="fields"><label>Nome<input name="name" maxlength="70" required></label><label>Aparelho / variação<input name="gear" maxlength="44" required></label></div><label class="sub">Tipo de aparelho<select name="kind">'+Object.entries({bar:'Barra',dumb:'Halter (por mão)',press:'Máquina',cable:'Polia',leg:'Máquina de pernas',body:'Peso corporal',cardio:'Cardio'}).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><div class="modalbuttons"><button class="primary" type="submit">Salvar exercício</button></div></form>')}
$('#data').innerHTML=ico('data');$('#data').dataset.act='data';
document.addEventListener('click',event=>{
const b=event.target.closest('[data-act]');if(!b||b.disabled)return;
const {e,i,act,id}=b.dataset,d=day(),entry=d?.entries[Number(e)];let s=entry?.sets?.[Number(i)];
switch(act.trim()){
case 'tab':navigate(b.dataset.tab);break;
case 'day':setDay(b.dataset.date);break;
case 'today':setDay(localDate());break;
case 'week':setDay(shift(date,Number(b.dataset.step)));break;
case 'plan':plan=b.dataset.plan;paint(true);break;
case 'start':case 'start-template':case 'free':case 'cardio':
  if(!d&&!recoveryLocked){db.days[sessionKey]={plan:act==='free'?'livre':plan,finished:false,entries:[],cardioOnly:act==='cardio',fromTemplate:act==='start-template'};if(act==='start-template')db.templates[plan].forEach(id=>add(id));focusIndex=null;details=false;doSave();if(act==='cardio')picker('extras');else if(act==='free'||act==='start')picker('catalog')}break;
case 'toggle-dates':details=!details;paint(true);break;
case 'new-session':sessionKey=date+'~'+Date.now().toString(36);focusIndex=null;paint();break;
case 'focus-ex':focusIndex=Number(e);paint(true);document.getElementById('ex-'+e)?.scrollIntoView({block:'nearest'});break;
case 'undo':if(undoOp){const u=undoOp;undoOp=null;db.days[u.key]=u.before;sessionKey=u.key;date=dateOf(u.key);focusIndex=null;doSave().then(ok=>{if(ok&&u.deleted)queueSession(u.key)})}break;
case 'catalog':case 'extras':case 'template':if(d?.finished){toast('Reabra a sessão para editar.');break}picker(act);break;
case 'pick':{
  const {type,ei}=modal;
  if(type==='template'){const t=db.templates[plan];if(t.includes(id))db.templates[plan]=t.filter(x=>x!==id);else t.push(id);doSave();listPicks($('#search').value);return}
  hide();
  if(type==='replace'){const old=d.entries[ei];const next=newEntry(id);next.extra=!!old.extra;
   if(old.sets?.some(v=>v.done)||realCardio(old))d.entries.splice(ei+1,0,next);else d.entries[ei]=next;
   focusIndex=(d.entries[ei]===next?ei:ei+1);
  }else add(id,type==='extras');
  doSave();break}
case 'custom':customForm();break;
case 'repeat':{
 const prior=prev(entry.id),x=prior[Number(b.dataset.w)]??prior.at(-1);if(!x||!s||s.done)break;
 s.kg=bodyweight(item(entry.id))?'0':x.kg;s.reps=x.reps;patchEntry(Number(e));save();document.querySelector('[data-act="set"][data-e="'+e+'"][data-i="'+i+'"]')?.focus({preventScroll:true});break}
case 'set':{
 if(!s)break;
 if(d.finished){toast('Reabra a sessão para alterar uma série.');break}
 const row=b.closest('.set'),bw=bodyweight(item(entry.id)),kg=bw?'0':decimal(row.querySelector('[data-field="kg"]').value),reps=decimal(row.querySelector('[data-field="reps"]').value,true);
 if(!s.done&&(kg===null||reps===null||!Number(reps)||kg==='')){row.nextElementSibling.textContent=bw?'Informe as repetições em número inteiro acima de zero.':'Informe uma carga válida (ou 0 kg) e repetições inteiras.';break}
 if(!s.done){s.kg=kg||'0';s.reps=reps} s.done=!s.done;patchEntry(Number(e));save();refreshCount();
 const target=document.querySelector('#ex-'+e+' .next-set input')??document.querySelector('[data-act="set"][data-e="'+e+'"][data-i="'+i+'"]');
 if(event.detail===0)target?.focus({preventScroll:true});break}

case 'warm':case 'more':{
  if(d.finished){toast('Reabra a sessão para editar.');break}if(!entry?.sets||entry.sets.length>=30){toast('Limite de 30 séries por exercício.');break}
  const n={kg:'',reps:'',done:false,warm:act==='warm'};
  if(n.warm)entry.sets.splice(entry.sets.findIndex(v=>!v.warm)<0?entry.sets.length:entry.sets.findIndex(v=>!v.warm),0,n);
  else entry.sets.push(n);focusIndex=Number(e);patchEntry(Number(e));refreshCount();save();break}
case 'exmenu':{if(d.finished){toast('Reabra a sessão para editar.');break}
  const m=item(entry.id);modal={type:'exercise',ei:Number(e)};show(h(m.name),'<p class="sub">'+h(gearLabel(m))+'</p><div class="modalbuttons">'+btn(db.favorites.includes(m.id)?'Remover dos favoritos':'Favoritar exercício','favorite')+btn('Trocar exercício ou aparelho','swap')+(entry.sets?.length?btn('Gerenciar séries','manage-sets'):'')+btn('Remover deste treino','remove-ask','danger')+'</div>');break}
case 'favorite':{
  const m=d.entries[modal.ei].id;db.favorites=db.favorites.includes(m)?db.favorites.filter(x=>x!==m):[...db.favorites,m];save();hide();toast('Favoritos atualizados');break}
case 'swap':{
  const old=d.entries[modal.ei];if(d.finished){toast('Reabra a sessão para editar.');break}
  if(old.sets?.some(s=>s.done||s.kg!==''||s.reps!=='')||old.min||old.km||old.mode){
    const ei=modal.ei;show('Trocar aparelho?','<p class="sub">Séries concluídas e cardio registrado serão preservados. Se já treinou neste aparelho, o novo entra como um cartão separado.</p>'+btn('Escolher substituto','swap-ok','primary block','data-e="'+ei+'"'));break}
  picker('replace',modal.ei);break}
case 'swap-ok':picker('replace',Number(e));break;
case 'manage-sets':{
  const ei=modal.ei;let w=0,a=0;show('Gerenciar séries','<p class="sub">Remova uma linha adicionada por engano.</p><div class="modalbuttons">'+d.entries[ei].sets.map((sr,j)=>btn(h((sr.warm?'Aquecimento '+(++a):'Trabalho '+(++w))+' · '+(sr.kg||'—')+' kg × '+(sr.reps||'—')+' · remover'),'remove-set-ask','ghost','data-e="'+ei+'" data-i="'+j+'"')).join('')+'</div>');break}
case 'remove-set-ask':show('Remover esta série?','<p class="sub">A carga e as repetições desta linha serão apagadas.</p>'+btn('Remover série','remove-set','danger block','data-e="'+e+'" data-i="'+i+'"'));break;
case 'remove-set':hide();undoable(()=>entry.sets.splice(Number(i),1));break;
case 'remove-ask':show('Remover exercício?','<p class="sub">Os dados deste exercício serão apagados apenas desta sessão.</p>'+btn('Remover exercício','remove','danger block','data-e="'+modal.ei+'"'));break;
case 'remove':hide();focusIndex=null;undoable(()=>d.entries.splice(Number(e),1));break;
case 'finish':if(!d.finished&&!activeDay(d)){toast('Registre uma série de trabalho ou uma atividade antes de finalizar.');break}d.finished=!d.finished;const finishedKey=sessionKey;doSave().then(ok=>{if(ok){toast(d.finished?'Treino finalizado':'Sessão reaberta');if(getDrivePreference('auto')==='1')queueSession(finishedKey)}});break;
case 'session':modal={type:'session'};show('Opções do treino','<div class="modalbuttons">'+(d.plan!=='livre'?btn('Salvar exercícios como ficha '+d.plan,'save-template'):'')+btn('Apagar sessão do dia','delete-ask','danger')+'</div>');break;
case 'save-template':show('Atualizar ficha '+d.plan,'<p class="sub">Selecione o que deve ficar no modelo. Extras começam desmarcados.</p><div class="template-checks">'+d.entries.map((x,i)=>'<label><input type="checkbox" value="'+i+'" '+(!x.extra?'checked':'')+'> '+h(item(x.id).name+' · '+item(x.id).gear)+'</label>').join('')+'</div>'+btn('Salvar seleção','template-confirm','primary block'));break;
case 'template-confirm':db.templates[d.plan]=[...new Set([...document.querySelectorAll('.template-checks input:checked')].map(x=>d.entries[Number(x.value)].id))];hide();doSave().then(ok=>{if(ok)toast('Ficha atualizada')});break;
case 'template-order':show('Ordem da ficha '+plan,'<div class="modalbuttons">'+db.templates[plan].map((id,i)=>'<div class="order-item"><strong>'+h(item(id).name+' · '+item(id).gear)+'</strong><div class="actions">'+btn('Subir','template-move','ghost','data-i="'+i+'" data-step="-1" '+(i===0?'disabled':''))+btn('Descer','template-move','ghost','data-i="'+i+'" data-step="1" '+(i===db.templates[plan].length-1?'disabled':''))+'</div></div>').join('')+'</div>'+btn('Concluir','close','primary block'));break;
case 'template-move':{const a=Number(i),j=a+Number(b.dataset.step),t=db.templates[plan];if(j>=0&&j<t.length){[t[a],t[j]]=[t[j],t[a]];save();caseOrder();}break}
case 'delete-ask':show('Apagar esta sessão?','<p class="sub">Remove esta sessão do aparelho e, com o Drive vinculado neste navegador, das duas pastas. Os outros treinos do dia ficam salvos.</p>'+btn('Apagar sessão','delete','danger block'));break;
case 'delete':hide();focusIndex=null;{const key=sessionKey;undoOp={key,before:structuredClone(d),deleted:true};delete db.days[key];doSave().then(ok=>{if(ok)queueSession(key,true)})}break;
case 'metric':metric=b.dataset.value;paint(true);break;
case 'health-reload':{const target=$('#healthContent');if(target)target.innerHTML=blank('Atualizando indicadores','Lendo P01, P02 e P03…');loadHealth();break}
case 'data':dataModal();break;
case 'visits':visitsModal();break;
case 'drive':driveModal();break;
case 'drive-setup':driveSetup();break;
case 'drive-now':syncDrive();break;
case 'drive-copy':{
 const field=$('#driveSetupScript');
 navigator.clipboard?.writeText(field.value).then(()=>toast('Código copiado')).catch(()=>{field.focus();field.select()});
 if(!navigator.clipboard){field.focus();field.select()}
 break;
}
case 'csv':csv();break;
case 'json':if(!recoveryLocked)lastBackup=new Date().toISOString();download('backup-caderno-de-carga-'+localDate()+'.json',JSON.stringify({...db,version:2,lastBackup},null,2),'application/json');if(!recoveryLocked){db.lastBackup=lastBackup;save();dataModal()}break;
case 'raw':if(recoveryRaw)download('caderno-dados-originais.json',recoveryRaw,'application/json');break;
case 'recovery':CargaStore.recovery().then(x=>{if(x)confirmRestore(x);else toast('Não há cópia pré-restauração neste aparelho.')}).catch(()=>toast('Não foi possível ler a cópia.'));break;
case 'export-options':exportModal();break;
case 'export-copy':copySummary();break;
case 'export-share':csv(true);break;
case 'history-more':historyLimit+=40;paint(true);break;
case 'import':$('#import').click();break;
case 'restore':{
 const next=modal.data,old=structuredClone(db),locked=recoveryLocked;
 hide();saveState='pending';statusBar();saveQueue=saveQueue.then(async()=>{
  try{await CargaStore.save(next,locked?null:{...old,version:2});db=next;recoveryLocked=false;saveState='saved';saveError='';lastBackup=db.lastBackup??'';focusIndex=null;paint();toast('Backup restaurado')}
  catch(err){saveState='error';saveError=err.message;toast('Não foi possível restaurar. O histórico não foi substituído.')}
  statusBar();
 });break}
case 'close':hide();break;
}
});
function patchEntry(ei){const a=document.getElementById('ex-'+ei);if(a)a.outerHTML=renderEntry(day().entries[ei],ei,true)}
function refreshCount(){const el=$('#sessionCount');const d=day();if(el&&d)el.textContent='· '+doneSets(d).length+'/'+d.entries.reduce((n,e)=>n+(e.sets?.filter(x=>!x.warm).length??0),0)+' séries'}
function caseOrder(){show('Ordem da ficha '+plan,'<div class="modalbuttons">'+db.templates[plan].map((id,i)=>'<div class="order-item"><strong>'+h(item(id).name+' · '+item(id).gear)+'</strong><div class="actions">'+btn('Subir','template-move','ghost','data-i="'+i+'" data-step="-1" '+(i===0?'disabled':''))+btn('Descer','template-move','ghost','data-i="'+i+'" data-step="1" '+(i===db.templates[plan].length-1?'disabled':''))+'</div></div>').join('')+'</div>'+btn('Concluir','close','primary block'));}
document.addEventListener('input',({target:t})=>{
 if(t.id==='catalogSearch'){
  catalogQuery=t.value;
  $('#catalogResults').innerHTML=catalogList();
  return;
 }
 if(t.id==='search'&&modal){listPicks(t.value);return}
 const d=day(),e=d?.entries[Number(t.dataset.e)];if(!e||d.finished)return;
 if(t.dataset.field){
 const f=t.dataset.field,s=e.sets[Number(t.dataset.i)],v=decimal(t.value,f==='reps');const row=t.closest('.set');
 const err=row.nextElementSibling,invalid=v===null||(f==='reps'&&v==='0');
 t.setAttribute('aria-invalid',String(invalid));
 err.textContent=invalid?'Use '+(f==='reps'?'um número inteiro acima de zero.':'um número válido, por exemplo 12,5.'):row.querySelector('[aria-invalid="true"]')?'Corrija o campo indicado.':'';
 if(invalid)return;
 s[f]=v;if(v===''&&s.done){s.done=false;row.classList.remove('done');const b=row.querySelector('button');b.classList.remove('selected');b.classList.add('ghost');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',s.warm?'Concluir aquecimento':'Concluir série');refreshCount()}
 const slot=err.nextElementSibling;if(s.kg!==''||s.reps!=='')slot.innerHTML='';
 save();return;
 }
 if(t.dataset.cardio){const f=t.dataset.cardio,v=f==='mode'?t.value.slice(0,70):decimal(t.value);
 t.setAttribute('aria-invalid',String(v===null));if(v!==null){e[f]=v;const pace=t.closest('article').querySelector('[data-pace]');if(pace)pace.textContent=Number(e.min)>0&&Number(e.km)>0?(['corrida','caminhada'].includes(e.id)?num(Number(e.min)/Number(e.km))+' min/km':num(Number(e.km)*60/Number(e.min))+' km/h'):'';save();}}
});
document.addEventListener('change',({target:t})=>{
 if(t.id==='driveAuto'){setDrivePreference('auto',t.checked?'1':'0');return}
 if(t.id==='routineGym'&&Object.hasOwn(gymLabels,t.value)){
  routineGym=t.value;
  try{localStorage.setItem(gymStorageKey,routineGym)}catch{}
  listPicks($('#search').value);
  return;
 }
 if(t.hasAttribute('data-cardio-location')){
  const d=day(),entry=d?.entries[Number(t.dataset.e)];
  if(d?.finished||!entry||!t.checked||!['Esteira','Rua',''].includes(t.value))return;
  entry.mode=t.value;
  t.closest('fieldset').querySelector('[data-previous-location]')?.remove();
  save();
  return;
 }
 if(t.id==='date'&&t.value)setDay(t.value);
 if(t.id==='historyfilter'){filter=t.value;historyLimit=40;paint(true)}
 if(t.id==='historyrange'){historyRange=t.value;historyLimit=40;paint(true)}
 if(t.id==='historystatus'){historyStatus=t.value;historyLimit=40;paint(true)}
 if(t.id==='historyexercise'){historyExercise=t.value;historyLimit=40;paint(true)}
 if(t.id==='trendselect'){selectedExercise=t.value;paint(true)}
 if(t.id==='trendrange'){trendRange=t.value;paint(true)}
 if(t.id==='exportperiod'||t.id==='exportwarm'){exportPeriod=$('#exportperiod').value;exportWarm=$('#exportwarm').checked;$('#exportsummary').value=summaryText()}
});

document.addEventListener('submit',async event=>{
 if(event.target.id!=='driveSetupForm')return;
 event.preventDefault();
 const form=event.target,status=$('#driveSetupStatus'),button=form.querySelector('button[type="submit"]');
 button.disabled=true;
 status.textContent='Testando acesso à pasta…';
 try{
  const response=await fetch(drivePath+'/setup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:$('#driveEndpoint').value.trim()})});
  if(!response.ok)throw Error(await driveError(response));
  setDrivePreference('auto','1');
  await driveModal();
 }catch(error){status.textContent=error.message||'Não consegui acessar a pasta. Confira se a URL termina em /exec.'}
 finally{button.disabled=false}
});
document.addEventListener('submit',event=>{if(event.target.id!=='customform')return;event.preventDefault();
const {name,gear,kind}=Object.fromEntries(new FormData(event.target));if(!name.trim()||!gear.trim())return;
const id='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);const back=modal.back;
db.custom.push({id,name:name.trim(),gear:gear.trim(),kind,g:back.type==='template'?plan:'X'});
if(back.type==='template'){db.templates[plan].push(id);doSave();picker('template')}
else {if(back.type==='replace'){const old=day().entries[back.ei],n=newEntry(id);n.extra=!!old.extra;if(old.sets?.some(x=>x.done)||realCardio(old)){day().entries.splice(back.ei+1,0,n);focusIndex=back.ei+1}else{day().entries[back.ei]=n;focusIndex=back.ei}}else add(id,back.type==='extras');hide();doSave()}
toast('Exercício criado');
});
$('#dialog').addEventListener('close',()=>{if(!$('#dialog').open){modal=null;if(opener?.isConnected)opener.focus({preventScroll:true});opener=null}});

function confirmRestore(o){
 if(!validBackup(o)){toast('Arquivo inválido. Nenhum treino foi alterado.');return}
 const bounds=x=>{const k=Object.keys(x.days).sort();return k.length?k.length+' sessões · '+dateOf(k[0])+' a '+dateOf(k.at(-1)):'0 sessões'};
 modal={type:'restore',data:o};show('Restaurar backup?','<p><strong>Arquivo:</strong> '+bounds(o)+'<br><strong>Atual:</strong> '+(recoveryLocked?'cópia em recuperação':bounds(db))+'</p><p class="sub">A restauração substitui as sessões atuais. Quando disponíveis, os dados anteriores são guardados aqui como cópia de segurança.</p>'+btn('Substituir e restaurar','restore','danger block'));
}
$('#import').addEventListener('change',async ({target:t})=>{const f=t.files[0];t.value='';if(!f)return;try{if(f.size>24e6)throw Error();confirmRestore(JSON.parse(await f.text()))}catch{toast('Arquivo inválido. Nenhum treino foi alterado.')}});

async function boot(){
 statusBar();
 try{db=await CargaStore.init(fresh,validBackup);lastBackup=db.lastBackup??'';saveState='saved';const k=keysOn(date)[0];if(k)sessionKey=k}
 catch(e){recoveryLocked=true;recoveryRaw=e.raw??null;saveState='error';saveError=e.message}
 statusBar();paint();
 const view=new URLSearchParams(window.location.search).get('view');
 if(view==='drive'){
  window.history.replaceState(null,'',window.location.pathname);
  driveModal();recordVisit();
 }else if(view==='visits'){
  window.history.replaceState(null,'',window.location.pathname);
  visitsModal();
 }else recordVisit();
 const last=getDrivePreference('last');
 if(getDrivePreference('auto')==='1'&&(!last||localDate(new Date(last))!==localDate()))syncDrive(true);else retryDrive();
 if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offlineReady=true;statusBar()}).catch(()=>{offlineReady=false;statusBar()});
 }
}
boot();
