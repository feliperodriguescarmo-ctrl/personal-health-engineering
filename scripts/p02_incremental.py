#!/usr/bin/env python3
"""Compose one Apple Health ZIP into immutable P02 daily artifacts."""
import argparse, gzip, hashlib, json, re, zipfile
from collections import Counter
from pathlib import Path

NUM = "$p02num"
ACTIVITY = {"active_energy", "apple_exercise_time", "apple_stand_hour",
            "apple_stand_time", "basal_energy_burned", "walking_running_distance"}

def number(value):
    return {NUM: value}

def load_preserved(raw):
    return json.loads(raw, parse_float=number, parse_int=number)

def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))

def digest(raw):
    return hashlib.sha256(raw).hexdigest()

def first_date(value):
    if isinstance(value, dict):
        for key in ("date", "start", "sleepStart", "end"):
            text = value.get(key)
            if isinstance(text, str) and re.match(r"^\d{4}-\d{2}-\d{2}", text):
                return text[:10]
        for child in value.values():
            found = first_date(child)
            if found: return found
    elif isinstance(value, list):
        for child in value:
            found = first_date(child)
            if found: return found
    return None

def record(table, metric, units, context, value, source_id, filename, path):
    return {"table":table, "metric":metric, "units":units or "", "context":context,
            "value":value, "origins":[[source_id, filename, path]]}

def parse_zip(path, source_id):
    out=[]
    with zipfile.ZipFile(path) as archive:
        for filename in ("dados_gerais.json","fc_cardiaca.json","sono.json","vcf.json","spo2.json","respiracao.json"):
            if filename=="vcf.json" and filename not in archive.namelist(): filename="vfc.json"
            doc=load_preserved(archive.read(filename).decode("utf-8"))
            for mi, metric in enumerate(doc.get("data",{}).get("metrics",[])):
                name=metric.get("name","")
                table="sono" if name=="sleep_analysis" else ("atividade" if name in ACTIVITY else "biometria")
                for di, value in enumerate(metric.get("data",[])):
                    out.append(record(table,name,metric.get("units",""),{},value,source_id,filename,
                                      ["data","metrics",mi,"data",di]))
        filename="treinos.json"
        doc=load_preserved(archive.read(filename).decode("utf-8"))
        for wi, workout in enumerate(doc.get("data",{}).get("workouts",[])):
            workout_id=workout.get("id","")
            out.append(record("treinos",workout.get("name",""),"",{},workout,source_id,filename,
                              ["data","workouts",wi]))
            for key in ("activities","activeEnergy","basalEnergy","events","heartRateData","segments","splits"):
                for ai, value in enumerate(workout.get(key,[]) or []):
                    out.append(record("amostras_treino",key,"",{"treino":workout_id},value,
                                      source_id,filename,["data","workouts",wi,key,ai]))
    by_day={}
    for item in out:
        day=first_date(item["value"])
        if day: by_day.setdefault(day,[]).append(item)
    return by_day

def logical_key(item):
    value=item["value"]
    identity=None
    if isinstance(value,dict):
        for key in ("id","date","start","sleepStart"):
            if key in value:
                identity=[key,value[key],value.get("source"),value.get("index")]
                break
    if identity is None: identity=["value",canonical(value)]
    return canonical([item["table"],item["metric"],item["units"],item["context"],identity])

def merge(existing, incoming):
    merged={logical_key(item):item for item in existing}
    for item in incoming:
        key=logical_key(item)
        previous=merged.get(key)
        if previous:
            origins=[]
            seen=set()
            for origin in previous.get("origins",[])+item.get("origins",[]):
                marker=canonical(origin)
                if marker not in seen:
                    seen.add(marker); origins.append(origin)
            item["origins"]=origins
        merged[key]=item
    return sorted(merged.values(), key=lambda x:(x["table"],x["metric"],logical_key(x)))

def write_gzip(path, value):
    raw=canonical(value).encode("utf-8")
    with gzip.GzipFile(filename="",mode="wb",fileobj=open(path,"wb"),mtime=0) as stream:
        stream.write(raw)
    return digest(Path(path).read_bytes())

def gold(day, records):
    observations=sum(len(item.get("origins",[])) for item in records)
    tables=Counter(item["table"] for item in records)
    return {"day":day,"observacoes":observations,"registros_distintos":len(records),
            "repeticoes_exatas":observations-len(records),"por_tabela":dict(tables),
            "treinos_apple_com_id":sum(1 for x in records if x["table"]=="treinos" and isinstance(x["value"],dict) and x["value"].get("id")),
            "sessoes_caderno_com_id":sum(1 for x in records if x["table"]=="sessoes_caderno" and isinstance(x["value"],dict) and x["value"].get("id"))}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--zip",required=True); parser.add_argument("--source-id",required=True)
    parser.add_argument("--existing-dir",type=Path,help="Past Silver files named silver-YYYY-MM-DD.json.gz"); parser.add_argument("--out",required=True)
    args=parser.parse_args(); out=Path(args.out); out.mkdir(parents=True,exist_ok=True)
    incoming=parse_zip(args.zip,args.source_id)
    manifest={"source_id":args.source_id,"source_sha256":digest(Path(args.zip).read_bytes()),"days":{}}
    for day, fragment in sorted(incoming.items()):
        fragment_path=out/f"fragment-{day}.json.gz"; fragment_sha=write_gzip(fragment_path,fragment)
        existing=[]
        if args.existing_dir and (candidate:=args.existing_dir/f"silver-{day}.json.gz").exists():
            existing=json.loads(gzip.open(candidate,"rt",encoding="utf-8").read())
        records=merge(existing,fragment)
        silver_path=out/f"silver-{day}.json.gz"; silver_sha=write_gzip(silver_path,records)
        gold_value=gold(day,records); gold_path=out/f"gold-{day}.json.gz"; gold_sha=write_gzip(gold_path,gold_value)
        manifest["days"][day]={"fragment":{"file":fragment_path.name,"sha":fragment_sha},
                               "silver":{"file":silver_path.name,"sha":silver_sha,"records":len(records)},
                               "gold":{"file":gold_path.name,"sha":gold_sha,"value":gold_value}}
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")

if __name__=="__main__": main()
