/* The counter. COUNTER is the web address of tools/light-counter.js once it is running; while it is empty nothing is sent.
   Each opening and each sending adds 1. Only listed cities (or a time zone) and a random link code go out, never names. */
const LIGHTS=(()=>{
const COUNTER='';
const ID=/^[a-z0-9]{1,16}$/.test(ask_('id'))?ask_('id'):'';
const HOME=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
const listed=p=>{const t=tidy(p.trim());return PLACES.some(([,n])=>n.includes(t))?t:''};
async function count(d){if(!COUNTER)return;try{const r=await fetch(COUNTER,{method:'POST',body:JSON.stringify(d),keepalive:true}),n=(await r.json()).lights;if(n>0){$('#count').textContent=n===1?'The very first little light':`${n.toLocaleString('en-US')} little lights so far`;$('#count').hidden=false}}catch(e){}}
let opened=false;
$('#gate').addEventListener('submit',()=>{if(opened)return;opened=true;count({kind:'open',link:ID,to:listed(PLACE_)||HOME})});
return{count,ID,HOME,listed}})();
