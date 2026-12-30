const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const examples=[['After a proposal',$('#sample').textContent,$('#reason').textContent],['After a project','“Hi Amina, it’s been a month since your team started using the new booking page. Which questions are customers still asking at the front desk?”','Start with a change the client has already made. Their answer tells you where a follow-up might help.'],['First reply','“Hi Andre, I’d be happy to help with the workshop. What would you like your team to do differently the next morning?”','One clear question helps you understand the outcome before you suggest a format or price.']];
all('.tabs button').forEach((btn,i)=>btn.onclick=()=>{all('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b===btn));['#scenario','#sample','#reason'].forEach((id,j)=>$(id).textContent=examples[i][j])});
const dlg=$('#app'), form=$('#fitForm');
function stage(id){
 const section=$('#'+id);
 all('#app section').forEach(s=>{s.hidden=s!==section;s.querySelector('h2').removeAttribute('id')});
 const h=section.querySelector('h2');h.id='stageTitle';h.tabIndex=-1;
 $('#status').textContent={fit:'01 / 02 · Fit check',review:'02 / 02 · Enrolment',chat:'Complimentary session'}[id];
 $('.bar div').style.width=({fit:50,review:100}[id]||100)+'%';
 h.focus({preventScroll:true});dlg.scrollTop=0;
}
function openApp(){video.pause();dlg.showModal();stage('fit')}
all('.apply').forEach(b=>b.onclick=openApp);
$('#close').onclick=()=>dlg.close();
// Passes campaign tags (utm_source and so on) to Stripe, so each payment shows where the buyer came from.
const pay=new URL($('#checkout').href);
new URLSearchParams(location.search).forEach((v,k)=>{if(/^utm_(source|medium|campaign|term|content)$/.test(k))pay.searchParams.set(k,v)});
$('#checkout').href=pay.href;

all('[data-go]').forEach(b=>b.onclick=()=>stage(b.dataset.go));
form.onsubmit=e=>{
 e.preventDefault();
 const a=Object.fromEntries(new FormData(form));
 const why=a.type==='other'?'This programme focuses on coaches, consultants and service businesses. Let’s check whether the approach will work for yours.':a.clients!=='yes'?'The programme uses real client enquiries. If you’re still looking for your first client, we can discuss where to start.':a.time!=='yes'?'The programme needs about two hours each week. Let’s find a pace that works for you.':a.ready!=='full'?'It’s worth talking through the investment before deciding.':'';
 if(why){$('#why').textContent=why;stage('chat');return}
 stage('review');
};
const video=$('video'),play=$('.play');
play.onclick=()=>{if(video.paused)video.play().catch(()=>{play.textContent='Use video controls'});else video.pause()};
video.onplay=()=>play.textContent='Ⅱ  Pause overview';
video.onpause=()=>play.textContent='▶  Play overview';
video.onended=()=>play.textContent='↻  Replay overview';
dlg.addEventListener('toggle',()=>{if(dlg.open)video.pause()});
if(['#reserve','#apply'].includes(location.hash))openApp();
