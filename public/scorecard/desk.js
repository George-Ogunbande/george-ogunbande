const labels={new:'New',qualified:'Qualified',review:'Review',nurture:'Free resources',booked:'Booked',attended:'Attended',won:'Paid',lost:'Closed'};
let pipeline,filter='',search='',sourceFilter='',selected;
function dashboard(){
 setTimeout(refresh,0);return '<main class="desk"><p>Loading private dashboard…</p></main>'
}
async function refresh(v){
 if(page!=='dashboard')return;
 try{
 if(v){
 const a=await fetch('/scorecard/desk',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});
 if(!a.ok){alert((await a.json()).error);return}
 }
 const res=await fetch('/scorecard/desk');
 if(page!=='dashboard')return;
 if(!res.ok)throw Error(res.status===403?'Sign in as the site owner to view applications.':'Unable to load records.');
 pipeline=await res.json();
 if(page!=='dashboard')return;
 const {cfg,times,rows}=pipeline;
 view.innerHTML=`<main class="desk">
 <div class="eyebrow">Owner workspace</div>
 <div class="row"><h1>Client pipeline</h1><button class="line" onclick="refresh()">Refresh ↻</button></div>
 <p>Review applications, manage sessions and record payments in CAD.</p>
 <section class="tools"><details><summary>Session availability · ${cfg.flow?'FlatPurse Flow':times.filter(t=>!t.lead).length+' open'}</summary>
 ${cfg.flow?'Qualified applicants receive the configured FlatPurse link. Record external bookings below.':'<p>Add 30-minute openings in your local time zone ('+safe(Intl.DateTimeFormat().resolvedOptions().timeZone)+'). Only approved applicants can reserve them. Send meeting details yourself.</p><form onsubmit="addSlot(event)"><input aria-label="Session start" required type="datetime-local" name="time"><button class="cta">Add opening</button></form>'}
 ${times.map(t=>'<div class="slot">'+when(t.time)+(t.lead?' · '+safe(rows.find(x=>x.id===t.lead)?.name||'Reserved'):'<button class="line" onclick="refresh({action:&quot;slot&quot;,time:'+t.time+',remove:true})">Remove</button>')+'</div>').join('')}
 </details><details><summary>Connections · ${Object.values(cfg).filter(Boolean).length} / 5 configured</summary>
 ${[['Built-in calendar alternative · FlatPurse Flow',cfg.flow,'FLOW_BOOKING_URL'],['Brevo · opted-in contacts',cfg.brevo,'BREVO_KEY and BREVO_LIST_ID'],['Scorecard reminders',cfg.recovery,'BREVO_KEY, REMINDER_FROM, POSTAL_ADDRESS, PUBLIC_ORIGIN and REMINDERS_ENABLED=yes'],['Meta Pixel',cfg.pixel,'META_PIXEL_ID'],['Meta Conversions API',cfg.meta,'META_TOKEN, META_PIXEL_ID and META_VERSION']].map(([title,on,keys])=>'<p><b>'+title+'</b> · '+(on?'Configured':'Off')+'<br><small>'+keys+'</small></p>').join('')}
 <p>Use server settings for credentials. Only applicants who request tips join the Brevo list. Scorecard reminders stop on completion. Verify Meta events before running ads.</p></details></section>
 <div class="filters"><input id="findLead" type="search" placeholder="Find by name or email" aria-label="Find lead" oninput="search=this.value;draw()" value="${safe(search)}"><select aria-label="Source" onchange="sourceFilter=this.value;draw()"><option value="">All sources</option>${[...new Set(rows.map(x=>x.source))].map(x=>'<option '+(sourceFilter===x?'selected':'')+'>'+safe(x)+'</option>').join('')}</select></div>
 <div id="recovery"></div><div id="numbers"></div><details class="economics"><summary>Campaign costs · CAD</summary><p>Choose a source above and enter the ad spend for these records. This calculation stays in your browser.</p><input type="number" id="spend" aria-label="Ad spend in dollars" min="0" step=".01" placeholder="Ad spend" oninput="economics()"><p id="economics"></p></details><div id="filters"></div><section id="records"></section>
 <p class="caption">Counts show submissions, including repeat requests, across the latest 3,000 records. Revenue reflects payments you recorded.</p>
 </main>`;
 draw()
 }catch(e){if(page==='dashboard')view.innerHTML='<section class="panel"><h2>Private dashboard</h2><p>'+safe(e.message)+'</p></section>'}
}
function addSlot(e){e.preventDefault();refresh({action:'slot',time:new Date(e.target.elements.time.value).getTime()})}
function draw(){
 const rows=pipeline.rows.filter(x=>(!sourceFilter||sourceFilter===x.source)&&(x.name+' '+x.email).toLowerCase().includes(search.trim().toLowerCase()));
 $('recovery').innerHTML=recoveryReport(rows);
 const apps=rows.filter(x=>x.kind.startsWith('apply')),sales=rows.filter(x=>x.status==='won');
 economics();const stats=[['Applications',apps.length],['Ready to book',rows.filter(x=>x.status==='qualified').length],['Booked',rows.filter(x=>x.status==='booked').length],['Paid clients',sales.length],['Revenue',sales.reduce((n,x)=>n+(x.details.paid||0),0).toLocaleString('en-CA',{style:'currency',currency:'CAD'})]];
 $('numbers').innerHTML=stats.map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('');
 $('filters').innerHTML=Object.entries({'':'All',...labels}).map(([k,v])=>'<button data-k="'+k+'" aria-pressed="'+(k===filter)+'" onclick="filter=this.dataset.k;draw()">'+v+' · '+rows.filter(x=>!k||x.status===k).length+'</button>').join('');
 $('records').innerHTML=rows.filter(x=>matchesProgress(x)&&(!filter||x.status===filter)).map(rowCard).join('')||'<div class="blank"><h3>'+(pipeline.rows.length?'No matching records':'Your pipeline is ready')+'</h3><p>'+(pipeline.rows.length?'Try a different stage, name or source.':'Add a time above, then try the application to see how leads are routed.')+'</p><a class="cta" href="#apply-free">View application</a></div>'
}
function rowCard(x){
 const d=x.details,events=pipeline.delivery.filter(y=>y.lead===x.id);
 const booked=pipeline.times.find(t=>t.lead===x.id);
 return `<details class="record" ${selected===x.id?'open':''}><summary><span><b>${safe(x.name)}</b><small>${x.kind==='registration'?'Scorecard':safe(formTitles[x.kind])} · ${safe(x.source)} · ${safe(x.received.slice(0,10))} UTC</small></span><span>${x.kind==='registration'?x.progress+'/12 · '+(x.finished?'Complete':x.progress?'In progress':'Registered'):d.result?d.result.score+' / 100':'—'}</span><span class="pill ${x.status}">${labels[x.status]||'New'}</span></summary>
 <div class="body"><a href="mailto:${encodeURIComponent(x.email)}">${safe(x.email)}</a> · ${safe(d.type)}
 ${booked?'<p>Reserved · '+when(booked.time)+'</p>':''}
 ${x.status==='qualified'?'<p><a class="line" href="mailto:'+encodeURIComponent(x.email)+'?subject=Your%20Client%20Growth%20Breakthrough%20Session&body='+encodeURIComponent('Hi '+x.name+',\n\nChoose your complimentary 30-minute session here. Please keep this invitation private.\n'+(pipeline.cfg.flow?pipeline.booking:location.origin+'/scorecard#invite-'+x.id)+'\n\nGeorge Ogunbande')+'">Draft booking invitation ↗</a></p>':''}
 ${x.kind==='registration'?'<p>Last activity · '+when(x.updated)+'<br>Reminders · '+(x.stopped?'Stopped':!x.remind?'No consent':x.finished?'Completed':x.enabled?'Requested':'Requested · sending off')+'</p>':''}
 <p>${safe(d.goal)}</p>
 ${d.result?'<b>Initial route · '+labels[d.result.status]+'</b>':''}
 ${intake.map(([k,label],i)=>d[k]?'<div class="fact"><span>'+label+'</span><b>'+safe(d[k])+(d.result?' · '+d.result.points[i]+' pts':'')+'</b></div>':'').join('')}
 ${d.scores?'<p>Scorecard · '+names.map((n,i)=>n+' '+d.scores[i]+'/8').join(' · ')+'</p>':''}
 <small>Email tips · ${d.mail?'Opted in':'No'}　Ad measurement · ${d.ads?'Opted in':'No'}</small>
 <p>${events.map(y=>safe(y.event)+' · '+safe(y.state)).join(' / ')} ${events.some(y=>y.state==='failed'||y.state==='cancel failed')?'<button class="line" onclick="refresh({action:&quot;retry&quot;,id:&quot;'+x.id+'&quot;})">Retry failed</button>':''}</p>
 <form onsubmit="saveLead(event)" data-id="${x.id}"><label>Stage<select name="stage" onchange="this.form.querySelector('.payment').hidden=this.value!=='won'">${Object.entries(labels).map(([k,l])=>'<option value="'+k+'" '+(k===x.status?'selected':'')+'>'+l+'</option>').join('')}</select></label>
 <label class="payment" ${x.status==='won'?'':'hidden'}>Payment received in CAD (locks sale)<input type="number" min="0.01" step="0.01" name="paid" value="${d.paid||''}" ${d.paid?'readonly':''}></label>
 <label>Private notes<textarea name="note" maxlength="1000">${safe(d.note)}</textarea></label>
 <button class="cta">Save changes</button></form></div></details>`
}
function saveLead(e){
 e.preventDefault();const f=e.target,o=Object.fromEntries(new FormData(f));selected=f.dataset.id;
 if(o.stage==='won'&&!pipeline.rows.find(x=>x.id===selected).details.paid&&!confirm('Confirm a completed payment of CAD $'+o.paid+'? This locks the sale.'))return;
 refresh({id:selected,note:o.note,status:o.stage,paid:Number(o.paid)})
}

function economics(){
 const amount=$('spend').value;
 const r=pipeline.rows.filter(x=>(!sourceFilter||sourceFilter===x.source)&&(x.name+' '+x.email).toLowerCase().includes(search.trim().toLowerCase()));
 const qualified=r.filter(x=>['qualified','booked','attended','won'].includes(x.status)||x.details.result?.status==='qualified');
 const paid=r.filter(x=>x.status==='won');
 const calc=n=>n?'$'+(amount/n).toFixed(2):'—';
 $('economics').textContent=amount>0?'Cost per qualified request '+calc(qualified.length)+' · Cost per sale '+calc(paid.length)+' · Return on ad spend '+(paid.reduce((n,x)=>n+x.details.paid,0)/amount).toFixed(2)+'×':'';
}
function recoveryReport(rows){
 const all=rows.filter(x=>x.kind==='registration'),n=all.length;
 const done=all.filter(x=>x.finished).length,late=all.filter(x=>!x.finished&&Date.now()-x.updated>=3600000);
 const counts=Array(12).fill(0);late.forEach(x=>counts[x.progress]++);
 const max=Math.max(...counts);
 const pct=x=>n?Math.round(100*x/n)+'%':'—';
 return `<section class="recoveryReport"><div class="eyebrow">Scorecard progress</div>
 <div class="funnelStats">${[['Registered',n],['In progress',n-done-late.length],['Inactive · 1h+',late.length],['Completed',done],['Recovered',all.filter(x=>x.recovered&&x.finished).length]].map(([k,v])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('')}</div>
 <p>Completion ${pct(done)} · Inactive ${pct(late.length)} ${max?'· Most common next question '+counts.map((x,i)=>x===max?i+1:null).filter(Boolean).join(', '):''}</p>
 <small>Recovered means completed after a pause of at least an hour. Counts include repeat attempts. Reminder delivery is ${pipeline.cfg.recovery?'configured':'off'}.</small>
 <select aria-label="Filter scorecard progress" onchange="progressFilter=this.value;draw()">${Object.entries({'':'All records',all:'All scorecards',empty:'Registered · no answers',partial:'Partly answered',idle:'Inactive for 1 hour or more',complete:'Completed',recovered:'Recovered'}).map(([k,label])=>'<option value="'+k+'" '+(progressFilter===k?'selected':'')+'>'+label+'</option>').join('')}</select></section>`
}
let progressFilter='';
function matchesProgress(x){
 if(!progressFilter)return true;
 if(x.kind!=='registration')return false;
 return {all:true,empty:x.progress===0,partial:x.progress>0&&!x.finished,idle:!x.finished&&Date.now()-x.updated>=3600000,complete:!!x.finished,recovered:!!x.recovered&&!!x.finished}[progressFilter]
}
