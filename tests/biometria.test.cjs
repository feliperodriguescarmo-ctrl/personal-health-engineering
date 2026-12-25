const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
test('P03: vinte verificações determinísticas originais',()=>{
 const ctx={PropertiesService:{getScriptProperties:()=>({getProperty:()=>null})},console};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('apps-script/biometria/Code.gs','utf8'),ctx);
 assert.equal(vm.runInContext('testarP03()',ctx).length,20);
});
