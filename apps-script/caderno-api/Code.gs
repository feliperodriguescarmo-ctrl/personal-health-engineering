const FOLDER_ID = PropertiesService.getScriptProperties().getProperty("CADERNO_FOLDER_ID");
const MANUAL_FOLDER_ID = PropertiesService.getScriptProperties().getProperty("MANUAL_FOLDER_ID");
const SIGNING_KEY = PropertiesService.getScriptProperties().getProperty("DRIVE_SYNC_SECRET");
const P10_FILES = Object.freeze({
  state: PropertiesService.getScriptProperties().getProperty("P01_STATE_ID"),
  planned: PropertiesService.getScriptProperties().getProperty("P01_TRAINING_ID"),
  processing: PropertiesService.getScriptProperties().getProperty("P01_CONTROL_ID"),
  goldIndex: PropertiesService.getScriptProperties().getProperty("P03_CURRENT_ID")
});

function doGet() { return reply({ok:false,error:'Use POST autenticado'}); }

function buildDashboard_() {
  const state = readJson_(P10_FILES.state);
  const planned = readJson_(P10_FILES.planned);
  const processing = readJson_(P10_FILES.processing);
  const gold = readJson_(P10_FILES.goldIndex);
  const metrics = state.metrics || {};
  return {
    ok: true,
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    timezone: state.timezone || 'America/Sao_Paulo',
    current: {
      referenceDate: state.reference_date || null,
      status: state.status || 'unknown',
      lastHeartRateSample: state.last_hr_sample || null,
      metrics: metrics,
      watchSessions: state.watch_sessions_today || [],
      recommendations: state.recommendations || null,
      limitations: state.limitations || []
    },
    training: {
      revision: planned.revision || null,
      date: planned.date || planned.reference_date || null,
      status: planned.approval_status || planned.status || 'unknown',
      executionStatus: planned.execution_status || null,
      split: planned.split || planned.plan || null,
      title: planned.title || null,
      exercises: planned.exercises || [],
      cardio: planned.cardio || null,
      pending: planned.pending || [],
      updatedAt: planned.updated_at || null
    },
    trends: {
      version: gold.versao || null,
      protocol: gold.protocolo || null,
      days: gold.dias || [],
      months: gold.meses || {},
      checkedSessions: gold.EC_conferidas_com_ZIP || 0,
      generatedAt: gold.data || null
    },
    system: {
      p01Revision: state.revision || null,
      processingRevision: processing.revision || null,
      processingStatus: processing.status || null,
      processingUpdatedAt: processing.updated_at || null,
      sourceFiles: state.sources || {},
      goldResultId: gold.resultado && gold.resultado.id || null,
      goldSha256: gold.resultado && gold.resultado.sha || null,
      tests: gold.testes || []
    }
  };
}

function readJson_(id) {
  const text = DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8');
  return JSON.parse(text.replace(/^\uFEFF/, ''));
}

function testDashboard() {
  const d = buildDashboard_();
  if (!d.ok || !d.current || !d.training || !d.trends || !d.system) throw new Error('P10 dashboard incompleto');
  if (!d.system.tests.length) throw new Error('Testes P03 ausentes');
  console.log(JSON.stringify({ok:true, referenceDate:d.current.referenceDate, p03Tests:d.system.tests.length, goldVersion:d.trends.version}));
}

function doPost(event) {
  try {
    const request = JSON.parse(event.postData.contents);
    if (typeof request.payload !== 'string' || typeof request.signature !== 'string' ||
        request.payload.length > 1000000 || !validSignature(request)) return reply({ok:false});
    const data = JSON.parse(request.payload);
    if (!Number.isSafeInteger(data.sentAt) || Math.abs(Date.now() - data.sentAt) > 300000) return reply({ok:false});
    const folder = DriveApp.getFolderById(FOLDER_ID);
    if (data.action === 'ping') return reply({ok:true});
    if (data.action === 'dashboard') return reply({ok:true, dashboard:buildDashboardDetailed_()});
    if (!['sync','manual','remove'].includes(data.action) || !Array.isArray(data.days) || data.days.length > 40) return reply({ok:false});
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const targets = data.action === 'sync' ? [folder] : [DriveApp.getFolderById(MANUAL_FOLDER_ID)];
      if (data.action === 'remove') targets.push(folder);
      for (const target of targets) for (const day of data.days) if (!saveDay(target, day, data.sentAt, data.action === 'remove')) return reply({ok:false});
      return reply({ok:true, days:data.days.length});
    } finally { lock.releaseLock(); }
  } catch (error) { return reply({ok:false}); }
}

function validSignature(request) {
  if (!SIGNING_KEY || SIGNING_KEY.length < 32) return false;
  const signed = Utilities.computeHmacSha256Signature(request.payload, SIGNING_KEY);
  const expected = signed.map(byte => ('0' + (byte & 255).toString(16)).slice(-2)).join('');
  if (request.signature.length !== expected.length) return false;
  let diff = 0;
  for (let i=0; i<expected.length; i++) diff |= request.signature.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

function saveDay(folder, day, sentAt, remove) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date) || !Array.isArray(day.sessions)) return false;
  const name = 'treinos-' + day.date + '.json';
  const files = folder.getFilesByName(name);
  const file = files.hasNext() ? files.next() : null;
  const previous = file ? JSON.parse(file.getBlob().getDataAsString('UTF-8')) : {};
  if (remove && !file) return true;
  if (file && (previous.date !== day.date || !Array.isArray(previous.sessions))) return false;
  const sessions = new Map();
  for (const session of previous.sessions || []) sessions.set(session.id, session);
  for (const session of day.sessions) {
    if (typeof session.id !== 'string' || session.id.slice(0,10) !== day.date) return false;
    if ((sessions.get(session.id)?.syncedAt || 0) <= sentAt) {
      if (remove) sessions.delete(session.id);
      else sessions.set(session.id, {...session, syncedAt:sentAt});
    }
  }
  if (remove && sessions.size === previous.sessions.length) return true;
  if (remove && !sessions.size) { file.setTrashed(true); return true; }
  const text = JSON.stringify({version:1, date:day.date, updatedAt:new Date().toISOString(), sessions:[...sessions.values()]}, null, 2);
  if (file) file.setContent(text); else folder.createFile(Utilities.newBlob(text, 'application/json', name));
  return true;
}

function reply(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}

// P10: views detalhadas somente no endpoint POST autenticado.
function buildDashboardDetailed_() {
  const dashboard = buildDashboard_();
  let weekly = {}, monthly = {}, status = {};
  try { weekly = readJson_(PropertiesService.getScriptProperties().getProperty("P04_WEEKLY_ID")); } catch (e) {}
  try { monthly = readJson_(PropertiesService.getScriptProperties().getProperty("P04_MONTHLY_ID")); } catch (e) {}
  try { status = readJson_(PropertiesService.getScriptProperties().getProperty("P04_STATUS_ID")); } catch (e) {}
  const detailed = new Map();
  try {
    const blob = DriveApp.getFileById(dashboard.system.goldResultId).getBlob();
    const gold = JSON.parse(Utilities.ungzip(blob).getDataAsString('UTF-8').replace(/^\uFEFF/, ''));
    const days = gold.dias || {};
    for (const day of Object.keys(days).sort().slice(-3650)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
      const d=days[day]||{}, last=d.last_metrics||{}, metrics={}, scores={};
      for (const kv of [['FCR','FCR'],['VFC_SDNN','VFC_SDNN'],['FR','FR'],['SpO2','SpO2'],['sleep_h','sono_h'],['VO2','VO2'],['steps','passos'],['exercise_min','exercicio_min']]) {
        const v=last[kv[0]]??d[kv[1]]; metrics[kv[0]]=typeof v==='number'&&isFinite(v)?v:null;
      }
      for (const k of ['SRF','IEF_H','IEF_A','IAA']) {const v=d.indicators?.[k]??d[k];if(v&&typeof v==='object')scores[k]={value:typeof v.value==='number'?v.value:null,status:v.status||null};else if(typeof v==='number')scores[k]={value:v,status:null};}
      detailed.set(day,{day:day,last_metrics:metrics,indicators:scores});
    }
  } catch (e) {}
  for (const d of Array.isArray(weekly.days) ? weekly.days : []) {
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d.day)) continue;
    const workouts = (Array.isArray(d.workouts) ? d.workouts : []).map(x => ({modalidade:x.modalidade,inicio:x.inicio,entradas:{distancia_m:x.entradas?.distancia_m,duracao_s:x.entradas?.duracao_s,fc_media:x.entradas?.fc_media},valores:x.valores||{},motivos:x.motivos||{}}));
    detailed.set(d.day,{day:d.day,last_metrics:d.last_metrics||{},sleep:d.sleep||{},indicators:d.indicators||{},workouts:workouts,hours_with_hr:d.hours_with_hr});
  }
  const daily = Array.from(detailed.values()).sort((a,b)=>a.day.localeCompare(b.day));
  dashboard.trends.daily = daily;
  dashboard.trends.months = Object.assign({},dashboard.trends.months||{},monthly.months||{});
  dashboard.source = {label:weekly.trace?'P04 · Gold / consumo':'P03 · Gold',version:weekly.trace?.p04_version||null,generatedAt:weekly.trace?.generated_at||dashboard.trends.generatedAt||null,mode:weekly.trace?.mode||null,p03MatchesCurrent:weekly.trace?.p03_matches_current??null,gaps:status.quality?.gaps||[]};
  if (daily.length && (!dashboard.current.referenceDate || daily[daily.length-1].day>=dashboard.current.referenceDate)) dashboard.current.referenceDate=daily[daily.length-1].day;
  return dashboard;
}
