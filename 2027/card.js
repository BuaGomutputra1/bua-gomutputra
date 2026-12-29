/* The card people color in for whoever sent them the story. It leaves through their own share menu; nothing is stored. */
let cardOpen=false;
{const box=$('#card'),pc=$('#paper'),x=pc.getContext('2d'),say=$('#say'),tip=$('#tip'),send=$('#send'),PW=1000,PH=1180;
let strokes=[],now=null,key='coral';
/* the friend's house from the last scene, still blank, for them to color in. Drawn around (0,0), then moved onto the paper */
const LINES=['M-370 -500 L0 -780 L370 -500 L340 -476 H-340Z','M-300 -476 V130 M300 -476 V130','M150 -668 V-750 M204 -627 V-750 M141 -784 H213 V-750 H141Z',
 ...[0,1,2,3].map(j=>{const w=310-j*76,n=Math.round(w/24);return`M${-n*22} ${-520-j*56} `+Array.from({length:n},()=>'q22 20 44 0').join(' ')}),
 'M-150 -350 H150 V40 H-150Z M0 -350 V40 M-150 -155 H150','M-86 -350 C-100 -200 -120 -80 -150 -20 M86 -350 C100 -200 120 -80 150 -20','M-182 40 H182 V64 H-182Z',
 'M24 40 C12 -6 40 -46 72 -46 C108 -40 122 6 118 40','M118 32 Q166 38 160 -14','M36 -66 L36 -118 L58 -100 H84 L106 -118 V-66 C104 -37 38 -37 36 -66Z','M58 -74 v7 M84 -74 v7 M66 -58 q5 6 10 0',
 'M330 -700 C290 -694 268 -660 276 -626 C284 -594 316 -580 346 -590 C312 -600 298 -626 302 -652 C306 -676 316 -690 330 -700Z',
 'M-560 132 C-400 120 -200 140 0 130 S400 122 560 134','M-290 -400 h34 v16 M-250 -300 h34 v16 M-286 -120 h34 v16 M-230 20 h34 v16 M200 -420 h34 v16 M238 -250 h34 v16 M196 -60 h34 v16',
 ...[-440,-400,-360,350,395,440].map((x,i)=>`M${x} 128 V${92-i%3*8} M${x-11} ${84-i%3*8} a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0`),
 'M-420 -560 v28 M-433 -553 l26 14 M-433 -539 l26 -14','M-470 -330 v28 M-483 -323 l26 14 M-483 -309 l26 -14','M450 -380 v28 M437 -373 l26 14 M437 -359 l26 -14'];
const crayon=(k,f)=>{const o=v;v=0;x.strokeStyle=pat(k,28);v=o;x.lineWidth=30;x.lineCap=x.lineJoin='round';x.beginPath();f();x.stroke()};
const seg_=(s,i)=>{const p=s.p,a=p[Math.max(0,i-1)],b=p[i];crayon(s.k,()=>{x.moveTo(a[0],a[1]);x.lineTo(b[0]+.1,b[1])})};
const parts=w=>window.Intl&&Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'word'}).segment(w)].map(q=>q.segment):w.split(/(?<=\s)/);
function words(){const w=say.value.trim();if(!w)return;const lh=/[\u0E00-\u0E7F]/.test(w)?1.45:1.12;let px=84,rows;do{x.font=`700 ${px}px Gaegu,Mali,"Comic Neue",cursive`;rows=[''];
  /* break between words, in Thai and Chinese too */
  for(const q of parts(w)){const r=rows[rows.length-1];if(r&&x.measureText((r+q).trimEnd()).width>860)rows.push(q.trimStart());else rows[rows.length-1]=r+q}
  rows=rows.flatMap(r=>{const o=[];let l='';for(const ch of r.trimEnd()){if(x.measureText(l+ch).width>860){o.push(l);l=''}l+=ch}return[...o,l]});px-=4}while(rows.length*(px+4)*lh>262&&px>34);
 x.fillStyle='oklch(.3 .055 262)';x.textAlign='center';x.textBaseline='top';rows.forEach((r,i)=>x.fillText(r,PW/2,52+i*(px+4)*lh))}
function redraw(){$('#hold').hidden=true;pc.hidden=false;x.setTransform(pc.width/PW,0,0,pc.width/PW,0,0);x.fillStyle='oklch(.975 .012 88)';x.fillRect(0,0,PW,PH);for(const s of strokes)for(let i=0;i<s.p.length;i++)seg_(s,i);
 const o=v;v=0;x.save();x.translate(PW/2,935);x.scale(.78,.78);x.strokeStyle='oklch(.36 .04 262)';x.lineWidth=5;x.lineCap=x.lineJoin='round';for(const d of LINES)x.stroke(shaky(d,2));x.restore();v=o;words();$('#undo').disabled=!strokes.length}
const at_=e=>{const r=pc.getBoundingClientRect();return[(e.clientX-r.left)/r.width*PW,(e.clientY-r.top)/r.height*PH]};
pc.addEventListener('pointerdown',e=>{if(now||e.button)return;e.preventDefault();tip.textContent='';try{pc.setPointerCapture(e.pointerId)}catch(_){}now={k:key,p:[at_(e)],id:e.pointerId};strokes.push(now);seg_(now,0)});
pc.addEventListener('pointermove',e=>{if(!now||e.pointerId!==now.id)return;for(const q of(e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){const p=at_(q),l=now.p[now.p.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<5)continue;now.p.push(p);seg_(now,now.p.length-1)}});
for(const n of['pointerup','pointercancel'])pc.addEventListener(n,e=>{if(now&&e.pointerId===now.id){now=null;redraw()}});
for(const[k,name]of[['coral','Orange'],['yellow','Yellow'],['green','Green'],['blue','Blue'],['pink','Pink'],['navy','Navy']]){const b=document.createElement('button'),[l,c_,h]=BOX[k];b.type='button';b.setAttribute('aria-label',name+' crayon');b.setAttribute('aria-pressed',k===key);b.innerHTML='<i></i>';b.firstChild.style.background=`oklch(${l} ${c_} ${h})`;b.onclick=()=>{key=k;for(const q of $('#box').children)q.setAttribute('aria-pressed',q===b)};$('#box').append(b)}
say.oninput=()=>{tip.textContent='';redraw()};$('#undo').onclick=()=>{strokes.pop();redraw()};
$('#make').onclick=()=>{cardOpen=true;tip.textContent='';box.showModal();redraw();document.fonts?.ready.then(redraw)};
$('#shut').onclick=()=>box.close();box.addEventListener('close',()=>{cardOpen=false;now=null});
const ready=()=>{if(strokes.length||say.value.trim()){redraw();return new Promise(r=>pc.toBlob(r,'image/png'))}tip.textContent='Draw or write something first.';return null};
const fname=()=>FROM?`A card for ${FROM.replace(/[^\p{L}\p{M}\p{N} ]/gu,'')}.png`:'New Year card.png';
$('#cardt').textContent=FROM?`A card for ${FROM}`:'Your card';send.textContent=FROM?`Send it to ${FROM}`:'Send it';
send.onclick=async()=>{const p=ready();if(!p)return;const blob=await p;
 const file=new File([blob],fname(),{type:'image/png'});
 if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});tip.textContent='Thank you!'}catch(e){if(e.name!=='AbortError')save(blob,1)}}else save(blob,1)};
$('#keep').onclick=async()=>{const p=ready();if(p)save(await p)};
/* the browsers inside LINE, Messenger and Instagram cannot save files, so show the picture to press and hold */
const INAPP=/\bLine\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent),hold=$('#hold'),unhold=()=>{hold.hidden=true;pc.hidden=false};
$('#box').addEventListener('click',unhold);
function save(blob,sendIt){if(INAPP){hold.src=pc.toDataURL('image/png');hold.hidden=false;pc.hidden=true;tip.textContent=sendIt?`Press and hold the picture, then send it to ${FROM||'someone'}.`:'Press and hold the picture to save it.';return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);tip.textContent=sendIt?`Your card is saved. Send it to ${FROM||'someone'} in any chat.`:'Saved. This one is yours.'}
}
