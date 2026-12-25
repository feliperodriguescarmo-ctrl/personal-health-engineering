const {test}=require('node:test');
const assert=require('node:assert/strict');
const health=require('../dist/health.js');
const data={current:{referenceDate:'2026-12-17',metrics:{sleep:{value:480},hrv:{value:25}}},trends:{daily:[{day:'2026-12-15',last_metrics:{sleep_h:8},indicators:{SRF:{value:75}}},{day:'2026-12-16',last_metrics:{sleep_h:null}}],months:{'2026-12':{SSB:{value:75,status:'provisorio_parcial'},VO2_mediana:37.4,indicadores_medios:{IEF_A:15}}}}};
test('normalizes latest reference without converting missing data to zero',()=>{const n=health.normalized(data);assert.equal(n.daily.length,3);assert.equal(health.metrics(n.daily[2],'sleep_h'),8);assert.equal(health.metrics(n.daily[1],'sleep_h'),null);assert.equal(health.metrics(n.daily[0],'SRF'),75)});
test('monthly exact source fields and coverage',()=>{const n=health.normalized(data);assert.equal(health.monthValue(n.months[0][1],'VO2'),37.4);assert.equal(health.monthValue(n.months[0][1],'IEF_A'),15);assert.equal(health.monthValue(n.months[0][1],'IAA'),null);assert.equal(health.monthValue(n.months[0][1],'SSB'),75)});
test('filters by calendar days and preserves gaps',()=>{const rows=health.normalized(data).daily;assert.equal(health.rangeDays(rows,'2').length,2);assert.deepEqual(health.points(rows,'sleep_h',false).map(p=>p.value),[8,null,8])});
test('only running workouts are selected',()=>{assert.equal(health.workouts([{day:'2026-12-17',workouts:[{modalidade:'Outdoor Correr'},{modalidade:'Musculação'}]}]).length,1)});
