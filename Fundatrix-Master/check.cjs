const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const ui={},context={document:{querySelector:k=>ui[k]??={value:'',scrollLeft:0,scrollIntoView(){}}},localStorage:{},console,plansData:require('./public/data/plans.json')}
vm.runInNewContext(fs.readFileSync('public/js/app.js','utf8').split('async function init()')[0]+`
plans=plansData;globalThis.summary=accounts(plans);compare()
`,context)
const a=context.summary
assert.equal(new Set(a.map(x=>x.id)).size,a.length)
assert(a.every(x=>x.vals.length===14&&x.vals[10]&&!x.offer&&!x.vals.join('').includes('NaN')))
const click=id=>ui['#list'].onclick({target:{dataset:{id}}})
click('0-0');click('1-0');ui['#go'].onclick()
assert.match(ui['#detail'].innerHTML,/Drawdown/)
ui['#diff'].onclick()
for(const m of ['CFD','Crypto','Futures']){
 vm.runInNewContext('market="'+m+'";compare()',context)
 assert.equal((ui['#list'].innerHTML.match(/data-id=/g)||[]).length,a.filter(x=>x.p[2]===m).length)
 console.log(m,ui['#total'].textContent)
}
ui['#q'].value='notafirm';ui['#q'].oninput();assert.match(ui['#list'].innerHTML,/No matches/)
vm.runInNewContext("plans[1][11].offers[6]={regular:20,newUser:60,until:'2099-01-01',url:'https://example.org',code:'TEST'};globalThis.test=accounts(plans).find(a=>a.id==='1-0')",context)
assert.match(context.test.vals[5],/24.00/)
console.log(a.length,'accounts checked')
