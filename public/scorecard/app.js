const $=id=>document.getElementById(id),names=['Get clients','Follow up','Keep clients'],get=(k,v)=>{try{return JSON.parse(localStorage.getItem('ce2'+k))??v}catch{return v}},save=(k,v)=>{try{localStorage.setItem('ce2'+k,JSON.stringify(v))}catch{}};
let answers=get('answers',[]),step=0,page,receipt=null;
const validAnswers=a=>Array.isArray(a)&&a.length<=12&&Array.from(a).every(n=>Number.isInteger(n)&&n>=0&&n<=2);
if(!validAnswers(answers))answers=[];
let viewed=get('viewedScore',null);
const seenResults=()=>answers.length===12&&viewed===answers.join('');
const view=$('view'),btn=(href,label)=>'<a class="cta" href="#'+href+'">'+label+'</a>',skip=(href,label)=>'<a class="sub" href="#'+href+'">'+label+'</a>';
const hero=(tag,h,p,action,extra='',price='')=>`<main><div class="hero"><div class="copy"><div class="tag">${tag}</div><h1>${h}</h1><p class="intro">${p}</p>${price}</div><figure aria-label="George Ogunbande"><img src="/scorecard/george.webp" alt="George Ogunbande at his desk"><figcaption><small>THE CLIENT ENGINE</small>George<br>Ogunbande<span>Author · Speaker · Systems Builder</span></figcaption></figure><div class="actions">${action}${extra}</div></div></main>`
const trio=(t,h,list,cta='')=>`<section class="steps"><div class="tag">${t}</div><h2>${h}</h2><div class="trio">${list.map(([a,b,c])=>'<article><b>'+a+'</b><h3>'+b+'</h3>'+c+'</article>').join('')}</div>${cta}</section>`
const faq=list=>'<section class="faq inner"><h2>Questions <em>you might have.</em></h2>'+list.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</section>'
const band=(h,p,c)=>'<section class="band"><h2>'+h+'</h2><p>'+p+'</p>'+c+'</section>'
const bio='<div class="bio"><img src="/scorecard/portrait.jpg" loading="lazy" alt="George Ogunbande"><div><div class="tag">Meet your host</div><h2>I’m George <em>Ogunbande.</em></h2><p>I’m the author of <i>Small Money Big Brand</i> and founder of FlatPurse. I built the Client Engine around a question I want every business owner to be able to answer.</p><p>When someone asks about working with you on your busiest day, what happens next?</p></div></div>'
const apply=btn('apply','Apply for the Accelerator'),session=btn('breakthrough','Explore the free session'),wait=btn('waitlist','Join the free waitlist');
function scorecard(){const start=attempt&&attempt.count<12?btn('quiz','Continue my scorecard · '+attempt.count+'/12'):btn('quiz','Take my free scorecard');return `<main><div class="hero funnel">
<div class="copy"><div class="tag">For coaches, consultants &amp; service businesses</div>
<h1>Where are you <em>losing clients?</em></h1>
<p class="intro">A quiet inbox. A quote that went unanswered. A happy client who never came back. Which one should you tackle first?</p>
<p class="promise">Take the free Client Engine Scorecard. Answer 12 questions and see your strongest and weakest areas in about two minutes.</p>
</div>
${engineVideo()}
<div class="actions">${start}<small>12 questions · 2 minutes · Instant results</small>${attempt&&attempt.count<12?skip('register','Start a new scorecard'):''}${seenResults()?skip('results','View my score · '+Math.round(answers.reduce((a,b)=>a+b,0)*100/24)+'/100'):''}</div></div></main>`+trio('The three areas we check','Where do clients <em>slip away?</em>',[
 ['01 · FILL','You rely on referrals','When a referral comes in, you know what to do. What happens in a month when nobody sends one? Four questions check how new people find you and get in touch.'],
 ['02 · FOLLOW UP','You hear “Let me think”','A prospect asks for pricing while you’re with a client. Who replies, how quickly, and what happens if the prospect goes quiet?'],
 ['03 · KEEP','You keep starting over','A happy customer leaves. Will anyone notice if they don’t come back? See whether repeat business depends on the client remembering you.']])+
 previewCases(start)+
 trio('How it works','From your first answer <em>to your results.</em>',[
 ['01','Save your place','Enter your first name and email. We save each answer, so you can come back if a client calls. Reminder emails are optional.'],
 ['02','Answer 12 questions','Think about your last few enquiries. Choose what usually happens on a busy day. You won’t need revenue figures or client names.'],
 ['03','See what needs attention','Get a score out of 100 and three separate scores out of eight. Your results highlight a specific habit worth examining.']])+bio+
 faq([['Is this for my business?','It’s designed for coaches, consultants and service business owners who already handle enquiries or serve clients. If you haven’t started selling yet, some questions may be hard to judge.'],
 ['Why do you ask for my email?','Your name and email connect your answers to your saved assessment. If you opt in, we can send up to three reminders over two days if you leave early.'],
 ['How do you calculate the score?','Each answer earns 0, 1 or 2 points. Four questions per area give you up to 8 points each. We divide your total by 24 and round it to a score out of 100. It reflects your answers and can’t predict revenue.'],
 ['Do I have to book a call to see my score?','No. Your results appear as soon as you finish. If you want help interpreting them, you can apply for a complimentary 30-minute Client Growth Breakthrough Session.'],
 ['What happens on the call?','Bring a recent enquiry. George will help you trace what happened, identify where the conversation stalled and choose three actions for the next 30 days. No purchase is required.']])+
 band('Think of the last person <em>who asked your price.</em>','Do you know what happened next? Take two minutes to see which part of your process needs attention.',start)}
const examples=[
 ['Coach',[2,6,5],'When referrals slow down, so do bookings.','Your last three coaching clients came through introductions. If nobody introduces you next month, how will someone new find you?','Fill','Where could someone who has never met you take a first step?'],
 ['Consultant',[7,2,6],'The proposal went out. The conversation stopped.','You had a promising call and sent a quote on Friday. Two weeks later, you’re still waiting for a reply. Neither of you agreed on a decision date.','Follow Up','How many open proposals have a follow-up date on your calendar?'],
 ['Service owner',[6,5,2],'Happy clients leave without a reason to return.','A customer loved the appointment and said they’d be back. Nobody offered a next date. Three months later, you’re paying for ads to fill the same slot.','Keep','When did you last check in with someone who used to book regularly?']
];
function exampleCard(i){
 const [,values,headline,story,focus,question]=examples[i];
 const n=values.reduce((sum,x)=>sum+x,0);
 return `<div class="story"><h3>${headline}</h3><p>${story}</p><p class="probe"><b>First question to ask</b>${question}</p></div>
 <div class="report"><div class="paper"><div class="row">EXAMPLE ONLY <span>${n} / 24 POINTS</span></div>
 <h3>Sample score · ${Math.round(n*100/24)}/100</h3>
 ${values.map((x,j)=>'<div class="score '+(x===2?'prior':'')+'">'+names[j]+'<strong>'+x+'/8</strong><div class="bar"><div style="width:'+x*12.5+'%"></div></div></div>').join('')}
 </div><div class="note">${focus} first</div></div>`
}
function switchExample(i){
 $('sample').innerHTML=exampleCard(i);
 document.querySelectorAll('.cases button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
}
function previewCases(start){
 return `<section class="illustration inner"><div class="tag">Inside the scorecard</div><h2>What would your <em>score reveal?</em></h2>
 <p>Choose a business to see an example. Your own results come from your answers.</p>
 <div class="cases" role="group" aria-label="Sample businesses">${examples.map(([name],i)=>'<button aria-pressed="'+(i===1)+'" onclick="switchExample('+i+')">'+name+'</button>').join('')}</div>
 <div id="sample" aria-live="polite">${exampleCard(1)}</div>${start}</section>`
}
function engineVideo(){return `<div class="film"><video controls playsinline preload="metadata" poster="/scorecard/poster.jpg" width="512" height="910" aria-label="George Ogunbande introduces the Client Engine Scorecard, 2 minutes 52 seconds" src="/scorecard/scorecard.mp4?v=final2"></video><button type="button" class="watch">▶　Play video · 2:52</button><small role="status"></small></div>`}
function estimateOpportunity(count,price){
 if(!Number.isInteger(count)||count<0||count>100000||!Number.isFinite(price)||price<0||price>10000000)return null;
 return Math.round(price*100)*count*12/100
}
function refreshEstimate(){
 const count=$('missed'),price=$('ticket'),out=$('potential'),formula=$('math');
 const total=estimateOpportunity(count.valueAsNumber,price.valueAsNumber);
 const cad=n=>n.toLocaleString('en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:0,maximumFractionDigits:2});
 if(total===null||!price.validity.valid||!count.validity.valid){
  out.textContent='—';formula.textContent='Enter a whole number of sales and a valid sale amount.';return
 }
 out.textContent=cad(total);
 formula.textContent=count.valueAsNumber+' × '+cad(price.valueAsNumber)+' × 12 months'
}
const funnelLabels=['Enquiries','Conversations','Paying clients','Repeat clients'];
const funnelExamples=[[40,24,8,3],[60,18,12,9],[24,21,16,3]];
const funnelAdvice=[
 'Pick one source of enquiries. Look at the last five people who reached out. Did each person know what you offered and how to take the next step?',
 'Read the first reply you sent to each person who went quiet. Did you answer their question and offer one clear next step?',
 'Check your last five quotes. How many included a date to talk through the decision? Start with the ones still waiting for an answer.',
 'Look at clients who have had time to buy again. Did you agree on a check-in date or give them a reason to come back?'
];
function analyseFunnel(v){
 for(let i=0;i<4;i++){
  if(!Number.isInteger(v[i])||v[i]<0||v[i]>999999)return {invalid:i,error:'Enter a whole number from 0 to 999,999 for '+funnelLabels[i].toLowerCase()+'.'};
  if(i&&v[i]>v[i-1])return {invalid:i,error:funnelLabels[i]+' can’t exceed '+funnelLabels[i-1].toLowerCase()+'. Check that you’re counting the same people.'}
 }
 const rates=v.map((n,i)=>i&&v[i-1]?n/v[i-1]:null);
 const min=Math.min(1,...rates.filter(r=>r!==null));
 const focus=rates.map((r,i)=>r===min&&min<1?i:0).filter(Boolean);
 return {rates,focus}
}
function funnelPct(rate){
 if(rate===null)return '—';
 if(rate>0&&rate<.001)return '<0.1%';
 if(rate<1&&rate>.999)return '>99.9%';
 return Number((rate*100).toFixed(1))+'%'
}
function funnelDetail(v,model,i){
 const loss=i?v[i-1]-v[i]:0;
 const note=!i?v[0]+' people entered this funnel.':model.rates[i]===null?'There’s no earlier group to compare yet.':v[i]+' of '+v[i-1]+' reached this stage. '+loss+' didn’t move forward.';
 return '<strong>'+funnelLabels[i]+'</strong> · '+note+'<p>'+funnelAdvice[i]+'</p>'
}
function funnelChart(v,model,selected){
 const widths=v.map(x=>v[0]?46+54*Math.sqrt(x/v[0]):46);
 return v.map((n,i)=>{
  const a=(100-widths[i])/2,b=(100-(widths[i+1]??widths[i]))/2;
  return '<button type="button" class="flow-step" style="--a:'+a+'%;--b:'+b+'%" aria-pressed="'+(i===selected)+'" onclick="selectFunnel('+i+')"><strong>'+n.toLocaleString('en-CA')+'</strong><span>'+funnelLabels[i]+'</span></button>'
 }).join('')
}
function funnelSummary(v,model){
 if(!v[0])return 'Start with the number of people who enquired.';
 if(!model.focus.length)return 'Everyone reached the last stage. Check a larger group for comparison.';
 return (model.focus.length>1?'Equal largest percentage drops':'Largest percentage drop')+'<strong>'+model.focus.map(i=>funnelLabels[i-1]+' → '+funnelLabels[i]+' · '+funnelPct(1-model.rates[i])).join('<br>')+'</strong>'
}
function funnelNumbers(){return funnelLabels.map((_,i)=>$('flowN'+i).valueAsNumber)}
function selectFunnel(i){
 const v=funnelNumbers(),model=analyseFunnel(v);if(model.error)return;
 Array.from($('flowChart').children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 $('flowDetail').innerHTML=funnelDetail(v,model,i)
}
function changeFunnel(preset){
 if(preset!==undefined)funnelLabels.forEach((_,i)=>$('flowN'+i).value=funnelExamples[preset][i]);
 const v=funnelNumbers(),m=analyseFunnel(v),i=m.focus?.[0]||0;
 $('flowMode').textContent=preset===undefined?'Your numbers':'Example numbers';
 $('flowAlert').textContent=m.error||'';
 $('flowResult').hidden=!!m.error;
 funnelLabels.forEach((_,j)=>{
  $('flowN'+j).setAttribute('aria-invalid',String(m.invalid===j));
  if(j)$('flowRate'+j).textContent=m.error?'—':funnelPct(m.rates[j])
 });
 if(m.error)return;
 $('flowChart').innerHTML=funnelChart(v,m,i);
 $('flowSummary').innerHTML=funnelSummary(v,m);
 $('flowDetail').innerHTML=funnelDetail(v,m,i);
 $('flowOverall').textContent=funnelPct(v[0]?v[2]/v[0]:null)
}
function clientFunnel(link){
 const v=funnelExamples[0],m=analyseFunnel(v),i=m.focus[0];
 return `<section id="client-funnel" class="flow-zone" aria-labelledby="flowTitle"><div class="ce-wrap">
 <div class="tag">Interactive client funnel</div><h2 id="flowTitle" tabindex="-1">Where do people <em>drop off?</em></h2>
 <p class="flow-intro">Think of everyone who enquired in one past month. Follow that same group through to today, counting each person once per stage. Try an example or enter your own numbers.</p>
 <div class="flow-split">
 <div class="flow-inputs"><div class="flow-top"><b id="flowMode">Example numbers</b><button type="button" onclick="changeFunnel(0)">Reset example</button></div>
 ${funnelLabels.map((n,j)=>`<div class="flow-row"><label for="flowN${j}">${n}<small>${['Asked about your service','Had a two-way conversation','Bought at least once','Bought more than once'][j]}</small></label><input type="number" min="0" max="999999" step="1" inputmode="numeric" required value="${v[j]}" id="flowN${j}" aria-describedby="flowAlert" oninput="changeFunnel()"><span id="flowRate${j}">${j?funnelPct(m.rates[j]):'Start'}</span></div>`).join('')}
 <small>Percentages show how many moved on from the previous stage. Your entries stay on this page.</small>
 <div role="alert" id="flowAlert"></div>
 <div class="flow-presets"><button type="button" onclick="changeFunnel(1)">Try fewer replies</button><button type="button" onclick="changeFunnel(2)">Try fewer returns</button></div></div>
 <div id="flowResult"><div class="flow-top"><span>Enquiries that became clients</span><b id="flowOverall">${funnelPct(v[2]/v[0])}</b></div>
 <div id="flowChart" role="group" aria-label="Select a stage to explore it">${funnelChart(v,m,i)}</div>
 <small>Select a stage to explore it. Shapes are illustrative.</small>
 <div id="flowSummary" aria-live="polite">${funnelSummary(v,m)}</div>
 <div id="flowDetail" aria-live="polite">${funnelDetail(v,m,i)}</div></div></div>
 <div class="flow-next"><p>Some people may still be deciding. Take the free Scorecard to check which habits could be holding you back.</p>${link}</div>
 </div></section>`
}

function framework(){
 const resume=attempt&&attempt.count<12,complete=seenResults();
 const link=btn(resume?'quiz':complete?'results':'quiz',resume?'Continue my scorecard':complete?'See my score':'Take my free scorecard');
 const stages=[
 ['Fill','Where did the last five enquiries come from?','You get a referral and hope another one follows.','Give each post or referral a clear next step. Record which source brings in people who are ready to talk.','New enquiries by source'],
 ['Follow Up','Who’s waiting to hear from you?','You send the quote and leave the next move to the buyer.','Agree on a review date before sending the quote. Put one person in charge of the next conversation.','Proposals with a follow-up date'],
 ['Keep','Who would work with you again?','You finish the work and wait for the client to call again.','Schedule a check-in at handover. Ask what changed for the client and what they need next.','Clients who return or refer someone']
 ];
 return `<main class="ce-cover"><div class="ce-wrap">
 <div class="ce-lead"><div class="tag">For coaches, consultants &amp; service business owners</div>
 <h1>If you stopped chasing clients today, <em>where would your next one come from?</em></h1>
 <p>You’re good at what you do. So why does every quiet month send you back to square one?</p>
 <p>The Client Engine helps you see how people find you, where conversations stall and when to reconnect with past clients.</p></div>
 <div class="ce-portrait">${engineVideo()}</div>
 <div class="ce-start">${link}<small>Free · 12 questions · About 2 minutes · Instant results</small></div>
 </div></main>
 <div class="ce-byline"><strong>George Ogunbande</strong><span>Author of <i>Small Money Big Brand</i></span><span>Founder of FlatPurse</span></div>
 <button type="button" class="flow-jump" onclick="document.getElementById('flowTitle').focus();document.getElementById('flowTitle').scrollIntoView({block:'start'})">Try the interactive client funnel ↓</button>
 <section class="ce-scene ce-wrap"><div><div class="tag">A familiar Friday</div><h2>You were busy all week. <em>So why is next week empty?</em></h2><p>Before you spend more on ads, look at the conversations you already started. Here’s how a promising week can go quiet.</p></div>
 <ol><li><b>MON</b><div><strong>“Are you taking new clients?”</strong><p>You read the message between appointments. By the time you reply, they’ve booked elsewhere.</p></div></li>
 <li><b>WED</b><div><strong>“Could you send a proposal?”</strong><p>You send it that afternoon. Neither of you agrees on a time to talk it through.</p></div></li>
 <li><b>FRI</b><div><strong>“We’d love to work with you again.”</strong><p>The project wraps up. Nobody puts the next check-in on the calendar.</p></div></li></ol></section>
 ${clientFunnel(link)}
 <section class="ce-value"><div class="ce-wrap">
 <div><div class="tag">The cost of missed sales</div><h2>What could those gaps <em>be worth?</em></h2><p>Use your best estimate of missed sales each month. Use only the sales you believe you could have won. Some people in the funnel may never have been a fit.</p>
 <div class="ce-fields"><label>Missed sales per month<input id="missed" type="number" inputmode="numeric" min="0" max="100000" step="1" value="4" required oninput="refreshEstimate()"></label>
 <label>Average sale (CAD)<input id="ticket" type="number" inputmode="decimal" min="0" max="10000000" step="0.01" value="800" required oninput="refreshEstimate()"></label></div></div>
 <div class="ce-total"><div class="tag">Illustrative annual sales · CAD</div><output id="potential" for="missed ticket" aria-live="polite">$38,400</output><div id="math">4 × $800 × 12 months</div>
 <small>Assumes the same volume every month. Actual sales depend on how many opportunities you can recover.</small></div>
 </div></section>
 <section class="ce-method ce-wrap"><div class="tag">The Client Engine method</div><h2>Give every conversation <em>a next step.</em></h2>
 <div class="ce-grid">${stages.map(([name,q,before,after,metric],i)=>`<article><span>0${i+1}</span><h3>${name}</h3><strong>${q}</strong><dl><dt>Today</dt><dd>${before}</dd><dt>With a process</dt><dd>${after}</dd></dl><div><b>Track</b>${metric}</div></article>`).join('')}</div>${link}</section>
 <div class="ce-example">${previewCases('')}</div>
 <section class="ce-about ce-wrap"><img loading="lazy" src="/scorecard/portrait.jpg" alt="George Ogunbande"><div><div class="tag">Why I built the Client Engine</div><h2>I’m George <em>Ogunbande.</em></h2>
 <p>As the founder of FlatPurse, I care about a very practical question. What happens to the person asking for a quote while the owner is busy serving a client?</p>
 <p>In <i>Small Money Big Brand</i>, I write about making better use of what you already have. That’s where I’d start with your business, too.</p>
 <blockquote>Show me your last five enquiries. Can we tell what happened to each one, and who’s responsible for the next step?</blockquote></div></section>`+
 band('Which part needs <em>your attention first?</em>','Answer four questions each about finding clients, following up and keeping clients. See your overall score out of 100, three individual scores and the habit worth examining first.',link)+
 faq([['Is the Client Engine software?','It’s a method for organising how you attract, follow up with and keep clients. You can start with a calendar and a spreadsheet.'],
 ['What’s the difference between the Client Engine and the Scorecard?','The Client Engine is the method. The free Scorecard is a quick way to see which part of that method needs the most attention in your business.'],
 ['Will this work if most of my clients come from referrals?','Yes. Think about what happens after an introduction. How quickly do you respond? How do you know who needs a follow-up? Those are two of the habits the Scorecard checks.'],
 ['What do I need to start?','Enter your first name and email so your progress can be saved. You can opt into reminders if you leave early. You won’t need a credit card or any client names.'],
 ['Do I need to book a call to see my results?','No. You see your results after question 12. If you want to talk them through, you can apply for a free 30-minute Client Growth Breakthrough Session.'],
 ['What happens if we work together?','On the call, we’ll review a real enquiry, identify the biggest gap and agree on three actions for the next 30 days. If you’d like ongoing help, we can discuss the Client Engine Accelerator.']])+
 '<section class="ce-end"><h2>Think of the last quote <em>you sent.</em></h2><p>Do you know what happens next?</p>'+link+'</section>'
}
function quiz(){let item=questions[step];view.innerHTML=`<section class="panel"><div class="row"><span class="tag">${names[Math.floor(step/4)]}</span><b>${step+1} / 12</b></div><progress value="${step+1}" max="12"></progress><h2>${item.q}</h2>${item.a.map((a,i)=>'<button class="option '+(answers[step]===i?'selected':'')+'" onclick="answer('+i+')"><b>'+('ABC'[i])+'</b>'+a+'</button>').join('')}<button class="line" onclick="back()">← Back</button><div id="saveState" role="status"></div>${recoveryTools()}</section>`}
let attempt=get('attempt',null),profile=null,routeGeneration=0;
// One id per filled-in form. Sending it again after a dropped connection saves it once.
const requestId=f=>f.dataset.request||=crypto.randomUUID?.()||'';
async function assessmentCall(payload){
 const r=await fetch('/scorecard/assessment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 const x=await r.json();
 if(!r.ok)throw new Error(x.error||'Unable to save progress. Please try again.');
 return x
}
function registerPage(){
 return `<section class="panel capture"><div class="tag">Free scorecard · 12 questions</div><h1>Where are you losing <em>potential clients?</em></h1><p>Enter your details to start. We’ll save each answer so you can pause and pick up where you left off.</p>
 <form onsubmit="begin(event)" oninput="delete this.dataset.request">
 <label>First name<input name="name" autocomplete="given-name" maxlength="80" required></label>
 <label>Email address<input type="email" name="email" autocomplete="email" maxlength="140" required></label>
 <label class="optin"><input type="checkbox" name="remind"> If I leave early, email me up to three reminders over the next two days.</label>
 <label class="optin"><input type="checkbox" name="tips"> Send me occasional Client Engine tips from George Ogunbande. I can unsubscribe anytime.</label>

 <small>Both boxes are optional. George Ogunbande will store your contact details and scorecard progress. You can unsubscribe anytime. <a href="https://georgeogunbande.com/privacy" target="_blank" rel="noopener">Privacy policy</a> · <a href="mailto:info@georgeogunbande.com">Contact George</a></small>
 <div role="alert"></div><button class="cta">Start my free assessment</button><small>About 2 minutes · No credit card required</small></form>
 ${skip('scorecard','Back to the overview')}</section>`
}
function prefill(){
 if(!profile)return;
 for(const key of ['name','email']){
 const input=view.querySelector?.('input[name="'+key+'"]');
 if(input)input.value=profile[key]
 }
}
function loadAttempt(token,x){
 if(!attempt||attempt.token!==token||answers.join('')!==x.answers.join('')){viewed=null;save('viewedScore',null);for(let i=0;i<3;i++)save('done'+i,[])}
 answers=x.answers;step=answers.length;
 attempt={token,count:step,remind:x.remind,enabled:x.enabled,followup:x.followup??(attempt?.token===token&&attempt.followup)};
 save('attempt',attempt);save('answers',answers)
}
async function begin(e){
 e.preventDefault();const f=e.target,b=f.querySelector('button'),v=Object.fromEntries(new FormData(f));
 if(b.disabled)return;b.disabled=true;
 try{
 const x=await assessmentCall({action:'register',request:requestId(f),name:v.name,email:v.email,remind:!!v.remind,tips:!!v.tips,source:get('source','direct'),ads:pixelReady});
 profile={name:v.name,email:v.email};
 loadAttempt(x.token,x);track('Lead',x.eventID);track('ScorecardStarted');
 if(page==='quiz'||page==='register'){page='quiz';history.replaceState(null,'','#quiz');quiz();window.scrollTo(0,0)}
 }catch(err){f.querySelector('[role=alert]').textContent=err.message||'Please try again.'}
 finally{b.disabled=false}
}
async function restore(token,gen){
 view.innerHTML='<section class="panel" role="status">Loading your saved answers…</section>';
 try{
 const x=await assessmentCall({action:'resume',token});
 if(routeGeneration!==gen)return;
 if(attempt?.token!==token)profile=null;
 loadAttempt(token,x);
 if(step===12){location.hash='results';return}
 quiz()
 }catch(err){if(routeGeneration===gen)view.innerHTML='<section class="panel"><h2>We couldn’t open your scorecard.</h2><p>'+safe(err.message)+'</p>'+freshLinkForm()+skip('register','Start a new scorecard')+'</section>'}
}
function freshLinkForm(){
 return '<form class="capture" onsubmit="freshLink(event)"><label>Email address<input type="email" name="email" autocomplete="email" maxlength="140" required></label><button class="cta">Email me a new private link</button><div role="status"></div></form>'
}
async function freshLink(e){
 e.preventDefault();const f=e.target,b=f.querySelector('button'),out=f.querySelector('[role=status]');
 b.disabled=true;
 try{
  const x=await assessmentCall({action:'relink',email:f.elements.email.value});
  out.textContent=x.enabled?'If we have an unfinished scorecard for that address, a new link is on its way.':'Email delivery is off right now. Please contact info@georgeogunbande.com for a new link.'
 }catch(err){out.textContent=err.message}
 finally{b.disabled=false}
}
function recoveryTools(){
 return `<div class="resumeTools"><small>${answers.length===0?'Your private link works for 30 days.':'Progress saved · '+answers.length+' of 12 answered'}</small>
 <button class="line" onclick="copyProgress()">Copy private resume link</button>
 <div id="copyStatus" role="status"></div>
 ${attempt?.remind?'<small id="reminderState">'+(attempt.enabled?'Reminder emails requested.':'Email delivery is off. Save your private link to return.')+' <button onclick="stopReminders()">Turn off reminders</button></small>':''}
 </div>`
}
async function copyProgress(){
 const url=location.origin+'/scorecard#resume-'+attempt.token;
 try{await navigator.clipboard.writeText(url);$('copyStatus').textContent='Copied. Keep this link private.'}
 catch{$('copyStatus').innerHTML='<label>Copy this private link<input readonly onclick="this.select()" value="'+safe(url)+'"></label>'}
}
async function stopReminders(stop){
 let el=$('reminderState');
 try{
 const r=await assessmentCall(stop?{action:'stop',stop}:{action:'optout',token:attempt.token});
 if(!stop){attempt.remind=false;save('attempt',attempt)}
 el.textContent=r.cancelled?'Scorecard reminders are off.':'Your preference was saved. Please contact info@georgeogunbande.com to verify cancellation.'
 }catch{el.textContent='Unable to confirm. Please contact info@georgeogunbande.com.'}
}
function unsubscribePage(key){
 view.innerHTML='<section class="panel"><h1>Stop scorecard reminders?</h1><p>Your saved answers will still be available.</p><div id="reminderState" role="status"><button class="cta">Stop reminders</button></div></section>';
 $('reminderState').querySelector('button').onclick=()=>stopReminders(key)
}
async function answer(i){
 if(!attempt||page!=='quiz')return;
 const token=attempt.token,gen=routeGeneration,idx=step;
 const buttons=view.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 const msg=$('saveState');msg.textContent='Saving…';
 try{
 const x=await assessmentCall({action:'answer',token,index:idx,value:i});
 if(attempt.token!==token)return;
 loadAttempt(token,x);
 if(routeGeneration!==gen)return;
 if(answers.length===12){track('ScorecardCompleted');location.hash='results';return}
 step=idx+1;quiz();window.scrollTo(0,0)
 }catch(err){msg.textContent='Couldn’t confirm this answer. '+err.message;buttons.forEach(b=>b.disabled=false)}
}
function back(){if(step){step--;quiz()}else location.hash='scorecard'}
function scores(){return names.map((_,i)=>answers.slice(4*i,4*i+4).reduce((a,b)=>a+b,0))}
const diagnoses=[
 ['Where will your <em>next client</em> come from?', 'Attracting clients was your lowest score.'],
 ['Interested prospects may be <em>slipping away.</em>', 'Follow-up was your lowest score.'],
 ['Could more clients <em>come back?</em>', 'Keeping clients was your lowest score.'],
];
const evidence=[
 ['You’re unsure where new clients would come from if referrals stopped.','You’d need to find a new source of enquiries if referrals slowed down.'],
 ['Your marketing efforts are spread across several places.','You show up in one or two places, but only occasionally.'],
 ['A new prospect has to buy before they can try working with you.','You have an easy first step, but prospects may struggle to find it.'],
 ['People have to call or message you to get started.','People need several exchanges with you before they can get started.'],
 ['When you’re busy, new messages can go unanswered.','New messages wait until later in the day when you’re busy.'],
 ['A new enquiry usually waits until the next day or longer for a reply.','People typically wait a few hours to hear back.'],
 ['When someone goes quiet after a quote, you leave the next move to them.','After sending a quote, you follow up once if you remember.'],
 ['You rely on memory to keep track of follow-ups.','Your follow-up list can fall out of date.'],
 ['Clients leave without arranging a next visit or project.','You arrange the next visit only when it comes up.'],
 ['You rarely check in after the work is done.','You check in occasionally, without a set date.'],
 ['You may miss the moment when a regular client stops coming back.','You notice when a regular client goes quiet but rarely reach out.'],
 ['You don’t ask satisfied clients for reviews or referrals.','You ask for reviews or referrals when you remember.']
];
function followupOffer(){
 if(!attempt||attempt.count!==12)return '';
 if(attempt.followup)return '<p class="followup" role="status">You’ve asked for follow-up emails. You can unsubscribe from any of them.</p>';
 return '<form class="followup capture" onsubmit="askFollowup(event)"><label class="optin"><input type="checkbox" name="followup" required> Email me my results and follow-up ideas from George Ogunbande over the next week. I can unsubscribe anytime.</label><button class="line">Send me the follow-up emails</button><div role="status"></div></form>'
}
async function askFollowup(e){
 e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;
 try{
  await assessmentCall({action:'followup',token:attempt.token});
  attempt.followup=true;save('attempt',attempt);f.outerHTML=followupOffer()
 }catch(err){f.querySelector('[role=status]').textContent=err.message;b.disabled=false}
}
function results(){
 const v=scores(),low=Math.min(...v),ties=names.filter((_,i)=>v[i]===low),high=low>=7;
 const mode=v.lastIndexOf(low);
 const total=v.reduce((a,b)=>a+b,0),pct=Math.round(total*100/24);
 const [title,reason]=diagnoses[mode];
 const offset=4*mode, group=answers.slice(offset,offset+4),weak=group.indexOf(Math.min(...group));
 const clue=evidence[offset+weak][group[weak]];
 const message=high?'Compare your scores with the enquiries that turned into paid work last month. Where did the others stop?':clue;
 const lead=high?'Your answers suggest you have consistent routines for attracting and keeping clients.':(ties.length>1?'Several areas share your lowest score. Here’s one example from your answers.':reason);
view.innerHTML=`<div class="inner review"><div><div class="tag">Your Client Engine score · ${pct}/100</div><h2>${high?'All three areas <em>look strong.</em>':title}</h2><p class="diagnosis">${lead}</p><p>${message}</p><p>In a free 30-minute session, George will review your results with you, look at your recent enquiries and help you choose three actions for the next 30 days.</p><div class="links">${btn('apply-free','Apply for my free session')}</div>${followupOffer()}</div><div class="report"><div class="paper"><div class="row">CLIENT ENGINE <span>${total} / 24 POINTS</span></div><h3>Your scorecard</h3>${v.map((x,i)=>'<div class="score '+(!high&&x===low?'prior':'')+'">'+names[i]+'<strong>'+x+'/8</strong><div class="bar"><div style="width:'+x*12.5+'%"></div></div></div>').join('')}</div><div class="note">${high?'Keep testing':names[mode]+' first'}</div></div></div>`;viewed=answers.join('');save('viewedScore',viewed)}



function accelerator(){return hero('Client Engine Accelerator · Private advisory','Bring your last five enquiries. <em>Build a follow-up process with me.</em>','Over six weeks, we’ll trace where those conversations stopped, write your replies and test the process with real prospects and past clients.',apply,'','<div class="price"><b>$1,997</b><span>CAD · Founding-client fee<br>Six weeks · Three private sessions</span></div>')+trio('Your six-week roadmap','What we’ll <em>build together.</em>',[
['WEEKS 1–2','Capture every lead','In session one, we audit your last five enquiries. You set up a lead tracker with a named owner, response time and next step.'],
['WEEKS 3–4','Follow through','In session two, we refine your proposal follow-up. You test the messages and set check-in dates for previous clients.'],
['WEEKS 5–6','Measure progress','Compare response times, bookings and returning clients. In session three, we agree on your next 90 days.']])+
 '<section class="ledger inner"><div class="tag">Inside a working session · Example</div><h2>What would you send <em>after the quote?</em></h2><p>Suppose a client needs a new website before a September launch. Instead of sending another “just checking in”, we’d build the follow-up around their deadline.</p><div><span>Before sending</span><span>Agree on a decision date with the buyer.</span><span>Proposal tracker</span></div><div><span>On that date</span><span>“Is September still the target? If it is, could we review the two launch options on Thursday?”</span><span>Follow-up template</span></div><div><span>After the reply</span><span>Record the decision and put the next action on someone’s calendar.</span><span>Weekly review</span></div></section>'+
 trio('What you take away','Keep using it <em>after week six.</em>',[
 ['01 · CLIENT JOURNEY','A map of your process','See where each enquiry came from, who owns it and which step needs attention.'],
 ['02 · MESSAGES','Replies in your voice','Adapt the follow-up and rebooking messages we write together for your next conversation.'],
 ['03 · MEASUREMENT','A 90-day roadmap','Use your tracking sheet to review enquiries, bookings and repeat business each week.']])+bio+band('One clear investment. <em>CAD $1,997.</em>','Includes three private 60-minute sessions, a personalized audit, response and retention templates, automation recommendations, a tracking sheet and your 90-day roadmap.',apply)+faq([['Who should apply?','Established coaches, consultants and service businesses already receiving enquiries, with time to implement changes between sessions.'],['Do you install software for me?','You implement with guidance. Custom installation, software fees, advertising, content production and ongoing management are outside this engagement.'],['Do I need a scorecard first?','No. You can apply directly. If you already completed the scorecard in this browser, your scores accompany the application.'],['What happens after I apply?','George reviews fit before inviting applicants to a conversation. Applying is free. Scope, payment and scheduling are agreed before work begins. Sales and revenue are not guaranteed.']])}
function workshop(){return hero('Free live workshop · 2 hours on Zoom','What happened to the people who <em>asked for a quote?</em>','Bring one enquiry that went quiet. Leave with a first response, a follow-up message and a reason to reconnect with past clients.',wait,'<small>Date to be announced · No payment required</small>')+trio('Your working session','Bring a real example. <em>Leave with a draft.</em>',[['00–30 MIN','Trace the enquiry','Map what happened from the first DM to the last reply. Identify where the next step became unclear.'],['30–85 MIN','Write the follow-up','Draft a first response and a short sequence that invites a decision without pushing for one.'],['85–120 MIN','Reconnect','Write a check-in for a past client and choose a metric to track over the next seven days.']])+bio+band('Want the next date?','Join the waitlist for a workshop invitation. You can attend without purchasing another program.',wait)}
function breakthrough(){
 const cta=btn('apply-free','Apply for my complimentary session');
 return hero('Client Growth Breakthrough Session','What’s stopping you from <em>getting clients consistently?</em>','Join George Ogunbande for a complimentary 30-minute session. We’ll pinpoint where you’re losing opportunities and choose three practical actions for the next 30 days.',cta,'<small>30 minutes · No obligation · By application</small>').replace('class="hero"','class="hero session"').replace('Reserved for George’s video','George Ogunbande')+
 trio('Your 30 minutes with George','What we’ll <em>work through together</em>',[
 ['0–10 MIN','Review your results','Bring your scorecard if you have one. We’ll look at how people find you, what happens after they enquire and why clients come back.'],
 ['10–20 MIN','Find the biggest gap','Are too few people reaching out? Do quotes go unanswered? Are past clients drifting away? We’ll focus on the issue that matters most to your business.'],
 ['20–30 MIN','Choose three actions','We’ll agree on three changes you can make in the next 30 days. If you want help putting them in place, we can discuss whether the six-week Accelerator at CAD $1,997 fits your goals.']
 ],cta)
}
function field(key,label,opts){return '<label>'+label+(opts?'<select required name="'+key+'"><option value="">Choose one</option>'+opts.split('|').map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input required maxlength="140" name="'+key+'" type="'+(key==='email'?'email':'text')+'">')+'</label>'}
const formTitles={save:'Save your scorecard',waitlist:'Join the workshop waitlist',apply:'Apply for the Accelerator','apply-free':'Apply for a free session',vip:'Join the Growth Lab interest list'}
function form(k){let app=k.startsWith('apply');return '<section class="panel"><div class="tag">The Client Engine</div><h1>'+formTitles[k]+'</h1><p>'+({save:'Your scores are ready. Save a copy with your contact details for a future review with George, or go straight to your results.',waitlist:'We’ll use your email to contact you when a date is confirmed. This does not reserve a seat.',apply:'Six weeks of guided implementation for CAD $1,997. No payment is taken here.','apply-free':'Tell George a little about your business so he can see whether a free 30-minute session is a good fit. No purchase is required.',vip:'Proposed price CAD $97. No payment or reservation is required to express interest.'})[k]+'</p><form onsubmit="send(event)" oninput="delete this.dataset.request">'+field('name','Your name')+field('email','Email address')+field('type','Business type','Coach|Consultant|Agency|Trades or home services|Clinic or wellness|Salon or studio|Other')+(app?'<fieldset class="fit"><legend>About your business</legend>'+intake.map(([k,label,opts],i)=>(i===3?'</fieldset><fieldset class="fit"><legend>Working together</legend>':'')+field(k,label,opts.join('|'))).join('')+'<label>What would you like to change in the next 90 days?<textarea name="goal" maxlength="700" required></textarea></label></fieldset><small>Your answers help us decide whether to offer a booking, review your application or recommend free resources.</small>':'')+((app||k==='save')?'<label class="optin"><input type="checkbox" name="mail"> Send me occasional Client Engine tips from George Ogunbande. I can unsubscribe anytime.</label>':'')+(k==='apply-free'?'<label class="optin"><input type="checkbox" name="after"> After my session, email me about putting the plan to work and the Accelerator. I can unsubscribe anytime.</label>':'')+'<small>George Ogunbande will use these details to handle your request. If you’ve completed the assessment, your three scores are included. <a href="https://georgeogunbande.com/privacy">Privacy policy</a></small><div role="alert"></div><button class="cta">'+(app?'Send my application':k==='save'?'Show my results':k==='vip'?'Register interest':'Join the waitlist')+'</button></form>'+skip(k==='save'?'results':k==='waitlist'?'workshop':k==='vip'?'growth-lab':k==='apply'?'accelerator':seenResults()?'results':'breakthrough',k==='save'?'Skip and show my results':'Go back')+'</section>'}
async function send(e){e.preventDefault();const f=e.target,b=f.querySelector('button'),kind=page;b.disabled=true;try{let r=await fetch('/scorecard/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,request:requestId(f),...Object.fromEntries(new FormData(f)),ads:pixelReady,scores:kind==='save'||seenResults()?scores():null,source:get('source','direct')})});let info=await r.json();if(!r.ok||!info.ok)throw Error();responseData=info;track(info.event,info.eventID);receipt=kind;if(page===kind)location.hash=kind==='save'?'results':'confirmation'}catch{f.querySelector('[role=alert]').textContent='We couldn’t confirm your submission. Please try again or contact info@georgeogunbande.com.'}finally{b.disabled=false}}
function thanks(){if(!receipt)return '<div class="panel">No current submission. '+btn('scorecard','View the scorecard')+'</div>';if(responseData?.confirmed)return '<section class="panel"><div class="tag">Booking confirmed</div><h1>See you soon.</h1><p>Your 30-minute session is reserved for <strong>'+when(responseData.confirmed)+'</strong>. Save this time. George will coordinate meeting details by email.</p>'+btn('scorecard','Back to the scorecard')+'</section>';if(receipt.startsWith('apply'))return afterApply();return '<section class="panel"><h1>You’re on the list.</h1><p>We’ve saved your interest. No payment was taken.</p>'+btn('scorecard','Take the free scorecard')+'</section>'}
const hostSite='https://georgeogunbande.com';
function mainNav(current){
 const home=hostSite+'/',work=hostSite+'/work-with-me';
 const links=[['Home',home],['Client Engine','/client-engine'],['Books',hostSite+'/books'],['Speaking',hostSite+'/speaking'],['About',hostSite+'/about']];
 const list=links.map(([name,url])=>'<a href="'+url+'"'+(url==='/'+current?' aria-current="page"':'')+'>'+name+'</a>').join('');
 return `<a class="go-brand" href="${home}"><img src="/scorecard/logo.png" alt="" width="46" height="46"><span>George Ogunbande<small>Author · Speaker · Systems Builder</small></span></a>
 <nav class="go-links" aria-label="Main">${list}</nav>
 <a class="go-work" href="${work}">Work With Me <span aria-hidden="true">↗</span></a>
 <details class="go-menu" id="mobilemenu"><summary aria-label="Toggle main menu"><svg viewBox="0 0 24 24" aria-hidden="true" width="23" height="23"><path d="M2 6h20M2 12h20M2 18h20" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></summary><nav aria-label="Mobile">${list}<a href="${work}">Work With Me ↗</a></nav></details>`
}
function layoutFor(route){
 const full=route==='client-engine';
 $('publicHead').hidden=!full;
 $('publicHead').innerHTML=full?mainNav(route):'';
 $('publicFoot').hidden=!full;
 $('funnelHead').hidden=full;
 $('funnelFoot').hidden=full;
}
if(document.addEventListener){
 document.addEventListener('click',e=>{const menu=$('mobilemenu');if(menu?.open&&!menu.contains(e.target))menu.open=false});
 document.addEventListener('keydown',e=>{const menu=$('mobilemenu');if(e.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary').focus()}});
}
const routes={'client-engine':framework,dashboard:dashboard,scorecard,accelerator,workshop,breakthrough,confirmation:thanks,'growth-lab':()=>hero('Optional workshop upgrade · Interest list','Bring a draft. <em>Work on it live.</em>','A proposed 90-minute small-group session for workshop attendees. Bring your offer or a stalled proposal and work through your response, follow-up and next 30 days.',btn('vip','I’m interested'),skip('workshop','Keep the free workshop'),'<div class="price"><b>$97</b><span>CAD · Proposed price<br>No payment today</span></div>')+trio('The Growth Lab','What we’ll <em>work on.</em>',[['01','Offer review','Explain the outcome you deliver in one sentence.'],['02','Message practice','Draft your next response and use group feedback to refine it.'],['03','Action plan','Schedule the next four weeks of follow-ups.']]),onboarding:()=>'<div class="sheet"><div class="tag">After enrolment · Accelerator</div><h1>Prepare for <em>session one.</em></h1><p>Once your agreement and payment are confirmed, use your private invitation to schedule your kickoff. Leave client names and personal details out of your examples.</p>'+['Confirm your scope and session dates','Count enquiries, calls and sales from the past month','Choose five anonymized examples','Bring one proposal and one follow-up message','Choose a 90-day goal'].map((x,i)=>'<p><label><input type="checkbox" '+(get("prep"+i,false)?'checked':'')+' onchange="save(\'prep'+i+'\',this.checked)"> '+x+'</label></p>').join('')+'<a href="mailto:info@georgeogunbande.com">Contact George</a></div>',guide:()=>'<div class="sheet"><div class="tag">George Ogunbande · Private review</div><h1>Client Engine <em>page guide</em></h1>'+Object.entries({dashboard:'Owner dashboard','client-engine':'The method',scorecard:'Free scorecard',register:'Contact capture',results:'Your score and priority (complete the quiz first)',breakthrough:'Free call',accelerator:'Accelerator · CAD $1,997',workshop:'Free workshop waitlist','growth-lab':'Optional Growth Lab · Interest only',onboarding:'Client preparation checklist'}).map(([k,v])=>'<p>'+btn(k,v)+'</p>').join('')+'</div>'}
function route(){
 const gen=++routeGeneration;
 layoutFor(location.hash.slice(1)||(location.pathname||'/').slice(1));
 if(location.hash.startsWith('#stop-')){page='stop';const key=location.hash.slice(6);history.replaceState(null,'','#stop');unsubscribePage(key);return}
 if(location.hash.startsWith('#resume-')){page='quiz';const key=location.hash.slice(8);history.replaceState(null,'','#quiz');$('top').textContent='01 / Scorecard';restore(key,gen);return}
 if(location.hash.startsWith('#invite-')){invite(location.hash.slice(8));return}page=location.hash.slice(1)||({'/client-engine':'client-engine','/accelerator':'accelerator','/breakthrough':'breakthrough'}[location.pathname]||'scorecard');if(page==='save')page=answers.length===12?'results':'quiz';if(page==='plan')page='results';if(['save','results'].includes(page)&&answers.length!==12)page='scorecard';$('top').innerHTML='<div class="mini">'+({'client-engine':'The method',scorecard:'Free scorecard',register:'01 / Scorecard',quiz:'01 / Scorecard',save:'02 / Your results',results:'02 / Your score',breakthrough:'03 / Free session',confirmation:'04 / Confirmation',accelerator:'Six-week Accelerator',workshop:'Live workshop'}[page]||'George Ogunbande')+'</div>';document.title=page==='client-engine'?'The Client Engine | George Ogunbande':'Client Engine · '+(Object.hasOwn(formTitles,page)?formTitles[page]:page.replace('-',' '));if(page==='quiz'||page==='register'){if(page==='quiz'&&attempt?.token&&attempt.count<12)restore(attempt.token,gen);else{view.innerHTML=registerPage();if(page==='quiz')prefill()}}else if(page==='results'){results()}else if(Object.hasOwn(formTitles,page)){view.innerHTML=form(page);prefill()}else view.innerHTML=(Object.hasOwn(routes,page)?routes[page]:scorecard)();window.scrollTo({top:0,behavior:'instant'});}
let src=new URLSearchParams(location.search).get('utm_source');if(src)save('source',src.slice(0,70));window.onhashchange=route;route()
if(page==='client-engine'&&new URLSearchParams(location.search).get('view')==='funnel'){
 $('flowTitle').scrollIntoView({block:'start'})
}

if(typeof fetch==='function'&&page!=='dashboard'&&page!=='guide'&&page!=='stop')privacy().catch(()=>{});

if (document.querySelector) {
 let last,dispose;
 function player(){
  const v=document.querySelector('.film video');
  if(v===last)return;
  dispose?.();last=v;if(!v)return;
  const button=v.nextElementSibling,status=button.nextElementSibling,controller=new AbortController();
  let url,timer,loading=false;
  dispose=()=>{controller.abort();clearTimeout(timer);if(url)URL.revokeObjectURL(url)};
  function promptUser(text){button.textContent=text;button.hidden=false}
  function play(){v.play().catch(e=>{if(e.name==='NotAllowedError')promptUser('▶　Tap to play');else if(e.name!=='AbortError')backup()})}
  async function backup(){
   if(loading||controller.signal.aborted)return;
   if(url){status.textContent='Playback failed. Please reload.';return}
   loading=true;button.hidden=true;status.textContent='Loading video…';
   const at=v.currentTime;
   try{
    const pieces=[];
    for(let i=0;i<100;i++){
     const r=await fetch('/scorecard/film-part?part='+i+'&v=final2',{signal:controller.signal});
     if(!r.ok||!r.headers.get('content-type')?.includes('application/octet-stream'))throw Error();
     const part=await r.arrayBuffer();pieces.push(part);
     if(part.byteLength<524288)break;
    }
    if(controller.signal.aborted)return;
    url=URL.createObjectURL(new Blob(pieces,{type:'video/mp4'}));
    v.src=url;if(at)v.currentTime=at;
    status.textContent='';play()
   }catch{status.textContent='Check your connection and try again.';promptUser('Retry video')}
   finally{loading=false}
  }
  button.onclick=()=>{if(v.error||status.textContent)backup();else play()};
  v.onplay=()=>{button.hidden=true;clearTimeout(timer);if(!url)timer=setTimeout(backup,7000)};
  v.onplaying=()=>{clearTimeout(timer);button.hidden=true;status.textContent=''};
  v.onpause=()=>clearTimeout(timer);
  v.onended=()=>promptUser('▶　Play again');
  v.onerror=()=>{if(!v.currentTime&&!button.hidden)promptUser('▶　Load video');else backup()};
 }
 window.addEventListener('hashchange',player);player()
}
