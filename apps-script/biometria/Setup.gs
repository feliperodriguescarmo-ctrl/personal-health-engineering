/** Execute once in a new standalone Apps Script project; rerunning reuses folders. */
function inicializarProjeto() {
  const props=PropertiesService.getScriptProperties();
  const existing=props.getProperty('PROJECT_ROOT_ID');
  const root=existing?DriveApp.getFolderById(existing):DriveApp.createFolder('Projeto Saude Pessoal');
  const p={PROJECT_ROOT_ID:root.getId()};
  [['APPLE_FOLDER_ID','01 - Exportacoes Apple Health'],['HISTORY_FOLDER_ID','02 - Historico'],['CADERNO_FOLDER_ID','03 - Caderno de Carga'],['MANUAL_FOLDER_ID','04 - Envios Manuais'],['P09_FOLDER_ID','08 - Treinos de Corrida Aprovados']].forEach(([k,n])=>p[k]=pasta(root,n).getId());
  const mem=pasta(root,'05 - Memoria P01');
  const templates={
    P01_STATE_ID:['estado_atual.json',{schema_version:1,status:'sem_dados'}],
    P01_PROFILE_ID:['perfil_treinamento.json',{schema_version:1,objetivos:[],restricoes:[]}],
    P01_WEEK_ID:['planejamento_semanal.json',{schema_version:1,dias:[]}],
    P01_TRAINING_ID:['treino_planejado.json',{schema_version:1,status:'pendente',session:{},cardio:{}}],
    P01_METHOD_ID:['metodologia_saude.json',{schema_version:1,versao:'3.0.2',fonte:'Code.gs',observacao:'Indicadores experimentais, não diagnósticos.'}],
    P01_CONTROL_ID:['controle_processamento.json',{schema_version:1,processados:[]}]
  };
  Object.entries(templates).forEach(([k,[name,data]])=>{
    const it=mem.getFilesByName(name);
    let f=it.hasNext()?it.next():mem.createFile(name,JSON.stringify(data,null,2),MimeType.PLAIN_TEXT);
    if(it.hasNext())throw Error('Arquivo ambíguo: '+name);
    p[k]=f.getId();
  });
  const bank=pasta(root,'06 - Banco de Dados Consolidado');
  pasta(bank,'Bronze');pasta(bank,'Silver');
  p.P03_FOLDER_ID=pasta(pasta(bank,'Gold'),'P03 - Indicadores').getId();
  p.P02_SYSTEM_FOLDER_ID=pasta(bank,'Sistema').getId();
  props.setProperties(p,false);
  console.log(JSON.stringify(p,null,2));
}
function obterConfiguracaoAPIs(){
  const p=PropertiesService.getScriptProperties().getProperties();
  const required=['APPLE_FOLDER_ID','CADERNO_FOLDER_ID','MANUAL_FOLDER_ID','P09_FOLDER_ID','P01_STATE_ID','P01_TRAINING_ID','P01_CONTROL_ID'];
  const conf=Object.fromEntries(required.map(k=>[k,p[k]]));
  function id(folder,name){const it=folder.getFilesByName(name);if(!it.hasNext())throw Error('Execute o motor primeiro: '+name);const f=it.next();if(it.hasNext())throw Error('Arquivo ambíguo: '+name);return f.getId();}
  const sys=DriveApp.getFolderById(p.P02_SYSTEM_FOLDER_ID);
  const gold=DriveApp.getFolderById(p.P03_FOLDER_ID);
  const out=pasta(sys,'P04-Consumo');
  conf.P02_CURRENT_ID=id(sys,'CURRENT.json');
  conf.P03_CURRENT_ID=id(gold,'CURRENT-P03.json');
  conf.P04_WEEKLY_ID=id(out,'resumo_semanal.json');
  conf.P04_MONTHLY_ID=id(out,'resumo_mensal.json');
  conf.P04_STATUS_ID=id(out,'status_processamento.json');
  console.log(JSON.stringify(conf,null,2));
  return conf;
}
