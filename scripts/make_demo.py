#!/usr/bin/env python3
"""Build fictional Apple Health JSON input; no personal data."""
import datetime as dt, json, zipfile, pathlib, math
root=pathlib.Path(__file__).resolve().parents[1]
out=root/'examples'/'AppleHealth_2025-02-04_08-00-00.zip'
start=dt.date(2025,1,1)
days=[start+dt.timedelta(days=i) for i in range(35)]
def sample(d,h,qty):
    return {'date':f'{d} {h:02}:00:00 -0300','qty':round(qty,2),'source':'Demo Apple Watch'}
def metric(name,units,data): return {'name':name,'units':units,'data':data}
def daily(name,units,base): return metric(name,units,[sample(d,7,base+math.sin(i/4)) for i,d in enumerate(days)])
docs={
'dados_gerais.json':{'data':{'metrics':[daily('resting_heart_rate','count/min',60),daily('step_count','count',7500),daily('apple_exercise_time','min',32),daily('vo2_max','mL/min·kg',36)]}},
'fc_cardiaca.json':{'data':{'metrics':[metric('heart_rate','count/min',[sample(d,h,60+6*math.sin(h)+i%4) for i,d in enumerate(days) for h in range(24)])]}},
'vcf.json':{'data':{'metrics':[daily('heart_rate_variability','ms',45)]}},
'spo2.json':{'data':{'metrics':[daily('oxygen_saturation','%',97)]}},
'respiracao.json':{'data':{'metrics':[daily('respiratory_rate','count/min',15)]}},
'sono.json':{'data':{'metrics':[metric('sleep_analysis','hr',[{'date':f'{d} 07:00:00 -0300','sleepStart':f'{d-dt.timedelta(days=1)} 23:00:00 -0300','sleepEnd':f'{d} 07:00:00 -0300','totalSleep':8,'source':'Demo Apple Watch'} for d in days])]}},
'treinos.json':{'data':{'workouts':[{'id':f'demo-run-{i}','name':'Outdoor Running','start':f'{d} 17:00:00 -0300','end':f'{d} 17:35:00 -0300','duration':2100,'distance':{'qty':5,'units':'km'},'avgHeartRate':{'qty':155,'units':'count/min'}} for i,d in enumerate(days) if i%3==0]}},
'manifesto_exportacao.json':{'schema_version':1,'tipo_exportacao':'convencional','data_exportacao':'2025-02-04','data_hora_exportacao':'2025-02-04T08:00:00-03:00','origem':'fixture sintetica'}
}
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    for name,doc in docs.items():z.writestr(name,json.dumps(doc,ensure_ascii=False))
print(out)
