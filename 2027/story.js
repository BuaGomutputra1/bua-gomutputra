'use strict';
/* Midnight finds you, crayon version. Each place is a pencil sketch until the light colors it in. Every frame is worked out from one clock, t, in seconds.
   Easy things to change: STOPS (how long each place lasts), captions(), WAY (where the light goes), SOUND_FILES. */
const $=s=>document.querySelector(s), cv=$('#c');
const q=new URLSearchParams(location.search);
/* A sent link looks like #from=Jo&to=Maya&city=Tokyo&z=420 (z: minutes ahead of UTC where Jo is).
   The part after # never leaves the browser, so names are not sent to the server. */
const link=new URLSearchParams(location.hash.slice(1)),ask_=n=>(link.get(n)??q.get(n)??'').trim();
const FROM=ask_('from').slice(0,32),ZONE=/^-?\d{1,3}$/.test(ask_('z'))&&Math.abs(+ask_('z'))<=840?+ask_('z'):null;
/* how many people have passed this light along so far */
const CHAIN=/^\d{1,4}$/.test(ask_('n'))?+ask_('n'):FROM?1:0;
let NAME=ask_('to').slice(0,32), PLACE_='';
let CITY='';
function who(name,place){NAME=name.trim().slice(0,32);PLACE_=place.trim()&&tidy(place.trim().slice(0,40));const p=plain(PLACE_);CITY='';
 /* friends in one of the story's own cities get a hello there */
 const own={taipei:['taipei'],bangkok:['bangkok','กรุงเทพ','กรุงเทพฯ'],london:['london'],newyork:['new york','new york city','nyc','brooklyn'],la:['los angeles','la','santa monica']};for(const c_ in own)if(own[c_].some(n=>plain(n)===p||plain(n)===plain(PLACE_.split(',')[0])))CITY=c_;
 $('#end h1').textContent=NAME?`Happy New Year, ${NAME}!`:'Happy New Year!';const w=FROM&&ZONE!==null?apart(PLACE_,ZONE,FROM):'';$('.when').textContent=w;$('.when').hidden=!w}
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, seg=(t,a,b)=>cl((t-a)/(b-a)), mix=(a,b,u)=>a+(b-a)*u;
const io=u=>u*u*(3-2*u), out=u=>1-(1-u)**3;
const rnd=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const ok=(l,ch,h,a=1)=>`oklch(${l.toFixed(3)} ${ch.toFixed(3)} ${h.toFixed(1)} / ${a.toFixed(3)})`;
const CREAM='oklch(.96 .025 90)', INK='oklch(.2 .04 265)', WARM='oklch(.88 .13 85)', GOLD='oklch(.87 .15 82)';
const COL={kiribati:'oklch(.84 .11 190)',taipei:'oklch(.74 .16 28)',bangkok:'oklch(.86 .15 88)',london:'oklch(.8 .11 185)',newyork:'oklch(.85 .08 230)',la:'oklch(.79 .15 55)',window:'oklch(.9 .1 90)'};
const PAL=['oklch(.84 .11 190)','oklch(.74 .16 28)','oklch(.86 .15 88)','oklch(.8 .12 0)','oklch(.86 .15 135)','oklch(.79 .15 55)'];
const SKIN=['oklch(.86 .05 70)','oklch(.77 .075 60)','oklch(.58 .08 50)','oklch(.69 .08 55)'];

/* ---------- timeline: place, seconds there, seconds to the next, which way the trip leans ---------- */
const STOPS=[['kiribati',5,1.7,-1],['taipei',6.6,1.7,1],['bangkok',8,1.8,-.6],['london',6.5,1.7,-.3],['newyork',6.5,1.7,.9],['la',5.6,1.7,.35],['window',6.2,0,0]];
const T={},N_=STOPS.length,K_=STOPS.map(s=>s[0]);
{let t=0;for(const[k,dw,tr]of STOPS){T[k]=[t,t+dw];t=T[k][1]+tr}
 T.catch=T.bangkok[0]+3.3;T.send=T.bangkok[0]+6.2;T.knock=T.window[0]+1.9;T.glow=T.window[0]+3.4;T.globe=T.window[1];T.text=T.globe+2.2;T.foot=T.text+5.6}

/* ---------- where the light goes, and why. [seconds after arriving, x, y] ---------- */
const WAY={
 kiribati:[[0,-250,-30],[.8,-190,-70],[1.5,-90,-20],[2.1,-62,52],[2.5,-62,56],[3,10,-60],[3.7,130,-150],[4.3,110,-270],[5,230,-360],[6.7,470,-720]],
 taipei:[[-1.7,-560,480],[0,-340,60],[.8,-290,-90],[1.5,-196,-150],[1.9,-192,-140],[2.5,-30,-210],[3,215,-280],[3.5,60,-390],[4,190,-500],[4.5,130,-706],[4.8,130,-712],[5.6,260,-560],[6.6,310,-300],[8.3,560,120]],
 bangkok:[[-1.8,-620,-700],[0,-400,-500],[.8,-190,-470],[1.5,-300,-330],[2.2,-90,-290],[2.8,110,-225],[3.3,212,-92],[6.2,212,-92],[6.7,250,-190],[7.2,330,-330],[7.6,250,-440],[8,310,-560],[9.8,560,-760]],
 london:[[-1.7,-600,-460],[0,-370,-260],[.7,-300,-84],[1.1,-225,-190],[1.5,-150,-92],[1.9,-75,-190],[2.3,0,-84],[2.7,70,-170],[3.1,150,-92],[3.6,232,-60],[4,208,36],[4.6,206,38],[5.1,300,-180],[5.6,250,-480],[5.8,250,-486],[6.5,330,-580],[8.2,600,-600]],
 newyork:[[-1.7,-560,-760],[0,-370,-540],[.8,-220,-400],[1.5,-300,-270],[2.1,-190,-160],[2.5,-184,-66],[3.4,-184,-66],[3.9,-20,-270],[4.4,190,-612],[5.3,190,-450],[5.6,210,-500],[6.5,340,-430],[8.2,620,-40]],
 la:[[-1.7,-600,-380],[0,-370,-60],[.6,-312,98],[1,-300,100],[1.6,-200,-30],[2.2,-250,-150],[2.9,-60,-60],[3.5,60,-20],[4.2,190,-140],[4.7,120,-250],[5.6,310,-340],[7.3,560,-60]],
 window:[[-1.7,-580,-260],[0,-390,60],[.6,-310,120],[1.1,-270,30],[1.9,-176,-150],[3.4,-176,-150],[4,-90,-270],[4.6,0,-170],[6.2,0,-170]]};
function way(k,tau){const w=WAY[k];const x=T[k][1]-T[k][0],d=STOPS[K_.indexOf(k)][1];if(CITY===k&&tau>d*.6)tau=tau>x?tau-(x-d):mix(d*.6,d,seg(tau,d*.6,x));
 if(tau<=w[0][0])return[w[0][1],w[0][2]];const n=w.length;if(tau>=w[n-1][0])return[w[n-1][1],w[n-1][2]];let i=0;while(tau>w[i+1][0])i++;
 const a=w[i],b=w[i+1],p=w[i-1]||a,r=w[i+2]||b,h=b[0]-a[0],u=(tau-a[0])/h,same=(x,y)=>x[1]===y[1]&&x[2]===y[2];
 return[1,2].map(j=>{const m0=same(a,b)||same(p,a)?0:(b[j]-p[j])/(b[0]-p[0]||1)*h,m1=same(a,b)||same(b,r)?0:(r[j]-a[j])/(r[0]-a[0]||1)*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[j]+(u3-u2)*m1})}


function caption(t){const hi=(k,s)=>CITY===k?`Hi ${NAME||'you'}!`:s,a=(k,n,s)=>[T[k][0]-.2,T[k][1]+.1,n,hi(k,s)];
 if(q.has('share'))return[0,99,'Midnight is looking for you','Someone sent you a little light.'];
 const L=[[.6,T.kiribati[1]+.1,'Kiribati','It all starts here, with the first midnight on Earth.'],a('taipei','Taipei','6 hours later, it goes up with the fireworks.'),
 [T.bangkok[0]-.2,T.catch+.2,'Bangkok',hi('bangkok',`1 hour later, it picks up a wish${FROM?` from ${FROM}`:''}.`)],[T.catch+.5,T.bangkok[1]+.5,`Go find ${NAME||'my friend'}.`,''],
 a('london','London','7 hours later, it hops from umbrella to umbrella, looking for you.'),a('newyork','New York','5 hours later, a whole city counts down together.'),a('la','Los Angeles',"3 hours later, it's running out of midnights, and it still hasn't found you."),
 [T.window[0]+.1,T.glow-.1,'One more window',PLACE_?`In ${PLACE_}.`:''],[T.glow+.5,T.globe+.4,'Found you.',CHAIN>1?`You're number ${(CHAIN+1).toLocaleString('en-US')} to catch this light.`:'']];
 return L.find(l=>t>=l[0]&&t<l[1])}


/* ---------- crayons and paper ---------- */
let W=0,H=0,D=1,S=1,GY=0,land=false,T0=0,O,oc,K,kc,TOOTH,N,PT_={},v=0,color=false,c=cv.getContext('2d');const M=c;
const sway=(f,p=0,a=1)=>CALM?0:sin(T0*f+p)*a;

const DARK='oklch(.3 .055 262)';const PAPER='oklch(.945 .022 88)',LEN=10.6,CATCH=3.3,SEND=6.2;
/* crayons: lightness, color strength, hue, how hard it is pressed */
const BOX={blue:[.66,.085,252,.8],pale:[.76,.06,250,.45],navy:[.4,.07,262,1],coral:[.67,.155,42,1],brick:[.56,.15,36,.9],pink:[.72,.13,14,.9],yellow:[.85,.145,88,.9],glow:[.88,.13,90,.45],gold:[.77,.155,72,1],
 green:[.66,.1,142,.75],leaf:[.5,.09,150,1],grass:[.75,.09,130,.5],skin:[.86,.055,62,.7],black:[.22,.015,270,1.5],sea:[.76,.07,215,.6],teal:[.73,.08,196,.75],grey:[.82,.012,260,.6],snow:[.93,.018,240,.25],tan:[.85,.085,80,.8],skin2:[.79,.075,62,.8],skin3:[.6,.085,50,1],skin4:[.71,.085,58,.9],hair2:[.45,.09,32,1.2],pencil:[.33,.03,265,1.6],blush:[.74,.13,22,.5]};

const TILE=420;
function tooth(){const e=document.createElement('canvas');e.width=e.height=N;const g=e.getContext('2d'),im=g.createImageData(N,N),a=[];
 for(const cell of[1.5,3.4]){const n=Math.max(8,Math.round(TILE/cell)),r=new Float32Array(n*n).map((_,i)=>rnd(i+cell*999));a.push((x,y)=>{const X=x/N*n,Y=y/N*n,i=X|0,j=Y|0,f=X-i,h=Y-j,p=(q,w)=>r[(w%n)*n+q%n];return mix(mix(p(i,j),p(i+1,j),f),mix(p(i,j+1),p(i+1,j+1),f),h)})}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)im.data[(y*N+x)*4+3]=255*io(seg(a[0](x,y)*.6+a[1](x,y)*.4,.5,.68))*.92;g.putImageData(im,0,0);return e}
function tile(k,s){const[l,ch,h,pr]=BOX[k],e=document.createElement('canvas');e.width=e.height=N;const g=e.getContext('2d'),q=N/TILE;g.scale(q,q);
 g.fillStyle=`oklch(${l} ${ch} ${h} / ${cl(.22+.34*pr,0,.86)})`;g.fillRect(0,0,TILE,TILE);g.lineCap='round';
 for(let i=0,n=260+430*pr;i<n;i++){const r=j=>rnd(i*7.1+j+s*501+h),x=r(1)*TILE,y=r(2)*TILE,L=34+r(3)*120,dy=(r(4)-.5)*L*.2,b=(r(5)-.5)*9,dl=(r(6)-.55)*.13;
  g.strokeStyle=`oklch(${cl(l+dl,.1,.97)} ${ch*(.85+.4*r(7))} ${h+(r(8)-.5)*14} / ${.3+.5*r(9)})`;g.lineWidth=1.1+r(10)*2.6;
  for(const ox of[0,-TILE])for(const oy of[0,-TILE,TILE]){if(oy<0&&y<TILE-30||oy>0&&y>30||ox<0&&x+L<TILE)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+L/2,y+oy+dy/2+b,x+ox+L,y+oy+dy);g.stroke()}}
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-out';g.globalAlpha=cl(1.12-.3*pr,.55,1);g.drawImage(TOOTH,0,0);return e}
function pat(k,ang=0){const id=k+v,p=PT_[id]||(PT_[id]=M.createPattern(tile(k,v),'repeat'));p.setTransform(new DOMMatrix().rotate(ang).scale(TILE/N));return p}
/* any outline, redrawn by a slightly shaky hand */
let PC={},RAW={},made=0;
function trace(d){return RAW[d]||(RAW[d]=d.split(/(?=M)/).filter(q=>q.trim()).map(q=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',q);const L=e.getTotalLength(),m=Math.max(2,Math.ceil(L/8)),z=/z\s*$/i.test(q),a=[];for(let i=0;i<(z?m:m+1);i++){const u=L*i/m,p=e.getPointAtLength(u);a.push(p.x,p.y,u)}return{a,z}}))}
function shaky(d,amp=1.7){const id=d+amp+'|'+v;if(PC[id])return PC[id];if(++made>9000){PC={};RAW={};made=0}const o=new Path2D();trace(d).forEach(({a,z},n)=>{const f=v*17+n*5;for(let i=0;i<a.length;i+=3){const u=a[i+2],x=a[i]+amp*(sin(u*.05+f)+.6*sin(u*.17+f*2)),y=a[i+1]+amp*(cos(u*.06+f*3)+.6*sin(u*.19+f));i?o.lineTo(x,y):o.moveTo(x,y)}if(z)o.closePath()});return PC[id]=o}
const ink=(p,w=2.6,k='pencil')=>{c.strokeStyle=pat(k,20);c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(p)};
/* F: a colored shape. shade = [path, crayon, angle] pressed on top, inside the shape */
function F(d,k,ang=62,{line=2.6,shade,amp,bare}={}){const p=shaky(d,amp);if(!bare){c.fillStyle=PAPER;c.fill(p)}
 if(color){c.fillStyle=pat(k,ang);c.fill(p);if(shade){c.save();c.clip(p);for(const[q,kk,a]of shade){c.fillStyle=pat(kk,a??ang+30);c.fill(shaky(q))}c.restore()}}if(line)ink(p,line)}
const Ln=(d,w=2.6,k='pencil')=>{if(color||k==='pencil')ink(shaky(d),w,k);else ink(shaky(d),2)};
const at=(x,y,f,sx=1,sy=sx,r=0)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);f();c.restore()};
const oval=(x,y,a,b=a)=>`M${x-a} ${y} A${a} ${b} 0 1 1 ${x+a} ${y} A${a} ${b} 0 1 1 ${x-a} ${y}Z`;
const blob=(x,y,R,n,s,sq=1)=>{let d='';for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,m=(a+b)/2,r=R*(.9+.14*rnd(s+i)),r2=R*(.9+.14*rnd(s+(i+1)%n)),q=R*1.24;if(!i)d=`M${x+cos(a)*r} ${y+sin(a)*r*sq}`;d+=` Q${x+cos(m)*q} ${y+sin(m)*q*sq} ${x+cos(b)*r2} ${y+sin(b)*r2*sq}`}return d+'Z'};
const leafy=(x,y,L,a,w=.3)=>{const p=(u,s)=>`${(x+cos(a)*L*u-sin(a)*L*s).toFixed(1)} ${(y+sin(a)*L*u+cos(a)*L*s).toFixed(1)}`;return{d:`M${p(0,0)} C${p(.25,-w)} ${p(.75,-w)} ${p(1,0)} C${p(.75,w)} ${p(.25,w)} ${p(0,0)}Z`,mid:`M${p(0,0)} L${p(.92,0)}`}};

/* ---------- people ---------- */
const limb=(p,w,k)=>{c.lineCap=c.lineJoin='round';c.strokeStyle=pat('pencil',20);c.lineWidth=w+5;c.stroke(p);c.strokeStyle=PAPER;c.lineWidth=w;c.stroke(p);if(color){c.strokeStyle=pat(k,60);c.stroke(p)}};
const dot=(x,y,r,f='oklch(.25 .03 265)')=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
/* feet (or seat) at 0,0. L and R are where the hands reach from the shoulders */
function kid(x,y,o={}){const{s=1,top='blue',skin='skin',hair='black',style='short',sit=0,back=0,L=[-34,48],R=[34,48],tilt=0,look=[0,0],mouth=1,shut=0,pants='navy',hat='coral'}=o,h=sit?0:-42,sh=h-46,y0=h-86;
 at(x,y,()=>{
  if(style==='long')F(`M-38 ${y0-14} C-54 ${y0+40} -50 ${y0+68} -38 ${y0+76} H38 C50 ${y0+68} 54 ${y0+40} 38 ${y0-14}Z`,hair,86);
  if(!o.nolegs)for(const k of[-12,12])limb(sit?new Path2D(`M${k} -4 L${k*1.4} 14 L${k*1.4+sway(2,k,4)} 46`):new Path2D(`M${k} ${h} L${k*1.1} -7`),14,pants);
  const arm=(sx,a)=>{limb(new Path2D(`M${sx} ${sh+4} Q${sx+a[0]*.6+Math.sign(sx)*9} ${sh+4+a[1]*.4+10} ${sx+a[0]} ${sh+a[1]}`),14,top);at(sx+a[0],sh+a[1],()=>F(oval(0,0,8.5),skin,30,{line:2.2,amp:.6}))};
  if(back){arm(-22,L);arm(22,R)}
  F(`M-26 ${sh+6} Q-24 ${sh-12} -8 ${sh-13} H8 Q24 ${sh-12} 26 ${sh+6} L33 ${h+6} H-33Z`,top,74);
  if(!back){arm(-22,L);arm(22,R)}
  if(style==='bun')F(oval(0,y0-42,15),hair,40);
  F(oval(0,y0,36,35),back?hair:skin,back?80:30);
  if(!back){const X=look[0]*7,Y=y0+4+look[1]*5,bl=shut||(!CALM&&(T0+x*.013)%3.1<.15);
   for(const k of[-13,13]){if(mouth>=2&&!shut)Ln(`M${k-6} ${y0+8} L${k} ${y0} L${k+6} ${y0+8}`,4.2);else if(bl)Ln(`M${k-5} ${y0+4} Q${k} ${y0+9} ${k+5} ${y0+4}`,3.4);else{dot(k+X,Y,4.8);dot(k+X+1.6,Y-1.8,1.6,PAPER)}
    if(color){c.fillStyle=pat('blush',50);c.beginPath();c.ellipse(k*1.65+X*.6,y0+16,8,6,0,0,TAU);c.fill()}}
   c.lineCap='round';c.strokeStyle='oklch(.33 .05 20)';c.lineWidth=3.2;c.beginPath();const w=mix(4,8,cl(mouth/2)),my=y0+17+look[1]*3;c.moveTo(X-w,my);c.quadraticCurveTo(X,my+mix(1,12,cl(mouth/2)),X+w,my);c.stroke();
   F(`M-38 ${y0+8} C-46 ${y0-54} 46 ${y0-54} 38 ${y0+8} C30 ${y0-14} 14 ${y0-20} -2 ${y0-24} C-10 ${y0-12} -24 ${y0-6} -38 ${y0+8}Z`,hair,40)}
  if(style==='beanie'){F(`M-40 ${y0-8} C-42 ${y0-58} 42 ${y0-58} 40 ${y0-8}Z`,hat,80);F(`M-42 ${y0-18} H42 V${y0-4} H-42Z`,hat,2);F(oval(0,y0-50,9),'pale',20,{amp:.8})}
 },s,s,tilt)}
/* ---------- things that come back in several places ---------- */
const wet=f=>{const k=color;color=true;f();color=k};
const fade=(a,f)=>{if(a<=.01)return;const o=c.globalAlpha;c.globalAlpha=o*cl(a);f();c.globalAlpha=o};
const star5=(x,y,s,k='gold')=>at(x,y,()=>Ln('M0 -10 V10 M-9 -5 L9 5 M-9 5 L9 -5',2.6,k),s/7);
/* no stars where the words go */
const wordy=(x,y)=>{const X=W/2+x*S,Y=GY+y*S;return land?X<W*.47&&Y<H*.25:Y<H*.225};
/* no waves behind the name and city boxes at the start */
const underBox=(x0,x1,y)=>{const Y=GY+y*S;for(const e of[nm,pl]){const r=e.getBoundingClientRect();if(W/2+x1*S>r.left-8&&W/2+x0*S<r.right+8&&Y>r.top-10&&Y<r.bottom+10)return true}return false};
const stars=a=>{for(const[x,y,s]of a)if(!wordy(x,y))star5(x,y,s)};
const bld=(x,w,h,k,o=60)=>F(`M${x} ${o} V${-h} H${x+w} V${o}Z`,k,80,{shade:[[`M${x+w*.72} ${o} V${-h} H${x+w} V${o}Z`,'blue',80]]});
function win(x,y,nx,ny,dx,dy,w,h,seed,lt,on){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const r=rnd(seed+i*7+j*31),d=`M${x+i*dx} ${y+j*dy} h${w} v${h} h${-w}Z`;if(color&&r<.7&&lt>on+r*2)F(d,'yellow',50,{line:1.8,amp:.8});else ink(shaky(d,.8),1.6)}}
function burst(x,y,age,R,k,n=16,a0=0,sp=TAU,seed=1){if(age<0||age>1.9)return;wet(()=>fade(1-seg(age,1,1.9),()=>{const r=a=>R*(1-Math.exp(-2.8*Math.max(a,0)));c.lineCap='round';c.lineWidth=7;c.strokeStyle=pat(k,30);c.beginPath();for(let i=0;i<n;i++){const a=a0+sp*(i+.5*rnd(seed+i))/n,q=.72+.28*rnd(seed+i*3),r0=r(age-.3)*q,r1=r(age)*q,g=age*age*20;c.moveTo(x+cos(a)*r0,y+sin(a)*r0+g);c.lineTo(x+cos(a)*r1,y+sin(a)*r1+g)}c.stroke()}))}
function tree(x,y,R,s,k='green',k2='leaf',base=60){F(`M${x-13} ${base} L${x-9} ${y+40} H${x+9} L${x+15} ${base}Z`,'gold',85);F(blob(x,y,R,9,s),k,50,{shade:[[blob(x+R*.35,y+R*.4,R*.75,7,s+4),k2,35]]})}
function palm(x,y,h,l,k=1,sw=0){const X=x+l,Y=y-h,w=11*k;F(`M${x-w} ${y} C${x-w*.3} ${y-h*.4} ${x+l*.4} ${y-h*.7} ${X-w*.5} ${Y} H${X+w*.5} C${x+l*.5+w} ${y-h*.7} ${x+w} ${y-h*.4} ${x+w*1.3} ${y}Z`,'gold',85);
 for(let i=1;i<7;i++){const u=i/7;Ln(`M${x+l*u*u-w*.8} ${y-h*u} q${w*.8} 6 ${w*1.7} 0`,1.8)}
 at(X,Y,()=>{[[-168,1],[-132,.9],[-90,.72],[-48,.9],[-12,1],[24,.72],[156,.72]].forEach(([a,f],i)=>{const A=a*TAU/360,L=165*k*f,ex=cos(A)*L,ey=sin(A)*L*.6+L*.42,mx=cos(A)*L*.6,my=sin(A)*L*.85-L*.16,b=26*k;F(`M0 0 Q${mx} ${my-b*.4} ${ex} ${ey} Q${mx*.9} ${my+b*1.5} 0 0Z`,i%2?'green':'leaf',a);Ln(`M0 0 Q${mx} ${my+b*.4} ${ex} ${ey}`,1.8)});for(const q of[-8,8])F(oval(q*k,7*k,8*k),'coral',30,{amp:.8})},1,1,sw)}
const tufts=(b,n,y0,y1,k='leaf',s=4)=>{for(let i=0;i<n;i++){const x=mix(b.l,b.r,rnd(i+s)),y=mix(y0,y1,rnd(i+s+46)**1.5);Ln(`M${x} ${y} Q${x-6} ${y-14} ${x-13} ${y-22} M${x+4} ${y} V${y-30} M${x+8} ${y} Q${x+13} ${y-12} ${x+21} ${y-20}`,3.4,k)}};
const cobbles=(b,y0,s)=>{for(let j=0;j<6;j++){const y=y0+j*(26+j*7);for(let i=-9;i<10;i++){if(rnd(i*3+j*11+s)<.52)continue;const w=20+j*8,x=i*118+(j%2)*58+rnd(i+j*7)*30;if(x>b.l&&x<b.r)Ln(oval(x,y,w,w*.3),1.8)}}};
function hatchGround(b,y,k,k2,a=4,y2=300){F(`M${b.l} ${y+2} C${b.l*.5} ${y-14} -200 ${y+12} 0 ${y} S${b.r*.6} ${y-10} ${b.r} ${y+6} V${b.b} H${b.l}Z`,k,a,{shade:[[`M${b.l} ${y2+20} Q0 ${y2-60} ${b.r} ${y2+30} V${b.b} H${b.l}Z`,k2,a+2]]})}
function corners(b,ka,kb,L=250,w=.15,n=6){const sw=sway(1.1,0,.025);for(const[x,s]of[[b.l+10,1],[b.r-10,-1]])at(x,b.b+30,()=>{for(let i=0;i<n;i++){const f=leafy(0,0,(L-i*16)*(land?.72:1),-Math.PI/2+s*(-.35+i*.32),w);F(f.d,i%2?kb:ka,-90+s*(-20+i*18));Ln(f.mid,2)}},1,1,sw*s)}
const flower=(x,y,k,r=12)=>{F(blob(x,y,r,5,x),k,30,{line:1.8,amp:.7});if(color){c.fillStyle=pat('yellow',20);c.beginPath();c.arc(x,y,r*.35,0,TAU);c.fill()}};
const rect=(x,y,w,h)=>`M${x} ${y} h${w} v${h} h${-w}Z`;

/* ---------- the places: far, mid (with everyone in it), front ---------- */
const PLACE={
 kiribati:{key:2.2,far(b){stars([[-330,-560,9],[-120,-660,7],[90,-560,8],[390,-650,9],[-560,-430,7],[-800,-560,9],[640,-500,8],[850,-640,7],[-930,-300,6],[-20,-420,6]]);
   F('M-640 6 C-560 -60 -470 -128 -390 -130 C-300 -128 -230 -50 -160 6Z','pale',60);F('M560 6 C640 -50 700 -90 770 -90 C850 -88 920 -30 980 6Z','pale',60);
   F('M-420 -300 q10 -40 52 -34 q24 -40 66 -14 q44 -10 42 30 q14 24 -18 26 H-398 q-34 0 -22 -8Z','pale',4)},
  mid(b,lt){hatchGround(b,0,'sea','blue',2,250);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=-920+i*262+(j%2)*120+sway(.8,j+i,14),y=46+j*46,w=20+rnd(i+j*9)*26;if(!on&&underBox(x-w,x+w,y))continue;Ln(`M${Math.round(x-w)} ${y} q${w/2} -11 ${w} 0 q${w/2} 11 ${w} 0`,3,'blue')}
   palm(250,-52,360,-60,1,sway(.9,0,.02));palm(360,-52,270,46,.84,sway(.9,1,.02));palm(470,-34,180,30,.62,sway(.9,2,.02));
   F('M20 26 C110 -40 220 -74 330 -64 C470 -54 560 -10 640 30 Q330 50 20 26Z','yellow',8,{shade:[['M60 20 C200 -30 460 -30 610 24 L600 40 H60Z','gold',4]]});for(let i=0;i<9;i++){const x=110+i*54,y=-26-sin(i*.4)*30;Ln(`M${x} ${y} q-6 -14 -13 -22 M${x+4} ${y} v-30 M${x+8} ${y} q5 -12 13 -20`,3.4,'leaf')}
   const wake=seg(lt,2.2,2.7);at(-60,196+sway(1.3,0,8),()=>{kid(0,-14,{sit:1,nolegs:1,top:'coral',skin:'skin3',L:[mix(-20,-34,wake),mix(40,34,wake)],R:[mix(16,38,wake),mix(40,-44+sway(6,0,9),wake)],look:[wake*.6,-wake*.8],shut:wake<.5,mouth:wake>.3&&wake<1?2:mix(.6,1.5,wake),tilt:(1-wake)*.16});
    if(wake<.5)zzz(44,-150,lt);F('M-190 -52 C-150 14 -90 30 0 30 C90 30 150 14 190 -52 C130 -16 70 -10 0 -10 C-70 -10 -130 -16 -190 -52Z','brick',4,{shade:[['M-150 -20 C-90 10 90 10 150 -20 L140 0 H-140Z','yellow',2]]})},1,1,sway(1.3,1,.03));for(let i=0;i<3;i++)if(on||!underBox(-200+i*110,-88+i*110,236))Ln(`M${-200+i*110} ${236+i%2*14} q28 -12 56 0 q28 12 56 0`,3,'blue')},
  front(b){corners(b,'green','leaf')}},
 taipei:{key:2.6,far(b){stars([[-360,-560,8],[-200,-640,7],[330,-600,8],[-620,-500,8],[-840,-620,7],[600,-560,9],[860,-460,7],[-60,-520,6]]);
   F(`M${b.l} 60 C-820 -200 -700 -230 -560 -90 C-460 -280 -330 -330 -190 -110 C-80 -230 20 -220 110 -80 C230 -250 380 -300 520 -90 C640 -230 760 -210 ${b.r} 60Z`,'pale',64,{shade:[['M-330 -300 C-240 -260 -180 -160 -140 -60 H-290Z M380 -270 C460 -220 500 -140 540 -60 H400Z','blue',64]]})},
  mid(b,lt){const go=lt-4.5;bld(-560,150,150,'pale');bld(-400,110,230,'teal');bld(-270,110,120,'pale');bld(300,130,170,'teal');bld(440,110,110,'pale');bld(560,150,210,'pale');bld(-800,130,190,'teal');bld(790,130,140,'teal');
   win(-545,-126,3,3,42,46,20,24,4,lt,.3);win(-386,-206,2,4,42,48,20,26,6,lt,.5);win(318,-146,2,3,48,46,22,26,8,lt,2.4);win(580,-186,3,4,42,46,20,26,9,lt,3);win(-785,-166,2,4,46,48,20,26,5,lt,.2);
   F('M60 60 L82 -160 H178 L200 60Z','teal',80);for(let i=0;i<8;i++){const y=-160-44*i;F(`M88 ${y} L70 ${y-44} H190 L172 ${y}Z`,i%2?'teal':'blue',80)}F('M98 -512 L103 -560 H157 L162 -512Z','blue',80);F('M118 -560 L125 -612 L130 -700 L135 -612 L142 -560Z','coral',80);win(88,-120,3,3,32,44,18,24,3,lt,.6);
   if(color)for(let i=0;i<8;i++)if(lt>2.5+i*.22)Ln(`M80 ${-182-44*i} H180`,8,PALK[(i*2)%6]);
   hatchGround(b,64,'tan','yellow',3,330);cobbles(b,120,5);F(`M${b.l} 34 H${b.r} V48 H${b.l}Z`,'coral',2);for(let i=-7;i<8;i++){F(rect(i*150-12,18,24,76),'coral',86);F(oval(i*150,12,14,10),'yellow',20)}
   for(const x of[-440,-10,300,430,-700,680]){Ln(`M${x} 112 q-4 -26 0 -44`,4,'leaf');flower(x,64,'pink',15)}
   if(go>0){burst(130,-706,go,300,'gold',24,0,TAU,77);for(let k=0;k<2;k++)for(let i=0;i<8;i++){const a=go-.25-k*.95-i*.1,y=-190-44*i,col=PALK[(i+k*2)%6];burst(72,y,a,210,col,7,Math.PI-.55,1.1,i+k*9);burst(188,y,a,210,col,7,-.55,1.1,i+k*9+40)}}
   const j=go>0?Math.abs(sway(4.5,0,12)):0,wv=CITY==='taipei',re=seg(lt,.9,1.6)*(1-seg(lt,2,2.6));
   Ln('M-620 -40 Q-380 40 -190 -50',2.6);for(let i=0;i<5;i++){const u=(i+.7)/5.4,x=mix(-600,-200,u),y=-40+sin(u*Math.PI)*42;at(x,y+4,()=>{F('M-17 6 Q-24 22 -17 38 H17 Q24 22 17 6Z','coral',4);Ln('M-9 6 H9 M-9 38 H9 M0 38 V52',3,'gold')},1,1,sway(1.6,i,.12))}
   kid(-330,212,{s:1.12,top:'green',style:'bun',hair:'grey',L:[-26,44],R:wv?[34,-56+sway(8,0,12)]:[28,44],look:[.7,-.8],mouth:go>0?2:1.4});
   kid(-190,216-j*.4,{s:1.24,top:'blue',back:1,L:[-20,-30],R:[20,-30]});
   kid(-190,82-j*.4,{s:.78,top:'coral',back:lt<.7&&!wv,L:[-36,mix(-20,-54,re)],R:[mix(38,16,re),mix(-24,-66,re)+(go>0?sway(8,0,10):0)],look:[0,-1],mouth:re>.2||go>0?2:1.4,style:'beanie',hat:'yellow'});
   kid(-50,214-j,{s:1.16,top:'pink',style:'long',back:1,L:[-30,44],R:go>0?[34,-50]:[30,44]})},
  front(b){corners(b,'leaf','green',230,.26,5)}},
 bangkok:{key:3.3,far,mid(b,lt){ground(b);house();room(lt);sill(lt);tuk()},front(b){corners(b,'green','leaf')}},
 london:{key:2.4,far(b){for(const[x,y,w]of[[-330,-560,1.1],[60,-640,.9],[470,-520,1.2],[-760,-600,1.2],[830,-620,1]])if(!wordy(x-110*w,y-60))at(x,y,()=>F('M-90 20 q-24 -34 18 -44 q10 -44 58 -30 q36 -34 66 8 q44 0 36 38 q4 28 -26 28Z','grey',4),w);
   for(const[x,y,R,s]of[[-640,-130,140,3],[-880,-90,120,8],[640,-140,150,5],[880,-80,120,2]])tree(x,y,R,s,'teal','blue')},
  mid(b,lt){const cs=['coral','yellow','teal','green'],hit=[.7,1.5,2.3,3.1],st=lt>5.4;
   ['coral','pale','pink'].forEach((k,i)=>{const x=-420+i*130;F(`M${x} 70 V-170 L${x+65} -230 L${x+130} -170 V70Z`,k,80);F(`M${x-6} -166 L${x+65} -234 L${x+136} -166 L${x+126} -150 L${x+65} -208 L${x+4} -150Z`,'navy',30);F(rect(x+48,-6,34,76),'navy',86);win(x+26,-126,2,2,50,54,28,34,2+i*3,lt,.4+i*.5)});F('M390 70 V-70 L490 -130 L590 -70 V70Z','coral',80);win(420,-50,3,1,50,54,28,34,12,lt,.8);
   F('M195 80 V-430 H305 V80Z','gold',84,{shade:[['M272 80 V-430 H305 V80Z','coral',84]]});for(let i=1;i<5;i++)Ln(`M${195+i*22} 60 V-416`,1.8);for(const y of[-120,-270])Ln(`M195 ${y} H305`,2.4);
   F('M184 -430 V-534 H316 V-430Z','yellow',80);F('M184 -534 L222 -628 L250 -724 L278 -628 L316 -534Z','blue',70);
   F(oval(250,-482,43),st?'yellow':'pale',30);Ln('M250 -482 V-514 M250 -482 V-502',4.6);for(let i=0;i<12;i++){const a=i/12*TAU;Ln(`M${250+cos(a)*34} ${-482+sin(a)*34} L${250+cos(a)*38} ${-482+sin(a)*38}`,2.4)}
   for(let i=0;i<3;i++){const a=lt-5.6-i*.5;if(a>0&&a<1.4)wet(()=>fade(1-a/1.4,()=>{c.strokeStyle=pat('gold',30);c.lineWidth=7;for(const s of[0,Math.PI]){c.beginPath();c.arc(250,-482,70+a*150,s-.5,s+.5);c.stroke()}}))}
   hatchGround(b,80,'grey','pale',3,320);cobbles(b,130,9);
   for(const x of[-400,400]){if(color){c.fillStyle=pat('glow',30+v*20);c.fill(new Path2D(blob(x,-204,84,9,x+v)))}F(rect(x-6,-170,12,310),'navy',86);F(`M${x-20} -172 H${x+20} L${x+27} -236 H${x-27}Z`,'yellow',60);F(`M${x-32} -236 H${x+32} L${x} -268Z`,'navy',10)}
   for(let i=0;i<4;i++){const x=-300+i*150,d=lt-hit[i],bo=d>0&&d<.6?Math.exp(-d*7)*sin(d*20)*18:0,on=seg(d,0,.25);
    at(x+sway(1.8,0,6),210,()=>{Ln('M0 -88 V-256',6);kid(0,0,{s:1.08+.06*(i%2),top:['blue','pink','teal','gold'][i],skin:['skin2','skin','skin3','skin4'][i],hair:['black','black','hair2','black'][i],style:['short','long','bun','beanie'][i],L:[-44,16],R:CITY==='london'&&i===3?[42,-50+sway(8,0,12)]:[44,16],look:[0,-on],mouth:d>0&&d<.8?2:mix(.3,1.5,on),hat:'coral'});
     at(0,bo,()=>F('M-82 -236 C-78 -326 78 -326 82 -236 Q61 -254 41 -238 Q20 -254 0 -238 Q-20 -254 -41 -238 Q-61 -254 -82 -236Z',cs[i],70,{shade:[['M-41 -238 C-40 -290 -20 -304 0 -304 V-238 Q-20 -254 -41 -238Z M41 -238 C44 -290 30 -300 24 -302 C60 -292 78 -270 82 -236 Q61 -254 41 -238Z',cs[i],20]]}));if(d>0&&d<.5)wet(()=>{for(let q=0;q<5;q++){const a=-Math.PI/2+(q-2)*.5,r=66+d*90;fade(1-d*2,()=>Ln(`M${cos(a)*r} ${-240+sin(a)*r} l${cos(a)*16} ${sin(a)*16}`,4,'gold'))}})},1,1,sway(1.8,0,.035))}
   for(let i=0;i<8;i++){const u=(T0*.8+rnd(i))%1;fade(1-u,()=>Ln(oval(-430+i*124,250+Math.round(rnd(i+4)*120),12+u*36,4+u*9),2,'blue'))}
   for(const[x,y,w]of[[-160,330,120],[260,300,90]])F(oval(x,y,w,w*.17),'sea',2)},
  over(b,lt){wet(()=>{c.strokeStyle=pat('blue',70);c.lineCap='round';c.lineWidth=3;c.beginPath();const n=land?170:90;for(let i=0;i<n;i++){const x=mix(b.l,b.r,rnd(i)),y=-900+((rnd(i+200)*1400+(CALM?0:T0*760))%1400);if(wordy(x,y))continue;c.moveTo(x,y);c.lineTo(x-6,y+30)}c.stroke()})},
  front(b){corners(b,'teal','leaf',220)}},
 newyork:{key:2.6,far(b){const ks=['pale','grey','pale','teal'];for(let i=0;i<16;i++){const x=-1040+i*132,w=96+30*rnd(i),h=230+290*rnd(i+4);F(`M${x} 80 V${-h} H${x+w*.3} V${-h-34} H${x+w*.7} V${-h} H${x+w} V80Z`,ks[i%4],84)}},
  mid(b,lt){const B=[[-740,130,250,'pink'],[-600,130,300,'blue'],[-460,110,210,'coral'],[-340,130,380,'teal'],[-200,100,190,'yellow'],[-90,130,280,'blue'],[440,130,230,'coral'],[580,130,320,'teal'],[730,120,220,'yellow']];for(const[x,w,h,k]of B){bld(x,w,h,k,120);F(`M${x-8} ${-h+6} Q${x-4} ${-h-16} ${x+w*.4} ${-h-14} T${x+w+8} ${-h+4} Q${x+w*.7} ${-h+16} ${x+w*.5} ${-h+6} T${x-8} ${-h+6}Z`,'snow',4)}
   win(-582,-250,3,6,42,50,20,28,5,lt,.4);win(-322,-330,3,7,40,50,20,28,3,lt,.2);win(-72,-236,3,5,40,50,20,28,7,lt,.8);win(462,-186,3,5,40,50,20,28,13,lt,2.2);win(600,-270,3,6,40,50,20,28,15,lt,1.2);win(-720,-200,3,5,40,50,20,28,18,lt,.6);
   F('M90 120 V-370 H130 V-416 H250 V-370 H290 V120Z','navy',84);F('M185 -416 V-640 H195 V-416Z','grey',84,{amp:.7});F('M338 120 V-420 H356 V-490 H372 L382 -640 L392 -490 H408 V-420 H426 V120Z','pale',84,{shade:[['M390 120 V-560 L426 -420 V120Z','blue',84]]});win(112,-340,4,8,44,48,20,28,9,lt,1.2);win(350,-390,2,8,34,50,18,28,11,lt,1.8);
   const f=lt<4.4?0:io(seg(lt,4.4,5.3)),y=mix(-612,-450,f),hit=lt-5.3,lit=lt>4.4;if(lit)wet(()=>{c.fillStyle=pat('glow',v*30);c.fill(new Path2D(blob(190,y,62,9,v)))});at(190,y,()=>{lit?wet(()=>F(oval(0,0,29),'yellow',50)):F(oval(0,0,29),'teal',50);Ln('M-27 -9 H27 M-27 9 H27 M-9 -27 V27 M9 -27 V27',1.8)});
   F(`M${b.l} 196 C-600 180 -300 206 0 192 S500 184 ${b.r} 200 V${b.b} H${b.l}Z`,'snow',4,{shade:[[`M${b.l} 330 Q0 270 ${b.r} 340 V${b.b} H${b.l}Z`,'pale',4]]});
   F(rect(-480,8,550,200),'brick',4);for(let j=1;j<6;j++)Ln(`M-480 ${8+j*33} H70`,1.8);for(let j=0;j<6;j++)for(let i=0;i<8;i++){const x=-480+i*70+(j%2)*35;if(x>-478)Ln(`M${x} ${10+j*33} v31`,1.8)}
   F('M-506 24 C-500 -22 -400 -6 -320 -10 C-200 -18 -60 2 96 -8 C110 30 60 18 40 30 C20 56 0 24 -40 24 C-120 20 -160 50 -200 28 C-300 16 -340 48 -380 26 C-440 20 -470 52 -506 24Z','snow',3);
   for(const[x,s]of[[330,1],[640,.8],[-700,.9]])at(x,236,()=>{F(oval(0,-40,50,46),'snow',30);F(oval(0,-112,34,32),'snow',30);dot(-11,-116,4);dot(11,-116,4);F('M0 -108 L30 -100 L0 -98Z','coral',10,{line:2,amp:.5});Ln('M-46 -56 L-86 -88 M46 -56 L84 -92',4);F('M-34 -92 Q0 -74 34 -92 L36 -78 Q0 -60 -36 -78Z','coral',10)},s);
   if(hit>0){burst(190,-450,hit,280,'gold',24,0,TAU,5);burst(-160,-600,hit-.4,200,'coral',18,0,TAU,8);burst(400,-720,hit-.8,210,'green',18,0,TAU,9);wet(()=>{for(let i=0;i<60;i++){const a=hit-rnd(i)*.8;if(a>0){c.fillStyle=pat(PALK[i%6],30);at(-520+rnd(i+9)*1040+sin(a*3+i)*22,-760+a*(190+rnd(i+30)*150),()=>c.fillRect(-9,-5,18,11),1,1,a*4+i)}}})}
   const near=seg(lt,2,2.5)*(1-seg(lt,3.4,3.8)),wv=CITY==='newyork';
   kid(-256,0,{sit:1,s:1.18,top:'blue',skin:'skin3',style:'beanie',hat:'yellow',L:[-26,40],R:wv?[34,-56+sway(8,0,12)]:[mix(26,18,near),mix(38,16,near)],look:[mix(.2,.9,near),hit>0||lt>3.7?-1:mix(0,.1,near)],mouth:hit>0?2:mix(.8,1.7,near)});
   kid(-112,0,{sit:1,s:1.14,top:'coral',skin:'skin2',style:'long',hair:'hair2',L:[mix(-24,-20,near),mix(36,14,near)],R:hit>0?[34,-56+sway(8,0,10)]:[26,40],look:[mix(-.1,-.9,near)+(lt>3.7?1.1:0),lt>3.7?-1:.1],mouth:hit>0?2:1.4});
   F('M-226 2 L-142 2 L-150 -10 H-218Z','grey',4,{amp:.7});F('M-210 -10 H-158 L-184 -52Z','yellow',60,{amp:.8});F('M-212 -8 H-156 L-160 -18 H-208Z','gold',3,{amp:.7});for(const[x,y]of[[-190,-22],[-177,-24],[-184,-36]])F(oval(x,y,4.5),'coral',20,{line:1.4,amp:.4});for(const k of[-8,6])Ln(`M${-184+k} -60 q8 -10 0 -18 q-8 -8 0 -16`,2.4)},
  over(b){wet(()=>{c.fillStyle=pat('pale',30);for(let i=0;i<(land?110:64);i++){const y=-900+((rnd(i+20)*1400+(CALM?0:T0*(70+60*rnd(i))))%1400),x=mix(b.l,b.r,rnd(i))+sway(.8,i,26);c.beginPath();c.arc(x,y,4+rnd(i+8)*5,0,TAU);c.fill()}})},
  front(b){for(const[x,w,h]of[[b.l+60,330,150],[b.r-70,360,170]])F(`M${x-w/2} ${b.b+20} C${x-w*.4} ${b.b-h} ${x+w*.2} ${b.b-h*1.2} ${x+w/2} ${b.b+20}Z`,'snow',10,{shade:[[`M${x} ${b.b} C${x+20} ${b.b-h*.6} ${x+w*.3} ${b.b-h*.8} ${x+w/2} ${b.b}Z`,'pale',20]]})}},
 la:{key:1,far(b){F(oval(-215,-455,74),'yellow',50);for(const[x,y,r]of[[-240,-475,13],[-190,-440,9],[-222,-420,7]])Ln(oval(x,y,r),1.8,'gold');stars([[-20,-600,8],[150,-500,7],[380,-620,9],[-420,-610,7],[-650,-480,8],[640,-470,8],[860,-600,7],[-880,-600,8]]);
   F(`M${b.l} 90 C-800 -40 -700 -110 -560 -30 C-420 -190 -270 -170 -130 -20 C10 -150 160 -160 300 -10 C430 -130 560 -120 700 -20 C800 -80 900 -60 ${b.r} 90Z`,'pink',62,{shade:[['M-330 -160 C-230 -130 -170 -60 -110 40 H-300Z M150 -130 C230 -90 280 -20 330 50 H180Z','blue',62]]})},
  mid(b,lt){const z=lt>.7,near=seg(lt,2.6,3.2)*(1-seg(lt,4,4.6)),wv=CITY==='la';hatchGround(b,70,'teal','teal',3,900);wet(()=>{for(let i=0;i<60;i++)if(lt>rnd(i+2)*1.5){const x=-980+i*34,y=92-Math.round(rnd(i+80)*46);c.fillStyle=pat(i%4?'gold':'coral',20);c.fillRect(x,y,7,7)}});
   palm(-350,130,590,60,1.1,sway(.9,0,.02));palm(-170,130,400,-40,.9,sway(.9,1,.02));palm(200,130,500,-46,1.05,sway(.9,2,.02));palm(340,130,640,50,1.1,sway(.9,3,.02));palm(-720,130,480,40,1);palm(740,130,520,-40,1);
   hatchGround(b,120,'grass','green',4,330);tufts(b,30,150,380,'leaf',9);for(let i=0;i<14;i++)flower(mix(b.l,b.r,rnd(i+31)),290+Math.round(rnd(i)*90),i%2?'coral':'pink',12);
   at(20,262,()=>{if(color){c.fillStyle=pat('navy',3);c.beginPath();c.ellipse(4,2,270,12,0,0,TAU);c.fill()}});
   kid(-104,154,{sit:1,s:1.14,top:'yellow',skin:'skin4',L:[-26,42],R:[30,30],shut:!wv,mouth:mix(.6,1.5,near),tilt:.07});
   kid(-14,156,{sit:1,s:1.08,top:'teal',skin:'skin2',style:'long',L:[-22,38],R:wv?[34,-56+sway(8,0,12)]:[26,42],tilt:-.17,look:[.4,-.8],shut:!wv&&near<.4,mouth:mix(.6,1.5,near)});
   if(near<.4)zzz(56,-20,lt);
   at(20,262,()=>{F('M-240 -40 C-236 -92 -200 -104 -120 -106 L40 -110 L82 -168 L94 -168 L76 -108 H190 C238 -104 250 -84 250 -40Z','coral',5,{shade:[['M-240 -62 H250 V-36 H-240Z','brick',4]]});Ln('M50 -106 V-44 M150 -106 V-44 M118 -84 h18',2.4);F(oval(-222,-72,11),'yellow',20,{amp:.7});for(const x of[-150,168]){F(oval(x,-36,38),'black',30);F(oval(x,-36,16),'pale',30,{amp:.8})}});
   const hop=lt>1&&lt<2.8?Math.abs(sin((lt-1)*7))*34:0;at(-322,262-hop,()=>{const w=Math.round(sway(z?12:1,0,9));limb(new Path2D(`M34 -12 Q62 -16 ${60-w} -46`),8,'tan');F('M36 0 C46 -52 22 -72 -4 -74 C-32 -72 -32 -48 -28 -44 L-30 0Z','tan',80);F('M-46 -92 C-46 -124 18 -128 18 -92 C18 -62 -46 -62 -46 -92Z','tan',40);F('M8 -112 C28 -118 32 -84 22 -72 C12 -78 8 -96 8 -112Z M-36 -112 C-56 -118 -60 -84 -50 -72 C-40 -78 -36 -96 -36 -112Z','gold',80);for(const k of[-26,-4])z?dot(k,-94,4.4):Ln(`M${k-4} -95 q4 5 8 0`,3);dot(-15,-82,5.5);if(z)F('M-21 -75 Q-15 -56 -9 -75Z','coral',80,{line:2,amp:.5})})},
  front(b){corners(b,'teal','green',260,.1,7)}},
 window:{key:3.45,slow:26,far(b){stars([[-380,-640,8],[380,-600,8],[-560,-500,7],[620,-520,8],[-820,-620,9],[860,-640,7],[-420,-380,6],[430,-370,6]]);F('M330 -700 C290 -694 268 -660 276 -626 C284 -594 316 -580 346 -590 C312 -600 298 -626 302 -652 C306 -676 316 -690 330 -700Z','blue',40);for(const[x,y,R,s]of[[-620,-150,170,3],[-880,-90,140,8],[620,-170,170,5],[870,-90,130,2],[-400,-60,110,6],[410,-60,110,9]])tree(x,y,R,s,'teal','blue')},
  mid(b,lt){const t=lt+T.window[0],g=seg(t,T.glow,T.glow+1.1);hatchGround(b,100,'grass','green',4,320);
   F(rect(-300,-520,600,650),'pink',4,{shade:[[rect(-300,-520,600,60),'coral',4],[rect(220,-520,80,650),'coral',84]]});for(let j=0;j<16;j++)for(let i=0;i<8;i++)if(rnd(i+j*9)>.66)Ln(`M${-296+i*76+(j%2)*36} ${-450+j*36} h34 v16`,1.8);
   F(rect(150,-770,54,200),'coral',4);F(rect(141,-784,72,20),'navy',4);
   F('M-370 -500 L0 -780 L370 -500 L340 -476 H-340Z','blue',50,{shade:[['M0 -780 L370 -500 L340 -476 H60Z','navy',130]]});for(let j=0;j<4;j++){const y=-520-j*56,w=320-j*74;Ln(`M${-w} ${y} `+Array.from({length:Math.round(w/22)},()=>'q22 20 44 0').join(' '),2)}
   F(rect(-150,-350,300,390),'navy',38,{line:0});if(color&&g>0){c.save();c.beginPath();c.rect(-150,-350,300,390);c.clip();c.clip(shaky(blob(mix(-176,0,g),-150,10+Math.round(g*12)*32,11,4)));c.fillStyle=PAPER;c.fillRect(-160,-360,320,410);c.fillStyle=pat('yellow',58);c.fillRect(-160,-360,320,410);c.restore()}
   F('M-150 -350 H-86 C-100 -200 -120 -80 -150 -20Z M150 -350 H86 C100 -200 120 -80 150 -20Z','coral',80);
   const up=t>T.knock+.8?1:t>T.knock+.6?.5:0,purr=g*Math.max(0,sway(3,0,2));
   at(72,40,()=>{limb(new Path2D(`M36 -8 Q84 -2 ${78+Math.round(sway(2.4,0,8))} -46`),9,'coral');F(`M-46 0 C-58 -44 -30 ${-58-up*22} 0 ${-56-up*24} C34 ${-54-up*18} 46 -30 42 0Z`,'coral',80,{shade:[['M-20 0 C-22 -26 -10 -38 0 -38 C12 -38 20 -26 18 0Z','snow',30]]});for(const y of[-44,-32])Ln(`M30 ${y} l12 3 M-30 ${y} l-12 3`,4,'brick');at(0,-60-up*42-purr,()=>{F('M-34 0 L-34 -48 L-14 -31 H10 L30 -48 V0 C28 27 -32 27 -34 0Z','coral',40,{shade:[['M-20 4 C-20 -6 16 -6 16 4 C16 18 -20 18 -20 4Z','snow',30]]});Ln('M-10 -30 v9 M-2 -31 v11 M6 -30 v9',4,'brick');for(const k of[-14,10])up===1?(F(oval(k,-6,7.5),'snow',20,{line:1.6,amp:.4}),dot(k,-6,3.4)):(c.strokeStyle=DARK,c.lineWidth=3,c.beginPath(),c.moveTo(k-5,-6),c.quadraticCurveTo(k,-1,k+5,-6),c.stroke());dot(-2,4,3.4,'oklch(.6 .15 14)');c.strokeStyle=DARK;c.lineWidth=1.6;c.beginPath();for(const s of[-1,1])for(const d of[0,6]){c.moveTo(-2+s*14,5+d);c.lineTo(-2+s*44,1+d*1.6)}c.stroke()})},1.08);if(!up)zzz(110,-70,lt);
   Ln('M0 -350 V40 M-150 -155 H150',8,'navy');Ln('M-150 -350 H150 V40 H-150Z',10,'navy');F(rect(-182,38,364,26),'pale',3);
   for(const d of[.15,.6]){const a=t-T.knock-d;if(a>0&&a<.7)wet(()=>fade(1-a/.7,()=>{for(let i=-1;i<2;i++){const A=Math.PI+i*.55;Ln(`M${-186+cos(A)*(40+a*34)} ${-150+sin(A)*(40+a*34)} L${-186+cos(A)*(64+a*50)} ${-150+sin(A)*(64+a*50)}`,6,'coral')}}))}
   if(g>0)wet(()=>{for(let i=0;i<16;i++){const A=-Math.PI*(.02+i/15*.96)+(i%2)*.05,r0=235+(i%2)*26,r1=r0+Math.round(g*8)*(9+4*rnd(i+v));if(sin(A)*r0-150>-560)Ln(`M${cos(A)*r0} ${-150+sin(A)*r0} L${cos(A)*r1} ${-150+sin(A)*r1}`,7,i%2?'gold':'yellow')}});
   Ln('M250 124 C300 40 236 -40 276 -130 C310 -210 240 -280 280 -390',3.6,'leaf');for(let i=0;i<20;i++){const x=262+sin(i*1.2)*30+rnd(i)*16,y=110-i*25,f=leafy(x,y,34,rnd(i+3)*6,.32);F(f.d,i%2?'leaf':'green',50,{line:1.8,amp:.8})}
   tufts(b,30,130,380,'leaf',12);for(const x of[-250,-215,-180,190,225])flower(x,118+x%3*4,x%2?'yellow':'coral',15)},
  front(b){corners(b,'green','leaf',230)}}
};
function zzz(x,y,lt){wet(()=>{for(let i=0;i<3;i++){const u=(lt*.45+i/3)%1;fade(sin(u*Math.PI),()=>at(x+u*34+i*3,y-u*70,()=>Ln('M0 0 H12 L0 14 H12',3.4,'navy'),.7+u*.7))}})}

/* Bangkok */
function far(){
 F('M-150 -640 C-196 -634 -222 -596 -212 -556 C-202 -516 -160 -498 -124 -514 C-168 -524 -190 -560 -182 -592 C-177 -614 -166 -630 -150 -640Z','blue',40);
 for(const[x,y,s]of[[-262,-430,7],[-60,-690,7],[-400,-430,6],[420,-690,8],[470,-480,6],[-640,-330,8],[-760,-520,6],[640,-620,9],[820,-430,7],[-900,-260,6]])if(!wordy(x,y))at(x,y,()=>Ln('M0 -10 V10 M-9 -4 L9 5 M-9 5 L9 -4',2.6,'gold'),s/7);
 /* Wat Arun */
 F('M-560 60 L-545 -46 L-506 -62 L-500 -122 C-448 -156 -404 -290 -386 -470 L-372 -566 L-358 -470 C-340 -290 -296 -156 -244 -122 L-238 -62 L-199 -46 L-184 60Z','pale',70,{shade:[['M-372 -570 C-340 -290 -296 -150 -180 60 H-372Z','blue',70]]});
 for(let i=0;i<8;i++){const u=i/8,w=mix(112,14,u**.5),y=-140-u*350;Ln(`M${-372-w} ${y} Q-372 ${y+12} ${-372+w} ${y}`,i%2?2.4:6,i%2?'pencil':'yellow')}
 Ln('M-545 -46 H-199 M-500 -122 H-244 M-372 -566 V-604',2.6);F('M-396 60 V-6 Q-372 -40 -348 -6 V60Z','navy',10);
 for(const[x,h]of[[-540,170],[-204,170]])F(`M${x-24} 60 C${x-22} ${20-h*.4} ${x-8} ${40-h*.8} ${x} ${20-h} C${x+8} ${40-h*.8} ${x+22} ${20-h*.4} ${x+24} 60Z`,'pale',80);
 for(const[x,y,R,s]of[[-760,-120,150,3],[640,-160,170,7],[-980,-60,130,5],[880,-70,130,9]]){F(`M${x-13} 60 L${x-9} ${y+40} H${x+9} L${x+15} 60Z`,'gold',85);F(blob(x,y,R,9,s),'green',50,{shade:[[blob(x+R*.35,y+R*.4,R*.75,7,s+4),'leaf',35]]})}}
function ground(b){F(`M${b.l} 42 C${b.l*.5} 24 -200 52 0 40 S${b.r*.6} 30 ${b.r} 46 V${b.b} H${b.l}Z`,'grass',4,{shade:[[`M${b.l} 330 Q0 250 ${b.r} 340 V${b.b} H${b.l}Z`,'green',6]]});
 for(let i=0;i<34;i++){const x=mix(b.l,b.r,rnd(i+4)),y=72+rnd(i+50)**1.6*300;Ln(`M${x} ${y} Q${x-6} ${y-14} ${x-13} ${y-22} M${x+4} ${y} V${y-30} M${x+8} ${y} Q${x+13} ${y-12} ${x+21} ${y-20}`,3.4,'leaf')}}
function house(){
 for(const x of[-40,45,135,225,310])F(`M${x-10} 30 H${x+10} V84 H${x-10}Z`,'navy',88);
 F('M-70 -384 H340 V42 H-70Z','blue',4,{shade:[['M-70 -384 H340 V-340 H-70Z','navy',4],['M290 -384 H340 V42 H290Z','blue',80]]});
 for(let y=-310;y<40;y+=46)Ln(`M-70 ${y} H340`,1.8);
 F('M135 -652 C55 -555 -62 -452 -166 -414 C-160 -392 -146 -380 -130 -372 H400 C416 -380 430 -392 436 -414 C332 -452 215 -555 135 -652Z','coral',58,{shade:[['M135 -652 C215 -555 332 -452 436 -414 L400 -372 H210Z','brick',118],['M-170 -416 L-130 -372 H400 L440 -416 L396 -398 H-126Z','brick',2]]});
 for(let j=0;j<4;j++){const y=-420-j*52,w=230-j*52;Ln(`M${135-w} ${y} `+Array.from({length:Math.round(w/22)},()=>'q22 20 44 0').join(' '),2)}
 Ln('M135 -652 Q128 -684 148 -700 M-166 -414 Q-192 -414 -196 -440 M436 -414 Q462 -414 466 -440',6,'brick')}
function bua(t){const near=seg(t,1.4,2.6),hold=io(seg(t,3.3-.5,3.3+.12)),go=io(seg(t,6.2-.1,6.2+.45)),wave=go>.9?sin(t*9)*10:0,k=t-3.3,pop=k>0&&k<1?sin(k*15)*Math.exp(-k*5)*.09:0,dip=seg(t,6.2-.4,6.2-.12)*(1-seg(t,6.2-.1,6.2+.12))*.07,happy=t>3.3+.15&&t<6.2-.3;
 at(140,-10,()=>{const tip=mix(-.07,.05,near)*(1-hold)+go*.05;
  c.save();c.rotate(tip);
  F('M-38 -104 C-56 -46 -52 -16 -40 6 H40 C52 -16 56 -46 38 -104Z','black',86);
  F('M-26 -40 Q-24 -58 -8 -59 H8 Q24 -58 26 -40 L34 8 H-34Z','pink',74,{shade:[['M8 -60 L40 -40 V10 H16Z','coral',60]]});
  F(oval(0,-86,36,35),'skin',30);
  const lk=[mix(-7,6,hold)+go*3,mix(-4,6,hold*(1-go))-go*4],blink=!happy&&(t%2.7)<.16;
  for(const x of[-13,13]){const X=x+lk[0],Y=-82+lk[1];if(happy)Ln(`M${x+4-6} -74 L${x+4} -82 L${x+4+6} -74`,4.4);else if(blink)Ln(`M${X-5} ${Y} H${X+5}`,3.6);else{c.fillStyle='oklch(.25 .03 265)';c.beginPath();c.arc(X,Y,4.8,0,TAU);c.fill();c.fillStyle=PAPER;c.beginPath();c.arc(X+1.6,Y-1.8,1.6,0,TAU);c.fill()}
   if(color){c.fillStyle=pat('blush',50);c.beginPath();c.ellipse(x*1.65+lk[0]*.6,-70+lk[1]*.5,8,6,0,0,TAU);c.fill()}}
  c.lineCap='round';c.strokeStyle='oklch(.33 .05 20)';c.lineWidth=3.2;c.beginPath();const mx=lk[0],my=-68+lk[1]*.6,mw=mix(4,8,Math.max(near*.6,hold));c.moveTo(mx-mw,my);c.quadraticCurveTo(mx,my+mix(3,11,hold),mx+mw,my);c.stroke();
  F('M-38 -78 C-46 -140 46 -140 38 -78 C30 -100 14 -106 -2 -110 C-10 -98 -24 -92 -38 -78Z','black',40);
  c.restore();
  const arm=(sx,ax,ay)=>{const p=new Path2D(`M${sx} -42 Q${sx+ax*.6+Math.sign(sx)*9} ${-42+ay*.4+12} ${sx+ax} ${-42+ay}`);c.lineCap='round';c.strokeStyle=pat('pencil',20);c.lineWidth=20;c.stroke(p);c.strokeStyle=PAPER;c.lineWidth=15;c.stroke(p);if(color){c.strokeStyle=pat('pink',50);c.stroke(p)}at(sx+ax,-42+ay,()=>F(oval(0,0,8.5),'skin',30,{line:2.2,amp:.6}))};
  arm(-22,mix(mix(-22,10,near*(1-hold)),56,hold*(1-go)),mix(mix(40,10,near*(1-hold)),0,hold*(1-go)));
  arm(22,mix(mix(24,30,near*(1-hold)),36,hold)+go*4,mix(mix(40,-8,near*(1-hold)),0,hold)-go*(56+wave*.4)+(go>.9?0:0));
 },1.4*(1-pop+dip),1.4*(1+pop-dip))}
function room(t){const lit=seg(t,3.3-.7,3.3+1.1),l=way('bangkok',Math.min(t,3.3));c.save();c.beginPath();c.rect(10,-325,260,287);c.clip();
 F('M4 -330 H276 V-34 H4Z','navy',38,{line:0});
 if(color&&lit>0){c.save();c.clip(shaky(blob(l[0],l[1],20+lit*330,11,4)));c.fillStyle=PAPER;c.fillRect(0,-335,280,300);c.fillStyle=pat('yellow',58);c.fillRect(0,-335,280,300);c.restore()}
 F('M34 -302 H98 V-222 H34Z','pale',30);Ln('M42 -236 L60 -268 L72 -248 L80 -258 L92 -236',3);
 Ln('M206 -226 H266',4);F('M214 -228 V-268 H225 V-228Z','coral',85);F('M228 -228 V-260 H238 V-228Z','green',85);F('M242 -228 L250 -264 L260 -261 L252 -228Z','pink',85);
 bua(t);c.restore()}
function sill(t){
 Ln('M10 -325 H270 V-38 H10Z',7,'navy');
 for(const[a,b]of[[-46,4],[276,326]]){F(`M${a} -329 H${b} V-36 H${a}Z`,'navy',86);for(let y=-296;y<-50;y+=34)Ln(`M${a+9} ${y} H${b-9}`,2,'pale')}
 F('M-10 -42 H290 V-20 H-10Z','pale',3);
 for(const[x,n]of[[24,0],[62,4]]){const sw=sin(t*1.6+x)*.05;at(x,-72,()=>{for(let i=-2;i<3;i++){const f=leafy(0,0,44+rnd(i+n+3)*16,-Math.PI/2+i*.42,.14);F(f.d,'green',60,{line:2,amp:.8})}},1,1,sw);F(`M${x-18} -76 H${x+18} L${x+12} -42 H${x-12}Z`,'coral',80)}
 Ln('M352 36 C392 -40 306 -110 356 -180 C392 -230 330 -270 360 -318',3.4,'leaf');
 for(let i=0;i<17;i++){const x=346+sin(i*1.3)*32+rnd(i)*20,y=30-i*21,f=leafy(x,y,34,rnd(i+3)*6,.3);F(f.d,'leaf',50,{line:1.8,amp:.8});if(i%2)F(blob(x+16,y-8,11,5,i),'pink',30,{line:1.8,amp:.7})}}
function tuk(){const j=(Math.floor(T0*12)%2)*2;at(-250,238,()=>{
  if(color){c.fillStyle=pat('navy',3);c.beginPath();c.ellipse(-8,2,132,9,0,0,TAU);c.fill()}
  at(0,-j,()=>{F('M-106 -84 V-172 H50 L66 -112 H-20 L-34 -84Z','pale',40,{line:0,bare:1});F('M-120 -34 V-86 H-32 L-12 -116 H70 L106 -62 V-34Z','yellow',18,{shade:[['M-120 -58 H110 V-30 H-120Z','coral',4]]});Ln('M-108 -86 V-174 M66 -116 L46 -174',5);F('M-130 -172 Q-40 -204 66 -172 V-158 H-130Z','blue',4);F(oval(96,-62,9),'gold',30,{amp:.7})});
  for(const x of[-78,66]){F(oval(x,-24,25),'black',30);F(oval(x,-24,9),'pale',30,{amp:.6})}
  for(let i=0;i<3;i++){const u=(T0*.9+i/3)%1;c.globalAlpha=1-u;Ln(oval(-142-u*46,-40-u*22,5+u*11),2.2);c.globalAlpha=1}},1.05)}

/* ---------- the camera, the coloring in, and the light ---------- */
const PALK=['teal','coral','yellow','pink','green','gold'];
let B1,B2,FPS=12,lastF=-1,lastM='',heavy=0;
const mkc=()=>{const e=document.createElement('canvas');e.width=cv.width;e.height=cv.height;return e};
const inTrip=t=>{for(let i=0;i<N_-1;i++)if(t>T[K_[i]][1]&&t<T[K_[i+1]][0])return i;return -1};
/* one long sheet of paper: each trip slides to the drawing on the right */
function camAt(i,t){const k=K_[i],[E,X]=T[k],tt=cl(t,E,X),P=W*1.07;let ox=0;
 if(i&&t<E)ox=P*(1-io(seg(t,T[K_[i-1]][1],E)));else if(i<N_-1&&t>X)ox=-P*io(seg(t,X,T[K_[i+1]][0]));
 let x=mix(-60,60,seg(tt,E,X)),y=0,z=1;
 if(k==='bangkok'){const b=io(seg(tt,T.catch-1.6,T.catch+.4))*(1-io(seg(tt,T.send,T.send+1.4)));x=mix(x,130,b*.85);y=-70*b;z=1+(land?.24:.34)*b}
 if(k==='window'){const b=io(seg(tt,E+.3,T.knock+.6));x=mix(-60,0,b);y=-80*b;z=1+(land?.04:.12)*b}
 if(k==='taipei'){const b=io(seg(tt,E+2.2,E+4.4))*(1-io(seg(tt,E+5.5,X)));y=-70*b}
 return{x,y,z,ox}}
const px=(k,x,y,p=1)=>{const s=S*(1+(k.z-1)*p);return[W/2+k.ox+(x-k.x*p)*s,GY+(y-k.y*p)*s,s]};
function light(ts,t){let i=0;while(i<N_-1&&ts>=T[K_[i+1]][0])i++;const g=j=>{const k=K_[j],w=way(k,ts-T[k][0]);return px(camAt(j,t),w[0],w[1])};
 if(i<N_-1&&ts>T[K_[i]][1]){const u=io(seg(ts,T[K_[i]][1],T[K_[i+1]][0])),a=g(i),b=g(i+1);return[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]}return g(i)}
function layer(k,p,f){const s=S*(1+(k.z-1)*p);c.save();c.translate(W/2-k.x*p*s,GY-k.y*p*s);c.scale(s,s);f({l:-W/2/s+k.x*p-30,r:W/2/s+k.x*p+30,b:(H-GY)/s+k.y*p+30});c.restore()}
function scribbled(k,kk,lt){const P=PLACE[k],sl=P.slow||80;layer(kk,1,()=>{c.strokeStyle='#000';c.lineCap='round';const end=Math.min(lt,P.key+.1);for(let ts=-.9;ts<end;ts+=.3){const l=way(k,ts),a=lt-ts,r=70*Math.min(1,a*2)+Math.max(0,a-.5)**1.7*(ts>P.key-.35?(land?520:320):sl);if(r<6||r>2600&&ts<end-.3)continue;const g=Math.max(11,r/16),n=Math.ceil(r/g),A=-1.02+.12*sin(ts*3);c.lineWidth=g*1.5;c.beginPath();
  for(let i=-n;i<=n;i++){const o=i*g,h=Math.sqrt(Math.max(0,r*r-o*o)),e=q=>(rnd(i*3+q+ts*10)-.35)*Math.min(70,r*.34),x0=-h-e(1),x1=h+e(2);c.moveTo(l[0]+cos(A)*x0-sin(A)*o,l[1]+sin(A)*x0+cos(A)*o);c.lineTo(l[0]+cos(A)*x1-sin(A)*(o+g*.5),l[1]+sin(A)*x1+cos(A)*(o+g*.5))}c.stroke()}})}
function paintPlace(i,t,buf){const k=K_[i],P=PLACE[k],lt=t-T[k][0],kk={...camAt(i,t),ox:0},g=buf.getContext('2d'),full=lt>P.key+3.2;
 const pass=(x,col)=>{c=x;color=col;c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=PAPER;c.fillRect(0,0,W,H);layer(kk,.6,P.far);layer(kk,1,b=>P.mid(b,lt));layer(kk,1.3,P.front);if(P.over)layer(kk,1.1,b=>P.over(b,lt))};
 if(full)pass(g,true);else{pass(g,false);if(lt>-.9){pass(oc,true);c=kc;kc.setTransform(D,0,0,D,0,0);kc.clearRect(0,0,W,H);scribbled(k,kk,lt);oc.setTransform(1,0,0,1,0,0);oc.globalCompositeOperation='destination-in';oc.drawImage(K,0,0);g.setTransform(1,0,0,1,0,0);g.drawImage(O,0,0)}}
 c=M;color=true}
/* the ragged side of a drawing, where the crayon stops and the paper goes on */
function rag(x,s){c.strokeStyle=PAPER;c.lineCap='round';c.lineWidth=11;c.beginPath();for(let y=-4,i=0;y<H+12;y+=8.5,i++){const d=6+rnd(i*7+3)*20+(rnd(i+90)>.8?18:0);c.moveTo(x-s*30,y+4*s);c.lineTo(x+s*d,y-d*.14)}c.stroke()}
function spark(t){const a=light(t,t),b=io(seg(t,.1,1)),held=Math.max(seg(t,T.catch-.1,T.catch+.2)*(1-seg(t,T.send,T.send+.2)),seg(t,T.newyork[0]+2.4,T.newyork[0]+2.6)*(1-seg(t,T.newyork[0]+3.4,T.newyork[0]+3.6)),seg(t,T.knock-.5,T.knock)*(1-seg(t,T.glow,T.glow+.5))*.8),kn=t>T.knock&&t<T.glow?Math.max(0,sin(seg(t,T.knock+.05,T.knock+.3)*Math.PI),sin(seg(t,T.knock+.5,T.knock+.75)*Math.PI))*16*a[2]:0,s=a[2]*mix(.4,1,b),x=a[0]+kn,y=a[1],pu=1+(CALM?0:.08*sin(t*5));
 c.save();c.lineCap='round';let p=[x,y];for(let i=1;i<26;i++){const ts=t-i*.06;if(ts<0)break;const r=light(ts,t),u=1-i/26;if(Math.hypot(r[0]-p[0],r[1]-p[1])>.4){c.save();c.scale(S,S);c.strokeStyle=pat(i%5<3?'yellow':'gold',30);c.lineWidth=3+11*u;c.beginPath();c.moveTo(p[0]/S,p[1]/S);c.lineTo(r[0]/S,r[1]/S);c.stroke();c.restore()}p=r}
 c.translate(x,y);c.scale(s,s);c.fillStyle=pat('glow',50+v*20);c.fill(new Path2D(blob(0,0,mix(58,38,held)*pu,9,v*9)));
 c.strokeStyle=pat('gold',30);c.lineWidth=4.5;for(let i=0;i<9;i++){const A=i/9*TAU+v*.22,r=mix(33,24,held),q=r+11+5*rnd(i+v);c.beginPath();c.moveTo(cos(A)*r,sin(A)*r);c.lineTo(cos(A)*q,sin(A)*q);c.stroke()}
 const q=shaky(oval(0,0,held>.5?16:20),1);c.fillStyle=PAPER;c.fill(q);c.fillStyle=pat('yellow',50);c.fill(q);ink(q,3.4,'gold');c.restore()}
/* ---------- drawing one moment ---------- */
const clockAt=t=>Math.floor(t*FPS+1e-6)/FPS;
function draw(t,force){const tr=inTrip(t),e=t-T.globe,f=Math.floor(t*FPS+1e-6),tq=clockAt(t),fresh=force||f!==lastF;if(on)ui(t);if(!fresh&&tr<0)return;
 T0=tq;v=Math.floor(tq*5)%3;let i=0;while(i<N_-1&&t>=T[K_[i+1]][0])i++;
 if(fresh){lastF=f;const a=performance.now();if(e<1.6){paintPlace(i,Math.min(tq,T.globe+1.6),B1);if(tr>=0)paintPlace(tr+1,tq,B2)}heavy=heavy*.9+(performance.now()-a)*.1}
 c=M;color=true;c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=PAPER;c.fillRect(0,0,W,H);
 if(e<1.6){const z=e>0?1-.45*io(seg(e,0,1.5)):1,al=1-io(seg(e,.2,1));fade(al,()=>{c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);const x1=tr>=0?camAt(tr,t).ox:0;c.drawImage(B1,x1,0,W,H);
   if(tr>=0){const x2=camAt(tr+1,t).ox;c.drawImage(B2,x2,0,W,H);rag(x1+W,-1);rag(x2,1)}if(e>0){rag(0,1);rag(W,-1)}
   spark(tr>=0?t:Math.min(tq,T.globe+1.6));c.restore()})}
 if(e>0)earth(tq);if(on&&t<.7)fade(1-seg(t,0,.7),()=>{c.fillStyle=PAPER;c.fillRect(0,0,W,H)})}
function size(){const w=innerWidth,h=cv.clientHeight||innerHeight;if(w===W&&h===H)return;const same=w===W&&Math.abs(h-H)<90;W=w;H=h;D=Math.min(devicePixelRatio||1,2);land=W>=H;cv.width=W*D;cv.height=H*D;GY=H*.66;{const p=!land,cb=Math.max(H*.09,64)+1.15*(p?Math.min(58,Math.max(34,W*.096)):Math.min(64,Math.max(28,H*.07)))+6+34*(!p&&W<900?2:1);S=Math.min(W/900,H/1300);/* in-between windows: keep the tall things below the words */if(p||W<H*1.5)S=Math.min(S,(GY-cb)/(p?810:660))}O=mkc();oc=O.getContext('2d');K=mkc();kc=K.getContext('2d');B1=mkc();B2=mkc();N=Math.max(256,Math.round(TILE*S*D));PT_={};TOOTH=tooth();warm=[];for(const k in BOX)for(let i=0;i<3;i++)warm.push([k,i]);lastF=-1}
let warm=[];function mixCrayons(n=1){while(n--&&warm.length){const[k,i]=warm.shift(),o=v;v=i;c=M;pat(k);v=o}}

/* ---------- the Earth ---------- */
const LANDS=[[-168,66,-156,71,-125,70,-95,72,-82,68,-94,59,-82,52,-79,55,-77,62,-65,59,-56,52,-66,45,-70,42,-75,36,-81,31,-80,25,-84,30,-97,27,-97,20,-88,21,-88,16,-83,10,-79,9,-86,12,-95,16,-106,22,-113,30,-117,33,-124,40,-124,48,-133,56,-150,60,-164,55,-158,59,-166,62],
[-79,9,-71,12,-60,9,-50,1,-35,-6,-39,-16,-48,-27,-57,-37,-65,-42,-68,-53,-74,-50,-72,-32,-71,-18,-81,-5,-78,2],
[-17,15,-16,24,-6,35,10,37,20,32,32,31,37,20,43,12,51,12,40,-4,40,-16,33,-27,26,-34,18,-34,12,-17,9,0,8,4,-8,5],
[-9,37,-9,43,-1,44,-4,48,3,51,8,54,11,57,6,59,8,63,20,70,40,67,60,69,75,73,105,77,140,73,170,69,180,66,163,58,156,52,160,61,140,55,135,44,128,38,126,35,122,40,118,38,122,31,118,24,108,20,109,12,105,9,100,13,103,2,99,8,97,17,90,22,80,14,77,8,73,18,67,25,57,26,50,30,56,24,59,22,45,13,39,21,34,29,36,36,27,37,23,37,19,42,13,45,18,40,15,38,9,44,3,43,-1,37],
[114,-22,122,-18,131,-12,137,-16,142,-11,146,-19,153,-27,150,-37,141,-38,131,-32,116,-35],[-5,50,1,51,0,53,-3,58,-5,57,-4,54],[130,32,136,34,141,36,142,43,140,41,136,36],[-45,60,-22,70,-20,80,-55,81,-68,76,-53,68],[109,1,117,6,118,1,115,-4],[95,5,105,-5,103,-1],[131,-1,141,-3,150,-10,140,-8],[44,-20,49,-13,49,-18,46,-25],[173,-35,178,-38,170,-46,167,-45],[120,22,122,25,120.5,24.5],[120,18,122,14,125,7,122,8]
].map(a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i],a[i+1]]);return r});
const PT={kiribati:[-157,2],taipei:[121.5,25],bangkok:[100.5,13.7],london:[0,51.5],newyork:[-74,40.7],la:[-118,34]};
const TZ={'Asia/Taipei':PT.taipei,'Asia/Bangkok':PT.bangkok,'Europe/London':PT.london,'America/New_York':PT.newyork,'America/Los_Angeles':PT.la,'America/Chicago':[-88,42],'Asia/Singapore':[104,1.3],'Asia/Hong_Kong':[114,22],'Asia/Shanghai':[121,31],'Asia/Tokyo':[140,35.7],'Asia/Seoul':[127,37.5],'Europe/Paris':[2.3,48.9],'Australia/Sydney':[151,-34]};
let HOME=TZ[Intl.DateTimeFormat().resolvedOptions().timeZone]||[cl(-new Date().getTimezoneOffset()/4,-180,180),25];
const vec=([o,a])=>{o*=TAU/360;a*=TAU/360;return[cos(a)*sin(o),sin(a),cos(a)*cos(o)]};
const inPoly=(p,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])r=!r;return r};
const LV=LANDS.map(p=>{const r=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/4));for(let k=0;k<n;k++)r.push(vec([mix(a[0],b[0],k/n)+sin(k*9+i)*.4,mix(a[1],b[1],k/n)+cos(k*7+i)*.4]))});return r});
const DOTS=[];for(let i=0;DOTS.length<620&&i<9000;i++){const p=[rnd(i)*360-180,Math.asin(rnd(i+5e3)*1.75-.8)*360/TAU];if(p[1]<68&&LANDS.some(l=>inPoly(p,l)))DOTS.push({v:vec(p),r:rnd(i+77)})}
const slerp=(a,b,u)=>{const w=Math.acos(cl(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),k=sin(w)||1,x=sin((1-u)*w)/k,y=sin(u*w)/k;return a.map((v,i)=>v*x+b[i]*y)};
const ROUTE=[];{const n=Object.keys(PT);n.forEach((k,i)=>{const a=vec(PT[k]),b=vec(PT[n[(i+1)%n.length]]);for(let u=0;u<1;u+=1/40)ROUTE.push([slerp(a,b,u).map(v=>v*(1+.05*sin(u*Math.PI))),{kiribati:'teal',taipei:'coral',bangkok:'yellow',london:'teal',newyork:'pink',la:'coral'}[k]])})}
let taps=[],G=null;
function earthRoom(){const a=$('#end').getBoundingClientRect(),b=$('#foot').getBoundingClientRect();if(land||!a.height||!b.height)return[Math.min(W*.42,H*.24),H*.645];const top=a.bottom+16,low=b.top-16;return[Math.max(80,Math.min(W*.42,(low-top)/2)),(top+low)/2]}
function earth(t){const room=earthRoom(),e=t-T.globe,u=out(seg(e,.2,2.6)),R0=land?Math.min(H*.37,W*.24):room[0],R=R0*mix(4,1,u),X=land?W*.72:W/2,Y=mix(H*.5,land?H*.5:room[1],u),q=R/S,k=R/R0;
 const lon=(HOME[0]-(CALM?0:Math.max(0,e-1.5)*5))*TAU/360,lat=mix(HOME[1],HOME[1]*.45+4,u)*TAU/360,cL=cos(lon),sL=sin(lon),cA=cos(lat),sA=sin(lat);
 const pr=v=>{const x=v[0]*cL-v[2]*sL,z=v[0]*sL+v[2]*cL;return[x,v[1]*cA-z*sA,v[1]*sA+z*cA]};G={R,X,Y,cL,sL,cA,sA};
 fade(seg(e,.75,1.5),()=>{c.save();c.translate(X,Y);c.scale(S,S);
  for(let i=0;i<14;i++){const a=i/14*TAU+.3,r=q*(1.13+.3*rnd(i+3));if(land||Math.abs(sin(a)*r)<q*.96)star5(cos(a)*r,sin(a)*r,6+3*rnd(i))}
  const ball=()=>shaky(oval(0,0,100),.7);c.save();c.scale(q/100,q/100);const bp=ball();c.fillStyle=PAPER;c.fill(bp);c.clip(bp);c.scale(100/q,100/q);
  c.fillStyle=pat('sea',-18);c.fillRect(-q-9,-q-9,q*2+18,q*2+18);c.fillStyle=pat('blue',-30);c.fill(new Path2D(`M${q*.5} ${-q*.95} C${q*.95} ${-q*.2} ${q*.6} ${q*.7} ${-q*.4} ${q} H${q*1.1} V${-q}Z`));
  for(const l of LV){let any=0;c.beginPath();l.forEach((v,i)=>{let[x,y,z]=pr(v);if(z<0){const k=1/(Math.hypot(x,y)||1);x*=k;y*=k}else any=1;i?c.lineTo(x*q,-y*q):c.moveTo(x*q,-y*q)});if(any){c.closePath();c.fillStyle=PAPER;c.fill();c.fillStyle=pat('green',58);c.fill();c.strokeStyle=pat('pencil',20);c.lineWidth=2.6;c.lineJoin='round';c.stroke()}}
  const hv=vec(HOME),lamp=(x,y,s,kk)=>{c.fillStyle='oklch(.96 .05 92)';c.fillRect(x*q-s/2,-y*q-s/2,s,s);c.fillStyle=pat(kk,30);c.fillRect(x*q-s/2,-y*q-s/2,s,s)};
  for(const d of DOTS){if(d.r>.62)continue;const[x,y,z]=pr(d.v);if(z<.05)continue;const a=Math.acos(cl(d.v[0]*hv[0]+d.v[1]*hv[1]+d.v[2]*hv[2],-1,1));if(e-1.6>a*1.6+d.r*.7)lamp(x,y,(10+d.r*8)*Math.min(k,2)*cl(z*3,.4),d.r<.45?'yellow':d.r<.54?'coral':'pink')}
  for(const tp of taps)for(let i=0;i<14;i++){const[x,y,z]=pr(tp.v[i]);if(z>.05&&t-tp.t>i*.03)lamp(x,y,16,i%3?'yellow':tp.col)}
  c.restore();c.save();c.scale(q/100,q/100);ink(ball(),3.2*100/q);c.restore();
  c.lineCap='round';const n=Math.floor(ROUTE.length*seg(e,.9,3.4));for(let i=1;i<n;i++){const a=pr(ROUTE[i-1][0]),b=pr(ROUTE[i][0]);if(a[2]<.06||b[2]<.06)continue;for(const[w,kk]of[[13,0],[9,ROUTE[i][1]]]){c.lineWidth=w;c.strokeStyle=kk?pat(kk,30):PAPER;c.beginPath();c.moveTo(a[0]*q,-a[1]*q);c.lineTo(b[0]*q,-b[1]*q);c.stroke()}}
  for(const k in PT){const[x,y,z]=pr(vec(PT[k]));if(z>0)at(x*q,-y*q,()=>F(oval(0,0,10),'coral',30,{amp:.6}))}
  for(const tp of taps){const[x,y,z]=pr(tp.o);if(z>-.1)burst(x*q,-y*q,t-tp.t,q*.42,tp.col,16,0,TAU,Math.round(tp.t*10))}
  const h=pr(hv);if(h[2]>0)at(h[0]*q,-h[1]*q,()=>{c.strokeStyle=pat('gold',30);c.lineWidth=5;for(let i=0;i<9;i++){const A=i/9*TAU+v*.22;c.beginPath();c.moveTo(cos(A)*22,sin(A)*22);c.lineTo(cos(A)*33,sin(A)*33);c.stroke()}F(oval(0,0,14),'yellow',50,{amp:.7})});
  c.restore()})}
cv.addEventListener('pointerdown',ev=>{if(!on||T0<T.text||!G)return;const x=(ev.clientX-G.X)/G.R,y=-(ev.clientY-G.Y)/G.R,d=x*x+y*y;if(d>1.15)return;const k=d>.96?Math.sqrt(.96/d):1,a=x*k,b=y*k,z=Math.sqrt(1-a*a-b*b);
 const un=(a,b,z)=>{const y=b*G.cA+z*G.sA,w=z*G.cA-b*G.sA;return[a*G.cL+w*G.sL,y,w*G.cL-a*G.sL]};
 const v=[];for(let i=0;i<14;i++){const A=rnd(i+T0+taps.length)*TAU,r=.03+rnd(i*3+T0+taps.length)*.13,X=a+cos(A)*r,Y=b+sin(A)*r;v.push(un(X,Y,Math.sqrt(Math.max(0,1-X*X-Y*Y))))}
 taps.push({t:T0,o:un(a,b,z),v,col:PALK[taps.length%6]});if(taps.length>40)taps.shift();snd.tap(taps.length)});


/* ---------- sound ----------
   Real clips can replace the made ones: put a file in sounds/ and list it here, e.g. {rain:'sounds/rain.mp3'} */
const SOUND_FILES={};
let ac,master,noiseB,muted=false;const buf={};
const snd={
 init(){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  master=ac.createGain();master.gain.value=muted?0:.8;master.connect(ac.destination);noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const k in SOUND_FILES)fetch(SOUND_FILES[k]).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>buf[k]=b).catch(()=>{})},
 clip(k,v=.7){if(!ac||!buf[k])return false;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];g.gain.value=v;s.connect(g).connect(master);s.start();return true},
 note(f,v=.14,len=1.8,type='sine'){if(!ac)return;const n=ac.currentTime;[[1,v],[3.98,v*.16]].forEach(([m,g],i)=>{const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f*m;a.gain.setValueAtTime(0,n);a.gain.linearRampToValueAtTime(g,n+.006);a.gain.exponentialRampToValueAtTime(.0001,n+(i?len*.25:len));o.connect(a).connect(master);o.start(n);o.stop(n+len)})},
 noise(len,f0,f1,v,type='lowpass',att=.01){if(!ac)return;const n=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB;s.loop=true;f.type=type;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+len);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+att);g.gain.setValueAtTime(v,n+Math.max(att,len*.55));g.gain.linearRampToValueAtTime(0,n+len);s.connect(f).connect(g).connect(master);s.start(n);s.stop(n+len)},
 pop(){this.clip('firework',.5)||this.noise(.5,900,70,.22)},
 tap(i){this.note([523,587,698,784,880,1047][i%6],.13,1.6);this.pop()}
};
const EV=[];const ev=(t,f)=>EV.push([t,f]);
/* small sounds only; the music is the song below */
{const E=k=>T[k][0];
 for(const x of[.1,2.6])ev(x,()=>snd.clip('waves')||snd.noise(3,300,900,.07,'lowpass',1.3));
 for(let k=0;k<7;k++)ev(E('taipei')+4.5+k*.24,()=>snd.pop());
 ev(T.send,()=>snd.noise(.6,900,3000,.05,'bandpass',.15));
 ev(E('london')-.6,()=>snd.clip('rain')||snd.noise(7.2,2600,2600,.03,'highpass',.9));for(let i=0;i<2;i++)ev(E('london')+5.6+i*.9,()=>snd.clip('bell')||snd.note(110,.3,3));
 ev(E('newyork')+5.3,()=>{snd.clip('cheer')||snd.noise(2,900,1300,.05,'bandpass',.4);snd.pop()});ev(E('newyork')+5.7,()=>snd.pop());ev(E('newyork')+6.1,()=>snd.pop());
 ev(E('la'),()=>snd.clip('crickets',.5));for(let i=0;i<5;i++)for(let j=0;j<3;j++)ev(E('la')+.2+i*1+j*.07,()=>{if(!buf.crickets)snd.note(2250,.01,.09)});
 ev(T.knock+.15,()=>snd.clip('knock')||snd.noise(.09,700,180,.5));ev(T.knock+.6,()=>buf.knock||snd.noise(.09,700,180,.5));
 EV.sort((a,b)=>a[0]-b[0])}


/* ---------- run ---------- */
let on=false,last=0,ei=0,capKey='',frozen=q.has('t')?+q.get('t'):null;
/* ---------- the song: our own warm, slightly wistful tune, timed to the story ----------
   Swap in another recording by changing SONG_FILE. tools/song-maker.js made this one. */
const SONG_FILE='sounds/song.m4a?v=4';
let song=null,songSrc=null,songAt=0;
const songReady=fetch(SONG_FILE).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,44100).decodeAudioData(b,y,n))).catch(()=>null).then(b=>song=b);
function stopSong(){if(songSrc){try{songSrc.stop()}catch(e){}songSrc=null}}
function startSong(){stopSong();songReady.then(()=>{if(!ac||!song||!on||frozen!==null)return;const go=()=>{if(songSrc||!on)return;const s=ac.createBufferSource();s.buffer=song;s.connect(master);const off=clock;if(off<song.duration)s.start(0,off);songSrc=s;songAt=ac.currentTime-off};ac.state==='running'?go():ac.resume().then(go)})}

const cap=$('#cap'),end=$('#end'),foot=$('#foot'),gate=$('#gate'),mute=$('#mute');
const nm=$('#nm'),pl=$('#pl'),title=()=>$('#gate b').textContent=nm.value.trim()?`For ${nm.value.trim()}`:'For you';
const city0=ask_('city');nm.value=NAME;pl.value={la:'Los Angeles',newyork:'New York',nyc:'New York'}[city0.toLowerCase()]||city0;
/* someone sent this. If it was made for one friend there is nothing to fill in; a link for lots of friends asks each one's name */
if(FROM){$('#gate span').textContent=`from ${FROM}`;if(NAME){$('#gate .ask').hidden=true;$('#gate').classList.add('sent')}$('#end p').textContent="Wherever you're celebrating tonight, I'm sending you a little light for the year ahead.";$('.love').textContent=`Love, ${FROM}`;$('#make').textContent=`Draw ${FROM} a card`}else $('.love').hidden=true;
addEventListener('hashchange',()=>location.reload());
nm.oninput=title;title();who(nm.value,pl.value);
for(const[,n]of PLACES)for(const x of n){const o=document.createElement('option');o.value=x;$('#places').append(o)}
function ui(t){const k=on?caption(t):null,id=k?k[2]:'';if(k&&id!==capKey){cap.children[0].textContent=k[2];cap.children[1].textContent=k[3]}capKey=id;
 cap.style.opacity=k?Math.min(seg(t,k[0],k[0]+.35),1-seg(t,k[1]-.3,k[1])):0;
 end.classList.toggle('on',on&&t>=T.text);foot.classList.toggle('on',on&&t>=T.foot)}
let idle=0,clock=0,reh=0,rehT=0;
/* draw every place once, out of sight, so nothing stutters later */
function rehearse(){if(reh>=N_*3||(on&&performance.now()-rehT<400))return;rehT=performance.now();const i=Math.floor(reh/3),o=v,ot=T0;v=reh%3;T0=T[K_[i]][0]+PLACE[K_[i]].key+3.3;paintPlace(i,T0,B2);v=o;T0=ot;reh++}
function loop(n){if(typeof cardOpen!=='undefined'&&cardOpen&&(frozen!==null||clock>T.foot)){last=n;if(frozen===null&&songSrc)clock=ac.currentTime-songAt;return requestAnimationFrame(loop)}const dt=Math.min(.1,(n-last)/1000||0);last=n;
 if(!on){idle+=dt;if(warm.length)mixCrayons(3);else rehearse();draw(1.1+.35*sin(clockAt(idle)*.6))}
 else{if(frozen===null){clock+=dt;if(songSrc&&ac.state==='running'){const d=ac.currentTime-songAt-clock;clock+=Math.abs(d)>.2?d:d*.12}}const t=frozen??clock;while(frozen===null&&ei<EV.length&&EV[ei][0]<=t){if(t-EV[ei][0]<.3)EV[ei][1]();ei++}if(heavy>62&&FPS>8&&t>4){FPS=8;heavy=0}if(warm.length)mixCrayons(1);else if(inTrip(t)<0&&t<T.globe)rehearse();draw(t)}
 requestAnimationFrame(loop)}
function play(){on=true;clock=T0=0;lastF=-1;ei=0;taps=[];capKey='';gate.hidden=true;mute.hidden=false;if(!ac)snd.init();ac&&ac.resume();startSong()}
gate.onsubmit=e=>{e.preventDefault();document.activeElement?.blur();who(nm.value,pl.value);play()};$('#again').onclick=play;
mute.onclick=()=>{muted=!muted;mute.textContent=muted?'Sound off':'Sound on';mute.setAttribute('aria-pressed',muted);if(ac)master.gain.setTargetAtTime(muted?0:.8,ac.currentTime,.03)};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
addEventListener('resize',size);size();
window.__story={T,get at(){return[clock,songSrc?ac.currentTime-songAt:null,ac&&ac.state]},get song(){return song},get heavy(){return[heavy,FPS]},sheet(ts,w,cols){mixCrayons(999);frozen=ts[0];on=true;gate.hidden=true;cap.hidden=end.hidden=foot.hidden=true;let o=$('#sheet');if(!o){o=document.createElement('canvas');o.id='sheet';document.body.append(o)}const h=w*H/W,R=Math.ceil(ts.length/cols);o.width=w*cols*2;o.height=h*R*2;o.style.cssText=`position:fixed;left:0;top:0;z-index:9;width:${w*cols}px;height:${h*R}px`;const x=o.getContext('2d');ts.forEach((v,i)=>{draw(v,1);x.drawImage(cv,(i%cols)*w*2,Math.floor(i/cols)*h*2,w*2-4,h*2-4)})},seek(t){frozen=t;on=true;gate.hidden=true;mute.hidden=false;clock=t;draw(t,1)}};
if(frozen!==null){document.body.classList.add('still');window.__story.seek(frozen)}
if(q.has('share'))mute.hidden=true;
requestAnimationFrame(loop);
