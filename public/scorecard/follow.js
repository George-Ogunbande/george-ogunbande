let responseData, pixelReady=false;
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const when=t=>new Date(t).toLocaleString('en-CA',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
function track(event,id){
 if(!pixelReady)return;
 window.fbq(['PageView','Schedule','Lead','SubmitApplication'].includes(event)?'track':'trackCustom',event,{},id?{eventID:id}:{})
}
async function privacy(){
 const {pixel}=await fetch('/scorecard/pixel').then(r=>r.json());
 if(!pixel)return;
 const bar=document.createElement('aside');bar.className='consent';document.body.append(bar);
 const choice=()=>{
 bar.innerHTML='<p>Allow Meta to measure ads using site activity, a hashed email and application, booking and purchase outcomes? Your quiz answers stay private. <a href="https://georgeogunbande.com/privacy">Privacy</a></p><button>Decline</button><button>Allow</button>';
 bar.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{save('ads',!!i);location.reload()})
 };
 if(get('ads',null)===null){choice();return}
 bar.className='';bar.innerHTML='<button class="line">Ad preferences</button>';bar.firstChild.onclick=()=>{bar.className='consent';choice()};
 if(!get('ads',false))return;
 const fb=window.fbq=function(){fb.callMethod?fb.callMethod.apply(fb,arguments):fb.queue.push(arguments)};
 window._fbq=fb;fb.queue=[];fb.loaded=true;fb.version='2.0';
 fb('set','autoConfig',false,pixel);fb('init',pixel);
 const s=document.createElement('script');s.src='https://connect.facebook.net/en_US/fbevents.js';s.async=true;document.head.append(s);
 pixelReady=true;track('PageView')
}
function afterApply(){
 const r=responseData,yes=r.path==='qualified',free=r.path==='nurture';
 if(free)return '<section class="panel"><div class="tag">Free mini-course · 3 short lessons</div><h1>Start a client conversation.</h1><p>Based on your answers, I’d start with these exercises before a call. Choose the lesson closest to your biggest challenge. No appointment has been booked.</p>'+r.lessons.map(([title,task,example],i)=>'<details '+(i===0?'open':'')+'><summary>'+ (i+1)+'. '+safe(title)+'</summary><p>'+safe(task)+'</p><p><em>'+safe(example)+'</em></p></details>').join('')+'<button class="line" onclick="document.querySelectorAll(&quot;.panel details&quot;).forEach(el=>el.open=true);window.print()">Print or save lessons</button></section>';
 return '<section class="panel"><div class="tag">Application received</div><h1>'+(yes?'Let’s find a time.':'George will review your application.')+'</h1><p>'+(yes?'Your complimentary session lasts 30 minutes. Bring your scorecard or a question about growing your client base.':'George will review your answers and email you if a session is a good fit. No appointment has been made.')+'</p>'+(yes?(r.flow?'<a class="cta" href="'+safe(r.flow)+'">Choose a time in FlatPurse Flow</a>':'<div id="openings">'+openings(r.times)+'</div>'):'')+'</section>'
}
function openings(times){
 return (times.length?'<small>Times shown in your local time zone. Select a time, then confirm.</small><form onsubmit="reserve(event)"><label>Available sessions<select name="time" required><option value="">Select a time</option>'+times.map(x=>'<option value="'+x.time+'">'+when(x.time)+'</option>').join('')+'</select></label><button class="cta">Confirm my session</button></form>':'<p>No open times right now. Your application is saved. <a href="mailto:info@georgeogunbande.com?subject=Breakthrough%20session">Request a time by email</a>.</p>')+'<button class="line" onclick="reserve()">Refresh times</button><p role="alert"></p>'
}
async function reserve(e){
 e?.preventDefault();
 const box=$('openings'),r=responseData;
 box.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
 let x=await fetch('/scorecard/reserve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:r.invite,action:e?'book':'times',time:e?Number(e.target.elements.time.value):undefined})}).then(a=>a.json());
 if(x.ok){track('Schedule',x.eventID);r.confirmed=x.time;view.innerHTML=thanks();return}
 if(x.times)box.innerHTML=openings(x.times);
 if(x.error)box.querySelector('[role=alert]').textContent=x.error
 }catch{box.querySelector('[role=alert]').textContent='Could not verify the time. Please contact George.'}
 finally{box.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
async function invite(id){
 history.replaceState(null,'','/scorecard#confirmation');
 page='confirmation';
 view.innerHTML='<section class="panel">Checking your invitation…</section>';
 try{
 const res=await fetch('/scorecard/reserve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,action:'times'})});
 if(!res.ok)throw Error();
 const result=await res.json();
 if(page!=='confirmation')return;
 receipt='apply-free';responseData={invite:id,path:'qualified',times:result.times};
 view.innerHTML=thanks()
 }catch{view.innerHTML='<section class="panel"><h1>Check your invitation</h1><p>This link may have already been used. <a href="mailto:info@georgeogunbande.com">Contact George</a> to confirm your session.</p></section>'}
}
