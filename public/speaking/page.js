const toggle=document.querySelector('#menu'), nav=document.querySelector('nav');
function show(open){toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)}
toggle.onclick=()=>show(!nav.classList.contains('open'));
nav.onclick=()=>show(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){show(false);toggle.focus()}});
document.querySelector('#copy').onclick=async()=>{
const bio=document.querySelector('#bio'),status=document.querySelector('small');
try{await navigator.clipboard.writeText(bio.textContent);status.textContent='Bio copied.'}
catch{const range=document.createRange();range.selectNodeContents(bio);getSelection().removeAllRanges();getSelection().addRange(range);status.textContent='Bio selected. Use Copy on your device.'}
};
// Counts the visit for Admin > Traffic, only if the visitor has already allowed analytics cookies on the site.
if(/(?:^|; )gx_consent=a1/.test(document.cookie))fetch('/api/t',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({path:'/speaking',referrer:document.referrer,search:location.search})}).catch(()=>{});
