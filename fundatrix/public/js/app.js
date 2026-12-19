function planner(){
 const labels=['Starting size ($)','Current equity ($)','Risk per entry (%)','Daily equity floor ($) · blank if unavailable','Current overall floor ($)','Personal daily loss cap ($)','Today’s loss used ($, positive)','Other open risk + costs ($)','Stop distance (ticks / pips)','USD per tick / pip per unit','Unit step (lots or contracts)']
 $('#numbers').innerHTML=labels.map((l,i)=>'<label>'+l+'<input type="number" step="any" min="'+([0,8,9,10].includes(i)?'0.000001':'0')+'" '+(i===3?'':'required')+' value="'+([50000,50000,'','','','','',0,'','',''][i])+'"></label>').join('')
 const inputs=[...document.querySelectorAll('#numbers input')]
 function update(){
 let p=plans[$('#plan').value]
 $('#terms').innerHTML='Daily limit · '+daily(p)+' / Initial maximum · '+p[5]+'% / '+p[6]+' · '+link(p)
 inputs[3].required=!!p[4];inputs[0].value=inputs[1].value=size(p)*1000
 inputs[3].value=inputs[4].value=''
 inputs[0].readOnly=p[2]==='Futures'
 if(inputs[0].readOnly)inputs[0].value=size(p)*1000
 }
 update();$('#plan').onchange=update
 $('#risk').oninput=()=>$('#result').textContent='Recalculate after changes.'
 $('#risk').onsubmit=e=>{
 e.preventDefault()
 let [size,eq,r,day,floor,cap,used,open,stop,tick,step]=inputs.map(x=>+x.value)
 let risk=size*r/100,room=Math.min(eq-floor,inputs[3].value?eq-day:Infinity,cap-used)-open
 let units=Math.floor(risk/(stop*tick*step))*step
 let warning=room<=0?'Stop for today and review limits.':risk>=room?'Planned risk reaches or exceeds your remaining buffer.':!units?'Below one size increment.':'Within entered loss buffers only.'
 $('#result').innerHTML='<output>'+money(risk)+'</output>Planned entry risk<p>Remaining buffer '+money(room)+'</p><b class="'+(risk>=room?'warn':'')+'">'+warning+'</b><p>'+(risk<room?'Calculated units '+Number(units.toFixed(8)):'')+'</p>'+(inputs[3].value?'':'Daily firm limit unchecked. ')+'Confirm contract limits and actual floors before entry.'
 }
}
function spreads(){
 $('#quotes').innerHTML=plans.map(p=>'<label>'+name(p)+'<input type="number" step="any" min="0"></label>').join('')
 $('#quotes').oninput=()=>{let q=[...document.querySelectorAll('#quotes input')].map((el,i)=>[el.value,i]).filter(([v])=>v!==''&&+v>=0).sort((a,b)=>a[0]-b[0]);$('#best').textContent=q.length<2?'Enter two quotes':q.map(([v,i])=>name(plans[i])+' · '+v).join(' / ')}
}
const $=s=>document.querySelector(s),money=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD'}),name=p=>p[0]+' · '+p[1],daily=p=>p[4]?p[4]+'%':p[1]==='Stellar Instant'?'None':'—',link=p=>'<a href="'+p[8]+'" target="_blank" rel="noopener">Rules ↗</a>',size=p=>p[11].sizes[0]
let plans,market='CFD',saved=new Set(),picked=new Map(),sort=-1,dir=1,only=false
try{saved=new Set(JSON.parse(localStorage.f6||'[]'))}catch{}
const heads=['Firm / plan','Established','Account','List fee','Discounted','New user','Steps','Target','Daily loss','Max loss','Drawdown','PT:DD','Profit split','Payout cycle']
function accounts(data){
 return data.flatMap((p,i)=>p[11].sizes.map((n,j)=>{
 const d=p[11],f=d.fees[j],target=p[3]==='None'?0:p[3].startsWith('$')?6:p[3].split('/').reduce((a,v)=>a+parseFloat(v),0)
 const steps=!target?'Instant':p[3].includes('/')?'2 steps':'1 step'
 const cycle=d.cycle||'—'
 const fee=f==null?'—':p[1]==='Stellar 2-Step'&&n===200?'$999.99 – $1,099.99':money(f)+(p[2]==='Futures'?'/mo':'')
 const offer=d.offers?.[n],active=offer&&/^[a-zA-Z0-9_-]+$/.test(offer.code)&&!/[<>\s"']/.test(offer.url)&&Date.parse(offer.until)>Date.now()&&Number.isFinite(f)&&/^https:\/\//.test(offer.url)
 const price=r=>active&&r>0&&r<=100?money(f*(1-r/100))+' · '+r+'% off':'—'
 const discount=price(offer?.regular),fresh=price(offer?.newUser)
 const vals=[name(p),d.year+' · ~'+(new Date().getFullYear()-d.year)+' yrs','$'+n+'K',fee,discount,fresh,steps,p[3],daily(p),p[5]+'%',p[6],target?'1:'+ (p[5]/target).toFixed(2):'—',p[10],cycle]
 return {p,i,n,f,offer:active?offer:null,id:i+'-'+j,vals,keys:[name(p),d.year,n,f,parseFloat(discount.replace(/[$,]/g,""))||null,parseFloat(fresh.replace(/[$,]/g,""))||null,steps,target,p[4],p[5],p[6],target?p[5]/target:null,parseFloat(p[10].match(/[0-9.]+/)?.[0])||null,cycle]}
 }))
}
function compare(){
 let all=accounts(plans).filter(a=>a.p[2]===market)
 const sizes=[...new Set(all.map(a=>a.n))].sort((a,b)=>a-b)
 $('#sz').innerHTML='<option value="">All account sizes</option>'+sizes.map(n=>'<option value="'+n+'">$'+n+'K</option>').join('')
 $('#sz').value=''
 const ranks=[...new Map(all.map(a=>[a.p[0],a.p[11].year])).entries()].sort((a,b)=>a[1]-b[1]).map(a=>a[0])
 $('#firms').innerHTML='<button data-company="">All firms</button>'+ranks.map((r,k)=>'<button data-company="'+r+'">★ '+(k+1)+' · '+r+' · '+all.filter(a=>a.p[0]===r).length+' accounts</button>').join('')
 $('#firms').onclick=e=>{if(e.target.dataset.company!=null)openFirm(e.target.dataset.company)}
 function openFirm(v){$('#reset').click();$('#q').value=v;draw()}
 function draw(){
 for(const a of accounts(plans))if(picked.has(a.id))picked.set(a.id,a)
 const rows=all.filter(a=>(!only||saved.has(a.id))&&a.vals[0].toLowerCase().includes($('#q').value.trim().toLowerCase())&&(!$('#sz').value||a.n===+$('#sz').value)&&(!$('#steps').value||a.vals[6]===$('#steps').value)&&a.p[6].toLowerCase().includes($('#dd').value.toLowerCase())&&(!$('#cap').value||a.f<=+$('#cap').value))
 if(sort<0)rows.sort((a,b)=>ranks.indexOf(a.p[0])-ranks.indexOf(b.p[0])||a.n-b.n)
 if(sort>=0)rows.sort((a,b)=>{let x=a.keys[sort],y=b.keys[sort];return x==null?+(y!=null):y==null?-1:dir*(typeof x==='number'?x-y:x.localeCompare(y,undefined,{numeric:true}))})
 $('#total').textContent=rows.length+' accounts · '+new Set(rows.map(a=>a.p[0])).size+' firms'
 $('#fav').textContent=only?'♥ Favourites':'♡ Favourites'
 $('#list').innerHTML=rows.length?'<section class="scroll"><table><thead><tr>'+heads.map((v,k)=>'<th><button data-sort="'+k+'">'+v+(k===sort?(dir===1?' ↑':' ↓'):' ↕')+'</button></th>').join('')+'<th>Source</th></tr></thead><tbody>'+rows.map(a=>'<tr><td><input type="checkbox" aria-label="Compare '+a.vals[0]+' '+a.vals[2]+'" data-id="'+a.id+'" '+(picked.has(a.id)?'checked':picked.size>=5?'disabled':'')+'><button class="heart" aria-label="Favourite '+a.vals[0]+'" data-save="'+a.id+'">'+(saved.has(a.id)?'♥':'♡')+'</button><button class="firm" data-company="'+a.p[0]+'">'+a.p[0]+' ›</button><span>'+a.p[1]+'</span>'+(ranks.indexOf(a.p[0])<3?'<small class="rank">★ #'+(ranks.indexOf(a.p[0])+1)+' by age</small>':'')+'</td>'+a.vals.slice(1).map((v,k)=>'<td data-field="'+heads[k+1]+'">'+v+'</td>').join('')+'<td data-field="Provider">'+(a.offer?'<a target="_blank" rel="noopener" data-code="'+a.offer.code+'" href="'+a.offer.url+'">Use '+a.offer.code+' ↗</a> · ':'')+'<a target="_blank" rel="noopener" href="'+a.p[11].url+'">Visit ↗</a> · '+link(a.p)+'</td></tr>').join('')+'</tbody></table></section><p>¹ Available cycle option. Check conditions with the firm. Scroll sideways for all columns.</p>':'<section>No matches. Reset filters or switch market.</section>'
 $('#csv').disabled=!rows.length
 $('#csv').onclick=()=>{const a=document.createElement('a');a.download='Fundatrix-'+market+'.csv';a.href='data:text/csv;charset=utf-8,'+encodeURIComponent([heads.concat('Source'),...rows.map(r=>r.vals.concat(r.p[8]))].map(r=>r.map(v=>JSON.stringify(String(v))).join(',')).join('\r\n'));a.click()}
 $('#picks').innerHTML=[...picked.values()].map(a=>'<button data-drop="'+a.id+'">'+a.p[0]+' '+a.vals[2]+' ×</button>').join('')||'Select accounts using the checkboxes'
 $('#go').textContent='Compare '+picked.size+' / 5 →';$('#go').disabled=picked.size<2
 $('#detail').innerHTML=''
 }
 $('#list').onclick=e=>{const {sort:k,save,id}=e.target.dataset
 if(e.target.dataset.company)return openFirm(e.target.dataset.company);if(e.target.dataset.code)navigator.clipboard?.writeText(e.target.dataset.code).catch(()=>{});if(k!=null){dir=sort===+k?-dir:1;sort=+k}
 else if(save){saved.has(save)?saved.delete(save):saved.add(save);try{localStorage.f6=JSON.stringify([...saved])}catch{}}
 else if(id){picked.has(id)?picked.delete(id):picked.set(id,all.find(a=>a.id===id))}
 else return
 const x=$('#list .scroll')?.scrollLeft||0;draw();if($('#list .scroll'))$('#list .scroll').scrollLeft=x}
 $('#picks').onclick=e=>{if(e.target.dataset.drop){picked.delete(e.target.dataset.drop);draw()}}
 $('#clear').onclick=()=>{picked.clear();draw()}
 $('#fav').onclick=()=>{only=!only;if(only)$('#sz').value='';draw()}
 const filters=['#q','#sz','#dd','#steps','#cap']
 filters.forEach(s=>$(s).oninput=draw)
 $('#reset').onclick=()=>{filters.forEach(s=>$(s).value='');only=false;sort=-1;draw()}
 $('#go').onclick=()=>{
 const a=[...picked.values()]
 const render=diff=>{let r=heads.slice(1).map((v,i)=>[v,...a.map(x=>x.vals[i+1])])
 r.push(['Initial max loss ($)',...a.map(x=>money(x.n*10*x.p[5]))],['Leverage / size',...a.map(x=>x.p[7])],['Notes',...a.map(x=>x.p[11].notes)],['Sources',...a.map(x=>link(x.p)+' · <a href="'+x.p[11].url+'" target="_blank" rel="noopener">Fees ↗</a>')])
 $('#detail').innerHTML='<div class="row"><h2>Side by side</h2><button id="diff">'+(diff?'Show all':'Differences only')+'</button></div><section class="scroll"><table><thead><tr><th>Account</th>'+a.map(x=>'<th>'+name(x.p)+' · '+x.vals[2]+'</th>').join('')+'</tr></thead><tbody>'+r.filter(row=>!diff||new Set(row.slice(1)).size>1||row[0]==='Sources').map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></section>'
 $('#diff').onclick=()=>render(!diff)}
 render(false);$('#detail').scrollIntoView({behavior:'smooth'})}
 draw()
}
function account(){if($('#pts'))$('#pts').textContent=window.pointLabel||'Sign in for points'}
let rev=0
async function route(){
 const seq=++rev,tabs={compare:'Compare',tools:'Risk calculator',spreads:'Spread comparison'}
 const key=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'compare'
 const html=window.bundle?.[key]??await fetch('sections/'+key+'.html').then(r=>r.text())
 if(seq!==rev)return
 $('nav').innerHTML=Object.entries(tabs).map(([k,v])=>'<a class="'+(k===key?'active':'')+'" href="#'+k+'">'+v+'</a>').join('')
 $('main').innerHTML=html
 for(const b of document.querySelectorAll('#markets button'))b.className=b.dataset.m===market?'on':''
 $('#markets').onclick=e=>{if(e.target.dataset.m){market=e.target.dataset.m;only=false;if(key==='compare')route();else location.hash='compare'}}
 if($('#plan'))$('#plan').innerHTML=plans.map((p,i)=>'<option value="'+i+'">'+name(p)+'</option>').join('')
 account();({compare,tools:planner,spreads})[key]();scrollTo(0,0)
}
async function init(){plans=window.bundle?.plans??await fetch('data/plans.json').then(r=>r.json());window.onhashchange=route;await route()}
init().catch(e=>$('main').textContent=e.message)
