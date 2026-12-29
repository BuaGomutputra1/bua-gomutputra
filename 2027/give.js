/* "Send it to friends": makes one link for lots of friends, or a personal one for a single friend, and hands it to LINE, WhatsApp, Messenger or the phone's own share menu.
   The names live only inside the link. */
{const{count,ID,HOME,listed}=LIGHTS;const box=$('#give'),a=$('#g1'),b=$('#g2'),c_=$('#g3'),d_=$('#g4'),tip=$('#gtip'),raw=$('#glink'),back=$('#gback');
const PHONE=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent));
let id='',sent=0,many=true;
const pick=m=>{many=m;$('#gmany').setAttribute('aria-pressed',m);$('#gone').setAttribute('aria-pressed',!m);$('#gthem').hidden=m;$('#ghow').hidden=!m;tip.textContent='';raw.hidden=true};
$('#gmany').onclick=()=>pick(true);$('#gone').onclick=()=>pick(false);
const url=()=>{const p=new URLSearchParams({from:a.value.trim()});if(!many){p.set('to',b.value.trim());if(c_.value.trim())p.set('city',c_.value.trim())}p.set('z',ahead(zoneOf(d_.value)));p.set('n',CHAIN+1);id=Math.random().toString(36).slice(2,10);p.set('id',id);return location.origin+location.pathname+'#'+p.toString().replace(/\+/g,'%20')};
const hello=()=>many?'Midnight is looking for you.':`${b.value.trim()}, midnight is looking for you.`;
const ok=()=>{raw.hidden=true;for(const[f,t]of many?[[a,'Add your name first.']]:[[a,'Add your name first.'],[b,'Who is it for?']])if(!f.value.trim()){tip.textContent=t;f.focus();return false}return true};
/* count it, then clear the friend's boxes so the next one is quick */
const done=t=>{count({kind:'send',link:id,parent:ID,from:listed(d_.value)||HOME,to:many?'':listed(c_.value)});if(many){tip.textContent=t+' Try another app too?';document.activeElement?.blur();return}sent++;tip.textContent=t+(sent>1?` That's ${sent} lights from you.`:'')+" Who's next?";b.value=c_.value='';document.activeElement?.blur()};
async function copy(u){try{await navigator.clipboard.writeText(u);return true}catch(e){raw.hidden=false;raw.value=u;raw.focus();raw.select();raw.setSelectionRange(0,u.length);let y=false;try{y=document.execCommand('copy')}catch(_){}if(y){raw.hidden=true;raw.blur()}return y}}
const go=u=>PHONE?location.href=u:window.open(u,'_blank','noopener');
const APPS={gline:u=>'https://line.me/R/share?text='+encodeURIComponent(hello()+' '+u),gwa:u=>'https://wa.me/?text='+encodeURIComponent(hello()+' '+u)};
for(const k in APPS)$('#'+k).onclick=()=>{if(!ok())return;const u=url();go(APPS[k](u));done('Off it goes!')};
/* Messenger only accepts the link, and only on phones. The link is copied too, in case the app does not open. */
$('#gfb').hidden=!PHONE;
$('#gfb').onclick=()=>{if(!ok())return;const u=url(),c=copy(u);go('fb-messenger://share/?link='+encodeURIComponent(u));done('Off it goes!');
 setTimeout(async()=>{if(!document.hidden&&await c)tip.textContent="If Messenger didn't open, paste the link there. It's copied."},1800)};
$('#gcopy').onclick=async()=>{if(!ok())return;const y=await copy(url());done(y?'Link copied.':'Copy the link above.')};
$('#gmore').hidden=!navigator.share;
$('#gmore').onclick=async()=>{if(!ok())return;const u=url();try{await navigator.share({text:hello(),url:u});done('Off it goes!')}catch(e){if(e.name!=='AbortError'){const y=await copy(u);done(y?'Link copied.':'Copy the link above.')}}};
if(FROM){back.textContent=`Send one back to ${FROM}`;back.hidden=false;back.onclick=()=>{pick(false);b.value=FROM;c_.value='';tip.textContent='';if(!a.value.trim())a.focus()}}
$('#pass').onclick=()=>{if(!a.value)a.value=NAME;if(!d_.value)d_.value=PLACE_;tip.textContent='';raw.hidden=true;cardOpen=true;box.showModal();if(!a.value)a.focus();else document.activeElement?.blur()};
$('#shut2').onclick=()=>box.close();box.addEventListener('close',()=>cardOpen=false);
for(const f of[a,b,c_,d_])f.oninput=()=>{tip.textContent='';raw.hidden=true};
box.querySelector('form').onsubmit=e=>{e.preventDefault();document.activeElement?.blur()};
}
