const FOLDER_ID = '__FOLDER__';
const SIGNING_KEY = '__SECRET__';
const P01_TRAINING_ID = PropertiesService.getScriptProperties().getProperty("P01_TRAINING_ID");
const P02_CURRENT_ID = PropertiesService.getScriptProperties().getProperty("P02_CURRENT_ID");
const P04_WEEKLY_ID = PropertiesService.getScriptProperties().getProperty("P04_WEEKLY_ID");
const P04_MONTHLY_ID = PropertiesService.getScriptProperties().getProperty("P04_MONTHLY_ID");
const P04_STATUS_ID = PropertiesService.getScriptProperties().getProperty("P04_STATUS_ID");
const P03_CURRENT_ID = PropertiesService.getScriptProperties().getProperty("P03_CURRENT_ID");

function doPost(event) {
  try {
    const request = JSON.parse(event.postData.contents);
    if (typeof request.payload !== 'string' || typeof request.signature !== 'string' ||
        request.payload.length > 1000000 || !validSignature(request)) {
      return reply({ok:false});
    }
    const data = JSON.parse(request.payload);
    if (!Number.isSafeInteger(data.sentAt) || Math.abs(Date.now() - data.sentAt) > 300000) {
      return reply({ok:false});
    }
    const folder = DriveApp.getFolderById(FOLDER_ID);
    if (data.action === 'ping') return reply({ok:true});
    if (data.action === 'dashboard') return reply({ok:true, dashboard:buildDashboard()});
    if (!['sync','manual','remove'].includes(data.action) || !Array.isArray(data.days) || data.days.length > 40) {
      return reply({ok:false});
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const targets = data.action === 'sync' ? [folder] : [DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty("MANUAL_FOLDER_ID"))];
      if (data.action === 'remove') targets.push(folder);
      for (const target of targets) {
        for (const day of data.days) {
          if (!saveDay(target, day, data.sentAt, data.action === 'remove')) return reply({ok:false});
        }
      }
      return reply({ok:true, days:data.days.length});
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return reply({ok:false});
  }
}

function buildDashboard() {
  const training = readJsonFile(P01_TRAINING_ID);
  const p02 = readJsonFile(P02_CURRENT_ID);
  const p03 = readJsonFile(P03_CURRENT_ID);
  const indicators = readGzipJsonFile(p03.resultado.id);
  const days = Object.keys(indicators.dias || {}).sort();
  const referenceDate = days.length ? days[days.length - 1] : null;
  const day = referenceDate ? indicators.dias[referenceDate] || {} : {};
  const sleepMinutes = finite(day.sono_h) ? day.sono_h * 60 : null;
  // Read the bounded P04 consumption views, not raw biometric archives.
  // Keep the previously deployed P03 contract if P04 is unavailable.
  let weekly = {}, monthly = {}, status = {};
  try { weekly = readJsonFile(P04_WEEKLY_ID); } catch (e) {}
  try { monthly = readJsonFile(P04_MONTHLY_ID); } catch (e) {}
  try { status = readJsonFile(P04_STATUS_ID); } catch (e) {}
  const detailed = new Map();
  for (const key of days.slice(-3650)) {
    const item = indicators.dias[key] || {};
    const last = item.last_metrics || {};
    const last_metrics = {};
    for (const pair of [['FCR','FCR'],['VFC_SDNN','VFC_SDNN'],['FR','FR'],['SpO2','SpO2'],['sleep_h','sono_h'],['VO2','VO2'],['steps','passos'],['exercise_min','exercicio_min']]) {
      const v = last[pair[0]] ?? item[pair[1]];
      last_metrics[pair[0]] = finite(v) ? v : null;
    }
    const scores = {};
    for (const k of ['SRF','IEF_H','IEF_A','IAA']) {
      const v = item.indicators?.[k] ?? item[k];
      if (v && typeof v === 'object') scores[k] = {value:finite(v.value)?v.value:null,status:v.status||null};
      else if (finite(v)) scores[k] = {value:v,status:null};
    }
    detailed.set(key,{day:key,last_metrics,indicators:scores});
  }
  for (const d of Array.isArray(weekly.days)?weekly.days:[]) {
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d.day)) continue;
    const w = (Array.isArray(d.workouts)?d.workouts:[]).map(x=>({
      modalidade:x.modalidade,inicio:x.inicio,
      entradas:{distancia_m:x.entradas?.distancia_m,duracao_s:x.entradas?.duracao_s,fc_media:x.entradas?.fc_media},
      valores:x.valores||{},motivos:x.motivos||{}
    }));
    detailed.set(d.day,{day:d.day,last_metrics:d.last_metrics||{},sleep:d.sleep||{},indicators:d.indicators||{},workouts:w,hours_with_hr:d.hours_with_hr});
  }
  const daily = Array.from(detailed.values()).sort((a,b)=>a.day.localeCompare(b.day));
  const latest = daily[daily.length-1];
  const actualRef = latest?.day || referenceDate;
  const source = {label:weekly.trace?'P04 · Gold / consumo':'P03 · Gold',
    version:weekly.trace?.p04_version||null,generatedAt:weekly.trace?.generated_at||p03.data||null,
    mode:weekly.trace?.mode||null,p03MatchesCurrent:weekly.trace?.p03_matches_current??null,
    gaps:status.quality?.gaps||[]};
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    source: source,
    current: {
      referenceDate: actualRef,
      status: 'partial',
      metrics: {
        resting_hr: metric(latest?.last_metrics?.FCR ?? day.FCR),
        hrv: metric(latest?.last_metrics?.VFC_SDNN ?? day.VFC_SDNN),
        spo2: metric(latest?.last_metrics?.SpO2 ?? day.SpO2),
        sleep: metric(finite(latest?.last_metrics?.sleep_h)?latest.last_metrics.sleep_h*60:sleepMinutes)
      }
    },
    training: {
      date: training.date || null,
      revision: training.revision || null,
      status: training.status || null,
      approval_status: training.approval_status || training.status || null,
      session: training.session || {},
      cardio: training.cardio || {}
    },
    trends: {
      version: indicators.versao || p03.versao || null,
      days: days,
      daily: daily,
      months: Object.assign({}, indicators.meses || p03.meses || {}, monthly.months || {})
    },
    system: {
      tests: indicators.testes || p03.testes || [],
      p01Revision: training.revision || null,
      processingRevision: p02.sha || p02.revision || p02.id || null
    }
  };
}

function metric(value) {
  return {value: finite(value) ? value : null};
}

function finite(value) {
  return typeof value === 'number' && isFinite(value);
}

function readJsonFile(id) {
  return JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8'));
}

function readGzipJsonFile(id) {
  return JSON.parse(Utilities.ungzip(DriveApp.getFileById(id).getBlob()).getDataAsString('UTF-8'));
}

function validSignature(request) {
  if (SIGNING_KEY === "__SECRET__" || !SIGNING_KEY || SIGNING_KEY.length < 32) return false;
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
  if (remove && !sessions.size) {
    file.setTrashed(true);
    return true;
  }
  const text = JSON.stringify({version:1, date:day.date, updatedAt:new Date().toISOString(), sessions:[...sessions.values()]}, null, 2);
  if (file) file.setContent(text);
  else folder.createFile(Utilities.newBlob(text, 'application/json', name));
  return true;
}

function reply(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
