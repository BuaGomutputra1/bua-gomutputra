/* The counter. COUNTER is the web address of tools/light-counter.js once it is running; while it is empty nothing is sent.
   Each opening and each sending adds 1. Only listed cities (or a time zone) and a random link code go out, never names. */
const LIGHTS=(()=>{
const COUNTER='';
const ID=/^[a-z0-9]{1,16}$/.test(ask_('id'))?ask_('id'):'';
const HOME=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
const listed=p=>{const t=tidy(p.trim());return PLACES.some(([,n])=>n.includes(t))?t:''};
/* Google Analytics: visits (page_view), pressing start (start_view) and sending (share). The names live after the # in the link, so Google is only ever given the plain address.
   Runs on the real site only, and waits until the page has loaded so the drawing comes first. */
const GA='G-Q0GW7BRV1N',PLAIN=location.origin+location.pathname;
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
const tell=n=>{if(LIVE)gtag('event',n)};
const LIVE=location.hostname==='nalinrampai.com';
if(LIVE){for(const f of document.forms)f.action=PLAIN; /* Google's form tracking reports a form's address, which would otherwise be the whole link, names included */
gtag('js',new Date());
gtag('config',GA,{page_location:PLAIN,page_title:'New Year 2027',allow_google_signals:false,allow_ad_personalization_signals:false});
const add=()=>{const t=document.createElement('script');t.async=true;t.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.append(t)};
document.readyState==='complete'?add():addEventListener('load',add)}
async function count(d){tell(d.kind==='send'?'share':'start_view');if(!COUNTER)return;try{const r=await fetch(COUNTER,{method:'POST',body:JSON.stringify(d),keepalive:true}),n=(await r.json()).lights;if(n>0){$('#count').textContent=n===1?'The very first little light':`${n.toLocaleString('en-US')} little lights so far`;$('#count').hidden=false}}catch(e){}}
let opened=false;
$('#gate').addEventListener('submit',()=>{if(opened)return;opened=true;count({kind:'open',link:ID,to:listed(PLACE_)||HOME})});
return{count,ID,HOME,listed}})();
