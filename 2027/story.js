'use strict';
/* Midnight finds you, crayon version. Someone on a rooftop lets a light go; it picks up a wish in 8 places and finds you. Each place is a pencil sketch until the light colors it in. Every frame is worked out from one clock, t, in seconds.
   Easy things to change: STOPS (how long each place lasts), caption(), WAY (where the light goes), SOUND_FILES. */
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
 const own={taipei:['taipei'],bangkok:['bangkok','กรุงเทพ','กรุงเทพฯ'],mumbai:['mumbai','bombay'],dubai:['dubai'],rio:['rio de janeiro','rio'],london:['london'],newyork:['new york','new york city','nyc','brooklyn'],la:['los angeles','la','santa monica']};for(const c_ in own)if(own[c_].some(n=>plain(n)===p||plain(n)===plain(PLACE_.split(',')[0])))CITY=c_;
 $('#end h1').textContent=NAME?`Happy New Year, ${NAME}!`:'Happy New Year!';for(const e of document.querySelectorAll('.crayon'))e.dataset.t=e.textContent}
const COARSE=matchMedia('(pointer:coarse)').matches;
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
const LETGO=2.1,EACH=3.9,GO=1.6;
const STOPS=[['home',.01,GO],['start',4.6,GO],...['taipei','bangkok','mumbai','dubai','london','rio','newyork','la'].map(k=>[k,EACH,GO]),['window',7.2,0]];
const T={},N_=STOPS.length,K_=STOPS.map(s=>s[0]);
{let t=0;for(const[k,dw,tr]of STOPS){T[k]=[t,t+dw];t=T[k][1]+tr}
 T.knock=T.window[0]+1.5;T.glow=T.window[0]+2.8;T.globe=T.window[1];T.jump=T.globe+3.8;T.text=T.jump+.35;T.foot=T.text+1.6}
/* the scenes were drawn at a quicker pace. loc() turns real seconds after arriving into the scene's own seconds, smoothly, so EACH and GO can change freely. when() goes the other way */
const PACE=k=>k==='start'?[3.9,4.6]:[3.1,EACH];
function loc(k,d){if(k==='home'||k==='window')return d;const[a,b]=PACE(k),g=.9/GO,m=a/b,mm=2*g*m/(g+m);if(d<=-GO)return -.9+(d+GO)*g;if(d>=b+GO)return a+.9+(d-b-GO)*g;
 const[x,h,y,q,m0,m1]=d<0?[-GO,GO,-.9,.9,g,mm]:d<b?[0,b,0,a,mm,mm]:[b,GO,a,.9,mm,g],u=(d-x)/h,u2=u*u,u3=u2*u;return y+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*q+(u3-u2)*h*m1}
function when(k,l){let a=-GO,b=PACE(k)[1]+GO;for(let i=0;i<30;i++){const m=(a+b)/2;loc(k,m)<l?a=m:b=m}return T[k][0]+a}
T.send=when('start',LETGO);

/* ---------- where the light goes, and why. [seconds after arriving, x, y] ---------- */
const WAY={
 home:[[0,0,-58]],
 start:[[-.9,0,-260],[0,0,-70],[LETGO-.25,0,-64],[LETGO,0,-84],[2.6,-70,-260],[3.1,60,-400],[3.9,300,-470],[4.8,600,-300]],
 taipei:[[-.9,-560,300],[0,-330,40],[.45,-192,-140],[.8,-40,-180],[1.1,190,-330],[1.4,70,-520],[1.7,130,-712],[2.3,260,-560],[3.1,330,-380],[4,600,-100]],
 bangkok:[[-.9,-600,-300],[0,-330,-180],[.45,-230,-60],[.8,-195,-52],[1.3,-120,-52],[1.8,20,-52],[2.3,120,-54],[2.7,215,-150],[3.1,300,-330],[4,600,-460]],
 mumbai:[[-.9,-600,-240],[0,-380,-60],[.3,-300,-20],[.55,-250,60],[.82,-120,-30],[1.1,40,130],[1.42,170,-60],[1.75,262,-170],[2.3,200,-380],[3.1,340,-470],[4,620,-300]],
 dubai:[[-.9,-600,120],[0,-330,40],[.35,-150,-60],[.65,150,-190],[.95,-120,-330],[1.25,90,-470],[1.5,-50,-620],[1.75,0,-812],[2.1,0,-812],[2.6,170,-640],[3.1,330,-470],[4,620,-420]],
 london:[[-.9,-600,-460],[0,-370,-260],[.4,-215,-150],[.75,-60,-250],[1.1,70,-60],[1.4,125,96],[2.3,125,96],[2.6,20,-40],[2.8,40,-250],[3.1,170,-400],[4,600,-420]],
 rio:[[-.9,-600,-240],[0,-400,-60],...[.55,1.05,1.55,2.05].flatMap((h,i)=>[[h,-285+i*190,-90],[h+.25,-190+i*190,40]]),[2.6,390,-160],[3.1,360,-360],[4,620,-520]],
 newyork:[[-.9,-560,-640],[0,-330,-420],[.4,-170,-270],[.75,60,-480],[1,190,-612],[1.9,190,-450],[2.3,240,-520],[3.1,350,-400],[4,620,-80]],
 la:[[-.9,-600,-300],[0,-390,-60],[.5,-300,60],[.9,-170,-60],[1.3,-60,-70],[1.8,60,-60],[2.4,190,-190],[3.1,320,-320],[4,560,-100]],
 window:[[-1.6,-580,-260],[0,-370,20],[.6,-280,60],[1.5,-176,-150],[2.8,-176,-150],[3.35,-90,-270],[3.9,0,-170],[7.2,0,-170]]};
function way(k,tau){const w=WAY[k];
 if(tau<=w[0][0])return[w[0][1],w[0][2]];const n=w.length;if(tau>=w[n-1][0])return[w[n-1][1],w[n-1][2]];let i=0;while(tau>w[i+1][0])i++;
 const a=w[i],b=w[i+1],p=w[i-1]||a,r=w[i+2]||b,h=b[0]-a[0],u=(tau-a[0])/h,same=(x,y)=>x[1]===y[1]&&x[2]===y[2];
 return[1,2].map(j=>{const m0=same(a,b)||same(p,a)?0:(b[j]-p[j])/(b[0]-p[0]||1)*h,m1=same(a,b)||same(b,r)?0:(r[j]-a[j])/(r[0]-a[0]||1)*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[j]+(u3-u2)*m1})}

/* ---------- the words: one long wish, a piece of it in each place ---------- */
const WISH={taipei:['Taipei','something bright,'],bangkok:['Bangkok','a fun ride,'],mumbai:['Mumbai','big adventures,'],dubai:['Dubai','even bigger dreams,'],london:['London','friends for rainy days,'],rio:['Rio de Janeiro','dancing for no reason,'],newyork:['New York','a crowd cheering you on,'],la:['Los Angeles',"and a good night's sleep."]};
function caption(t){
 if(q.has('share'))return null;
 const L=[[T.start[0]-.5,T.start[1]+.3,NAME?`${NAME}, for 2027 I wish you...`:'For 2027, I wish you...','',1],
 ...Object.keys(WISH).map(k=>[T[k][0]-.7,T[k][1]+.45,WISH[k][1],WISH[k][0]+(CITY===k?`. Hi ${NAME||'you'}!`:'')]),
 [T.window[0]-.7,T.glow-.05,'One more window','Is it yours?'],[T.glow+.1,T.globe+.1,'Found you.',CHAIN>1?`You're number ${(CHAIN+1).toLocaleString('en-US')} to catch this light.`:PLACE_?`In ${PLACE_}.`:'',1],[T.globe+1.2,T.jump-.05,"We saved you a spot.",'',1]];
 return L.find(l=>t>=l[0]&&t<l[1])}


/* ---------- crayons and paper ---------- */
let on=false,W=0,H=0,D=1,S=1,GY=0,land=false,T0=0,O,oc,K,kc,Q_,qc,TOOTH,N,PT_={},v=0,color=false,c=cv.getContext('2d');const M=c;
const sway=(f,p=0,a=1)=>CALM?0:sin(T0*f+p)*a;

const DARK='oklch(.3 .055 262)';const PAPER='oklch(.945 .022 88)';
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
function pat(k,ang=0){const id=k+v,p=PT_[id]||(PT_[id]=M.createPattern(tile(k,v),'repeat'));p.setTransform(p.turn=new DOMMatrix().rotate(ang).scale(TILE/N));return p}
/* any outline, redrawn by a slightly shaky hand */
let PC={},RAW={},made=0;
/* points every 8 units along an outline. The browser can do this (getPointAtLength), but far too slowly for phones */
function walk(q){const t=q.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g),P=[];let i=0,k='',x=0,y=0,x0=0,y0=0,cx=0,cy=0,was='';const n=()=>+t[i++];
 const curve=(f,L)=>{const m=Math.max(6,Math.min(40,Math.ceil(L/5)));for(let j=1;j<=m;j++)P.push(...f(j/m))},len=(...a)=>{let s=0;for(let j=2;j<a.length;j+=2)s+=Math.hypot(a[j]-a[j-2],a[j+1]-a[j-1]);return s};
 while(i<t.length){if(/[a-zA-Z]/.test(t[i]))k=t[i++];const K=k.toUpperCase(),r=k!==K,X=r?x:0,Y=r?y:0,ax=x,ay=y;
  if(K==='Z'){x=x0;y=y0;P.push(x,y)}
  else if(K==='M'){x=x0=X+n();y=y0=Y+n();P.push(x,y);k=r?'l':'L'}
  else if(K==='L'){x=X+n();y=Y+n();P.push(x,y)}else if(K==='H'){x=X+n();P.push(x,y)}else if(K==='V'){y=Y+n();P.push(x,y)}
  else if(K==='C'||K==='S'){const s=K==='S',ok=was==='C'||was==='S',a=s?(ok?2*x-cx:x):X+n(),b=s?(ok?2*y-cy:y):Y+n(),e=X+n(),f=Y+n(),g=X+n(),h=Y+n();curve(u=>{const w=1-u,A=w*w*w,B=3*w*w*u,C=3*w*u*u,E=u*u*u;return[A*ax+B*a+C*e+E*g,A*ay+B*b+C*f+E*h]},len(ax,ay,a,b,e,f,g,h));cx=e;cy=f;x=g;y=h}
  else if(K==='Q'||K==='T'){const s=K==='T',ok=was==='Q'||was==='T',a=s?(ok?2*x-cx:x):X+n(),b=s?(ok?2*y-cy:y):Y+n(),g=X+n(),h=Y+n();curve(u=>{const w=1-u;return[w*w*ax+2*w*u*a+u*u*g,w*w*ay+2*w*u*b+u*u*h]},len(ax,ay,a,b,g,h));cx=a;cy=b;x=g;y=h}
  else if(K==='A'){/* only ever half an oval here */const a=n(),b=n();i+=2;const sw=n();x=X+n();y=Y+n();const mx=(ax+x)/2,my=(ay+y)/2,A0=Math.atan2((ay-my)/b,(ax-mx)/a),s=sw?1:-1;curve(u=>[mx+a*cos(A0+s*u*Math.PI),my+b*sin(A0+s*u*Math.PI)],(a+b)*1.7)}
  was=K}
 return P}
function trace(d){return RAW[d]||(RAW[d]=d.split(/(?=M)/).filter(q=>q.trim()).map(q=>{const P=walk(q),z=/z\s*$/i.test(q),S_=[0];for(let i=2;i<P.length;i+=2)S_.push(S_[S_.length-1]+Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]));const L=S_[S_.length-1],m=Math.max(2,Math.ceil(L/8)),a=[];let j=0;for(let i=0;i<(z?m:m+1);i++){const u=L*i/m;while(j<S_.length-2&&S_[j+1]<u)j++;const f=S_[j+1]>S_[j]?cl((u-S_[j])/(S_[j+1]-S_[j])):0;a.push(mix(P[j*2],P[j*2+2],f),mix(P[j*2+1],P[j*2+3],f),u)}return{a,z}}))}
function shaky(d,amp=1.7){const id=d+amp+'|'+v;if(PC[id])return PC[id];if(++made>9000){PC={};RAW={};litP={};made=0}const o=new Path2D();trace(d).forEach(({a,z},n)=>{const f=v*17+n*5;for(let i=0;i<a.length;i+=3){const u=a[i+2],x=a[i]+amp*(sin(u*.05+f)+.6*sin(u*.17+f*2)),y=a[i+1]+amp*(cos(u*.06+f*3)+.6*sin(u*.19+f));i?o.lineTo(x,y):o.moveTo(x,y)}if(z)o.closePath()});return PC[id]=o}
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
const wordy=(x,y)=>{const X=W/2+x*S,Y=GY+y*S;return land?X<W*.47&&Y<H*.42:Y<H*.3};
/* no waves behind the name and city boxes at the start */
const underBox=(x0,x1,y)=>{const Y=GY+y*S;for(const e of[nm,pl]){const r=e.getBoundingClientRect();if(W/2+x1*S>r.left-8&&W/2+x0*S<r.right+8&&Y>r.top-10&&Y<r.bottom+10)return true}return false};
/* and none behind the front page's words and boxes */
const underGate=(x,y)=>{if(on)return false;const X=W/2+x*S,Y=GY+y*S;for(const e of gate.children){const r=e.getBoundingClientRect();if(r.width&&X>r.left-20&&X<r.right+20&&Y>r.top-16&&Y<r.bottom+18)return true}return false};
const stars=a=>{for(const[x,y,s]of a)if(!wordy(x,y)&&!underGate(x,y))star5(x,y,s)};
const bld=(x,w,h,k,o=60)=>F(`M${x} ${o} V${-h} H${x+w} V${o}Z`,k,80,{shade:[[`M${x+w*.72} ${o} V${-h} H${x+w} V${o}Z`,'blue',80]]});
/* windows. Dark ones are part of the still drawing; lit ones go on top, all in one go */
const WIN={taipei:[[-545,-126,3,3,42,46,20,24,4,.3],[-386,-206,2,4,42,48,20,26,6,.5],[318,-146,2,3,48,46,22,26,8,2.4],[580,-186,3,4,42,46,20,26,9,3],[-785,-166,2,4,46,48,20,26,5,.2],[88,-120,3,3,32,44,18,24,3,.6]],
 london:[...[0,1,2].map(i=>[-394+i*130,-126,2,2,50,54,28,34,2+i*3,.4+i*.5]),[420,-50,3,1,50,54,28,34,12,.8]],
 newyork:[[-582,-250,3,6,42,50,20,28,5,.4],[-322,-330,3,7,40,50,20,28,3,.2],[-72,-236,3,5,40,50,20,28,7,.8],[462,-186,3,5,40,50,20,28,13,2.2],[600,-270,3,6,40,50,20,28,15,1.2],[-720,-200,3,5,40,50,20,28,18,.6],[112,-340,4,8,44,48,20,28,9,1.2],[350,-390,2,8,34,50,18,28,11,1.8]]};
const PANES={};for(const k in WIN){PANES[k]=[];for(const[x,y,nx,ny,dx,dy,w,h,seed,on]of WIN[k])for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const r=rnd(seed+i*7+j*31),X=x+i*dx,Y=y+j*dy;PANES[k].push({d:`M${X} ${Y} h${w} v${h} h${-w}Z`,at:r<.7&&!(k==='newyork'&&Y+h>-24&&X>-512&&X<96)?on+r*2:1e9})}PANES[k].sort((a,b)=>a.at-b.at)}
let litP={};
function panes(k,n){const id=k+n+'|'+v;if(litP[id])return litP[id];const p=new Path2D();for(const w of n<0?PANES[k]:PANES[k].slice(0,n))p.addPath(shaky(w.d,.8));return litP[id]=p}
const darkWins=k=>ink(panes(k,-1),1.6);
function litWins(k,lt){if(!color)return;let n=0;while(n<PANES[k].length&&PANES[k][n].at<lt)n++;if(!n)return;const p=panes(k,n);c.fillStyle=PAPER;c.fill(p);c.fillStyle=pat('yellow',50);c.fill(p);ink(p,1.8)}
function burst(x,y,age,R,k,n=16,a0=0,sp=TAU,seed=1){if(age<0||age>1.9)return;wet(()=>fade(1-seg(age,1,1.9),()=>{const r=a=>R*(1-Math.exp(-2.8*Math.max(a,0)));c.lineCap='round';c.lineWidth=7;c.strokeStyle=pat(k,30);c.beginPath();for(let i=0;i<n;i++){const a=a0+sp*(i+.5*rnd(seed+i))/n,q=.72+.28*rnd(seed+i*3),r0=r(age-.3)*q,r1=r(age)*q,g=age*age*20;c.moveTo(x+cos(a)*r0,y+sin(a)*r0+g);c.lineTo(x+cos(a)*r1,y+sin(a)*r1+g)}c.stroke()}))}
function tree(x,y,R,s,k='green',k2='leaf',base=60){F(`M${x-13} ${base} L${x-9} ${y+40} H${x+9} L${x+15} ${base}Z`,'gold',85);F(blob(x,y,R,9,s),k,50,{shade:[[blob(x+R*.35,y+R*.4,R*.75,7,s+4),k2,35]]})}
function trunk(x,y,h,l,k=1){const X=x+l,Y=y-h,w=11*k;F(`M${x-w} ${y} C${x-w*.3} ${y-h*.4} ${x+l*.4} ${y-h*.7} ${X-w*.5} ${Y} H${X+w*.5} C${x+l*.5+w} ${y-h*.7} ${x+w} ${y-h*.4} ${x+w*1.3} ${y}Z`,'gold',85);
 for(let i=1;i<7;i++){const u=i/7;Ln(`M${x+l*u*u-w*.8} ${y-h*u} q${w*.8} 6 ${w*1.7} 0`,1.8)}}
function leaves(){[[-168,1],[-132,.9],[-90,.72],[-48,.9],[-12,1],[24,.72],[156,.72]].forEach(([a,f],i)=>{const A=a*TAU/360,L=165*f,ex=cos(A)*L,ey=sin(A)*L*.6+L*.42,mx=cos(A)*L*.6,my=sin(A)*L*.85-L*.16,b=26;F(`M0 0 Q${mx} ${my-b*.4} ${ex} ${ey} Q${mx*.9} ${my+b*1.5} 0 0Z`,i%2?'green':'leaf',a);Ln(`M0 0 Q${mx} ${my+b*.4} ${ex} ${ey}`,1.8)});for(const q of[-8,8])F(oval(q,7,8),'coral',30,{amp:.8})}
const crown=([x,y,h,l,k=1],p)=>at(x+l,y-h,()=>still('crown'),k,k,sway(.9,p,.02));
const PALMS={la:[[-350,130,590,60,1.1],[-170,130,400,-40,.9],[200,130,500,-46,1.05],[340,130,640,50,1.1],[-720,130,480,40,1],[740,130,520,-40,1]]};
const tufts=(b,n,y0,y1,k='leaf',s=4)=>{for(let i=0;i<n;i++){const x=mix(b.l,b.r,rnd(i+s)),y=mix(y0,y1,rnd(i+s+46)**1.5);Ln(`M${x} ${y} Q${x-6} ${y-14} ${x-13} ${y-22} M${x+4} ${y} V${y-30} M${x+8} ${y} Q${x+13} ${y-12} ${x+21} ${y-20}`,3.4,k)}};
const cobbles=(b,y0,s)=>{for(let j=0;j<6;j++){const y=y0+j*(26+j*7);for(let i=-9;i<10;i++){if(rnd(i*3+j*11+s)<.52)continue;const w=20+j*8,x=i*118+(j%2)*58+rnd(i+j*7)*30;if(x>b.l&&x<b.r)Ln(oval(x,y,w,w*.3),1.8)}}};
function hatchGround(b,y,k,k2,a=4,y2=300){F(`M${b.l} ${y+2} C${b.l*.5} ${y-14} -200 ${y+12} 0 ${y} S${b.r*.6} ${y-10} ${b.r} ${y+6} V${b.b} H${b.l}Z`,k,a,{shade:[[`M${b.l} ${y2+20} Q0 ${y2-60} ${b.r} ${y2+30} V${b.b} H${b.l}Z`,k2,a+2]]})}
function corners(b,ka,kb,L=250,w=.15,n=6){const sw=sway(1.1,0,.025);for(const[x,s]of[[b.l+10,1],[b.r-10,-1]])at(x,b.b+30,()=>{for(let i=0;i<n;i++){const f=leafy(0,0,(L-i*16)*(land?.72:1),-Math.PI/2+s*(-.35+i*.32),w);F(f.d,i%2?kb:ka,-90+s*(-20+i*18));Ln(f.mid,2)}},1,1,sw*s)}
const flower=(x,y,k,r=12)=>{F(blob(x,y,r,5,x),k,30,{line:1.8,amp:.7});if(color){c.fillStyle=pat('yellow',20);c.beginPath();c.arc(x,y,r*.35,0,TAU);c.fill()}};
const rect=(x,y,w,h)=>`M${x} ${y} h${w} v${h} h${-w}Z`;

function carBody(){F('M-240 -40 C-236 -92 -200 -104 -120 -106 L40 -110 L82 -168 L94 -168 L76 -108 H190 C238 -104 250 -84 250 -40Z','coral',5,{shade:[['M-240 -62 H250 V-36 H-240Z','brick',4]]});Ln('M50 -106 V-44 M150 -106 V-44 M118 -84 h18',2.4);F(oval(-222,-72,11),'yellow',20,{amp:.7});for(const x of[-150,168]){F(oval(x,-36,38),'black',30);F(oval(x,-36,16),'pale',30,{amp:.8})}}

/* ---------- still things ----------
   Houses, ground, trees and palm leaves never move, so each is drawn once (in 3 wobbles, sketched and colored)
   and then reused like a sticker. This is what keeps the page light on phones. Put anything that moves in mid(). */
const CROWN=Object.assign([()=>leaves()],{box:[-196,-196,196,196]}),STICK=new Map();let pk='',dry=false;
function sticker(k,id,col,w){const key=[k,id,+col,w].join('|');let e=STICK.get(key);if(!e){const steps=PLACE[k].still[id],B=steps.box||[-W/2/S-100,-GY/S-100,W/2/S+100,(H-GY)/S+30],b={l:B[0],t:B[1],r:B[2],b:B[3]},bw=b.r-b.l,bh=b.b-b.t;let z=S*D;const most=COARSE?3.6e6:9e6;z*=Math.min(1,Math.sqrt(most/(bw*bh*z*z)));
  STICK.set(key,e={k,col,w,steps,b,bw,bh,z,n:0,cv:null})}return e}
/* a list of pen moves, so a big drawing can be put on its sticker a few lines at a time. The crayon's angle is kept with each move */
function moves(f){const list=[],now={globalAlpha:1},rec=new Proxy({},{get:(t,k)=>k in now?now[k]:(...a)=>{list.push([k,a])},set:(t,k,x)=>{now[k]=x;list.push([k,x,x&&x.turn]);return true}});const o=c;c=rec;f();c=o;return list}
function stick1(e,most=14){if(!e.cv){e.cv=document.createElement('canvas');e.cv.width=Math.ceil(e.bw*e.z);e.cv.height=Math.ceil(e.bh*e.z);e.x=e.cv.getContext('2d');e.x.setTransform(e.z,0,0,e.z,-e.b.l*e.z,-e.b.t*e.z)}
 if(!e.list){const o=[color,v];color=e.col;v=e.w;e.list=moves(()=>e.steps[e.n](e.b));e.at=0;[color,v]=o}
 let n=0;const L=e.list,x=e.x;while(e.at<L.length){const[k,a,turn]=L[e.at],style=k==='fillStyle'||k==='strokeStyle';if(style&&n>=most)break;e.at++;if(Array.isArray(a)){x[k](...a);if(k==='fill'||k==='stroke'||k==='fillRect')n++}else{if(turn)a.setTransform(turn);x[k]=a}}
 if(e.at>=L.length){e.list=null;e.n++}
 /* ask for one dot of it, so the phone does this bit now and doesn't save it all up for later */
 if(most<99){M.setTransform(1,0,0,1,0,0);M.drawImage(e.cv,0,0,1,1,0,0,1,1)}}
function still(id){if(dry)return;let e=sticker(pk,id,color,v);
 /* on the front page, show the first version until the others are ready, so it opens fast */
 if(!on&&v&&e.n<e.steps.length){STICK.has([pk,id,+color,0].join('|'))&&(e=sticker(pk,id,color,0))}while(e.n<e.steps.length)stick1(e,1e9);c.drawImage(e.cv,e.b.l,e.b.t,e.cv.width/e.z,e.cv.height/e.z)}
function peel(f){for(const[key,e]of STICK)if(f(e)){if(e.cv)e.cv.width=e.cv.height=0;STICK.delete(key)}}
/* get the next stickers ready a little at a time, between pictures. True while there is more to do */
const NUL=new Proxy({},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,x)=>{t[k]=x;return true}}),DRY={};
function prepare(i,sketch){const k=K_[i],P=PLACE[k];for(const col of sketch&&!P.lit?[false,true]:[true])for(const id in P.still)for(let w=0;w<3;w++){const e=sticker(k,id,col,w);if(e.n<e.steps.length){stick1(e);return true}}
 /* moving things: work out their shapes ahead too, without drawing */
 const n=DRY[k]||0;if(n<6){DRY[k]=n+1;const o=[c,color,v,T0,pk],lt=n<3?.4:P.key+2;c=NUL;color=true;v=n%3;T0=T[k][0]+lt;pk=k;dry=true;const kk=camAt(i,T0);layer(kk,.6,()=>P.far(wide(),lt));layer(kk,1,b=>P.mid(b,lt));layer(kk,1.3,P.front);dry=false;[c,color,v,T0,pk]=o;return true}return false}

const PALK=['teal','coral','yellow','pink','green','gold'];
/* ---------- night scenes: the front page, the rooftop and the ending ---------- */
Object.assign(BOX,{night:[.31,.075,266,1],night2:[.38,.085,262,.9],deep:[.35,.08,235,1],peach:[.84,.09,50,.7]});
const NIGHT='oklch(.29 .07 266)',DUSK='oklch(.31 .08 280)';
const nightSky=(b,base,k)=>{const t=-GY/S-120;c.fillStyle=base;c.fillRect(b.l,t,b.r-b.l,b.b-t);c.fillStyle=pat(k,24);c.fillRect(b.l,t,b.r-b.l,b.b-t)};
const halo=(x,y,r,a=.75,h=85)=>{if(dry)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`oklch(.9 .13 ${h} / ${a})`);g.addColorStop(.35,`oklch(.8 .13 ${h-12} / ${a*.45})`);g.addColorStop(1,`oklch(.6 .1 ${h-25} / 0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
const twinkle=(b,n,y0,y1,sd)=>{for(let i=0;i<n;i++){const x=mix(b.l,b.r,rnd(i*3+sd)),y=mix(y0,y1,rnd(i*7.7+sd+2));if(!wordy(x,y)&&!underGate(x,y))star5(x,y,5+rnd(i+sd)*4,'yellow')}};
const glass=(x,y,w,h,k,line=11)=>{const d=rect(x,y,w,h);c.fillStyle='oklch(.94 .08 88)';c.fill(shaky(d,1));c.fillStyle=pat(k,50);c.fill(shaky(d,1));c.strokeStyle=PAPER;c.lineJoin='round';c.lineWidth=line;c.stroke(shaky(d,1));ink(shaky(rect(x-6,y-6,w+12,h+12),1),2.6)};
/* one row of dark little houses */
const cityRow=(b,r)=>{const ks=['night2','navy','deep','blue','teal'],y0=[-281,-111,99,359][r],w=[112,140,180,225][r];for(let i=Math.floor((b.l+510)/w)-1;i<=Math.ceil((b.r+510)/w);i++){const j=i+40,x=-510+i*w-(r%2)*46,h=y0+Math.round(rnd(j*5+r*17)*[150,130,120,90][r]);F(`M${x} 900 V${h} ${rnd(j+r*9)>.45?`L${x+w/2} ${h-Math.round(w*.42)} L${x+w} ${h}`:`H${x+w}`} V900Z`,ks[(j*2+r)%5],84,{line:3});
 for(let a=0;a<4;a++)for(let q=0;q<2;q++){const Y=h+Math.round(w*.2*1.3*(.7+a*1.75));if(Y<b.b&&(r>2||Y<[-111,99,359][r]+150))F(rect(Math.round(x+w*(.2+q*.38)),Y,Math.round(w*.2),Math.round(w*.26)),'night',80,{line:2.4})}}};
/* the front page: the windows the light visits on its way, then hers */
const HOPS=[[-355,-243,'yellow'],[-180,-153,'yellow'],[345,-128,'yellow'],[215,32,'yellow'],[-305,162,'yellow'],[0,-58]],HOP=.95,REST=2.6,ROUND=HOPS.length*HOP+REST;
const homeAt=t=>{const u=((t%ROUND)+ROUND)%ROUND/HOP,n=HOPS.length;if(u>=n)return[HOPS[n-1][0],HOPS[n-1][1]+sin(t*2.4)*8];const i=Math.floor(u),f=io(cl((u-i)*1.25)),a=HOPS[(i+n-1)%n],z=HOPS[i];return[mix(a[0],z[0],f),mix(a[1],z[1],f)-sin(f*Math.PI)*(i===5?170:i?95:210)]};
const HOMEPLACE={key:0,lit:1,far(){},still:{back:[b=>{nightSky(b,NIGHT,'night');twinkle(b,Math.round((b.r-b.l)/34),-840,-330,5)},b=>cityRow(b,0),b=>cityRow(b,1),b=>cityRow(b,2),b=>cityRow(b,3),()=>{F('M-150 900 V109 L0 -41 L150 109 V900Z','coral',84,{line:6});for(const x of[-110,40])F(rect(x,459,70,100),'night',80,{line:4})}]},
 mid(b,lt){still('back');const u=on?99:((T0%ROUND)+ROUND)%ROUND/HOP,first=!on&&T0<ROUND-ROUND*300,near=on||u>5.6;
  HOPS.forEach(([x,y,k],i)=>{if(k&&(!first||u>i+.75)){halo(x,y,130,.5);glass(x-25,y-33,50,66,k,8)}});
  halo(0,269,near?470:300,near?.6:.3);glass(-92,159,184,210,'peach');c.save();c.beginPath();c.rect(-86,165,172,198);c.clip();kid(0,419,{s:1.35,top:'blue',style:'long',shut:!near,L:near?[-34,-30]:[-20,40],R:near?[34,-30]:[20,40],mouth:near?2:.8,tilt:near?0:.08});c.restore()},front(){}};
/* the start: someone on a rooftop, with no city name, so it can be anyone */
const ROOFS=[[-1250,20,240,'navy'],[-1000,-60,200,'deep'],[-790,40,240,'blue'],[-560,-20,170,'night2'],[-400,-60,170,'navy'],[-235,-120,130,'deep'],[150,-90,140,'blue'],[290,-150,200,'navy'],[520,0,220,'deep'],[750,-70,190,'blue'],[950,10,260,'navy']];
const roof=([x,y,w,k])=>{F(`M${x} 900 V${y} H${x+w} V900Z`,k,84,{line:5});F(`M${x-10} ${y+4} H${x+w+10} V${y-22} H${x-10}Z`,'navy',4,{line:4});for(let j=0;j<8;j++)for(let i=0;i<Math.floor((w-20)/72);i++){const d=rect(x+28+i*72,y+50+j*96,34,48);if(rnd(i*3+j*7+x)>.62){c.fillStyle='oklch(.93 .09 90)';c.fill(shaky(d));c.fillStyle=pat('yellow',50);c.fill(shaky(d))}else F(d,'night',80,{line:0});ink(shaky(d),2.4)}};
const STARTPLACE={key:0,lit:1,far(){},still:{back:[b=>{nightSky(b,DUSK,'night2');twinkle(b,Math.round((b.r-b.l)/50),-820,-250,3)},()=>ROOFS.slice(0,6).forEach(roof),()=>ROOFS.slice(6).forEach(roof),()=>roof([-360,400,720,'teal'])]},
 mid(b,lt){const go=seg(lt,LETGO,LETGO+.35),l=way('start',lt);still('back');halo(l[0],l[1],mix(620,380,go),.6*seg(lt,-.5,.1)*(1-seg(lt,3.6,4.1)),70);
  kid(0,382,{s:2.5,top:'blue',style:'long',L:[mix(-26,-32,go),mix(-58,20,go)],R:[mix(26,38,go),go>.9?-52+Math.round(sway(9,0,2))*5:-58],look:[go*.8,-1],mouth:mix(1.2,2,seg(lt,.5,.9))})},front(){}};

/* ---------- Mumbai: ships in the harbor sound their horns at midnight ---------- */
const swell=(b,y0,n,k='blue')=>{for(let j=0;j<n;j++)for(let i=0;i<9;i++){const x=-1060+i*262+(j%2)*120,dx=sway(.9,j+i,16),y=y0+j*58,w=22+Math.round(rnd(i+j*9)*24);if(x+w*3<b.l||x-w>b.r)continue;at(dx,0,()=>Ln(`M${x-w} ${y} q${w/2} -11 ${w} 0 q${w/2} 11 ${w} 0`,3.2,k))}};
function gateway(){F('M-330 70 V-300 H130 V70Z','gold',84,{shade:[['M60 70 V-300 H130 V70Z','coral',84]]});F('M-172 70 V-120 Q-172 -214 -100 -232 Q-28 -214 -28 -120 V70Z','navy',86);for(const x of[-274,74]){F(`M${x-28} 70 V-60 Q${x-28} -108 ${x} -118 Q${x+28} -108 ${x+28} -60 V70Z`,'navy',86);F(`M${x-24} -160 V-216 Q${x} -250 ${x+24} -216 V-160Z`,'tan',80)}
 Ln('M-330 -262 H130 M-196 70 V-262 M-4 70 V-262',2.6);F(rect(-346,-324,492,26),'tan',4);F('M-168 -324 Q-160 -396 -100 -404 Q-40 -396 -32 -324Z','tan',60);Ln('M-100 -404 V-434',4);
 for(const x of[-312,-206,6,112]){F(`M${x-20} -324 V-404 H${x+20} V-324Z`,'gold',84);F(`M${x-27} -402 Q${x-24} -452 ${x} -462 Q${x+24} -452 ${x+27} -402Z`,'tan',60);Ln(`M${x} -462 V-486 M${x-8} -360 h16`,3)}}
const MUMBAI={key:.25,far(b){stars([[-330,-640,8],[60,-600,7],[330,-690,9],[-620,-560,8],[640,-600,8],[880,-500,7],[-880,-480,7],[210,-470,6]]);const ks=['pale','teal','pale','blue'];for(let i=0;i<17;i++){const x=-1080+i*132,h=90+Math.round(200*rnd(i+4));F(`M${x} 90 V${-h} H${x+100} V90Z`,ks[i%4],84)}},
 still:{back:[b=>hatchGround(b,92,'sea','blue',2,300),b=>{F(`M${b.l} 100 V58 H210 L230 100Z`,'tan',4);for(let x=-1100;x<200;x+=76)if(x>b.l-40)Ln(`M${x} 62 v32`,1.8)},()=>gateway()],
  ship:Object.assign([()=>{F('M-190 -80 L-150 40 H170 L222 -96 Q20 -70 -190 -80Z','navy',4,{shade:[['M-170 4 H190 V50 H-160Z','coral',4]]});F('M-120 -80 V-150 H120 V-84Z','snow',4);F('M-84 -150 V-206 H64 V-150Z','snow',4);for(const x of[-92,-44,4,52])F(oval(x+10,-116,13),'yellow',30,{amp:.6});F('M-30 -206 L-24 -290 H26 L32 -206Z','coral',84,{shade:[['M-30 -262 H40 V-240 H-30Z','snow',4]]})}],{box:[-215,-310,240,60]}),
  boat:Object.assign([()=>{F('M-170 -46 L-128 26 H120 L172 -54 Q0 -24 -170 -46Z','coral',4,{shade:[['M-150 -20 H150 L140 0 H-140Z','yellow',2]]})}],{box:[-190,-70,190,45]})},
 mid(b,lt){still('back');swell(b,150,8);const horn=lt-1.75;
  at(262,118+sway(1.2,2,5),()=>still('ship'),.92,.92,sway(1.1,1,.012));
  if(horn>0)wet(()=>{for(let i=0;i<3;i++){const a=horn-i*.28;if(a>0&&a<1.2)fade(1-a/1.2,()=>{c.strokeStyle=pat('gold',30);c.lineWidth=8;c.lineCap='round';for(const s of[0,Math.PI]){c.beginPath();c.arc(262,-172,54+a*150,s-.55,s+.55);c.stroke()}})}for(let i=0;i<4;i++){const a=horn-i*.2;if(a>0&&a<1.4)fade(1-a/1.4,()=>at(262+a*30,-182-a*150,()=>F(oval(0,0,28),'snow',30),.6+a))}});
  [[-250,236,.95,.55,'green','skin4','long','black'],[40,330,1.1,1.1,'yellow','skin3','short','black']].forEach(([x,y,s,hit,top,skin,style,hair],i)=>{const d=lt-hit,bo=d>0&&d<.6?Math.exp(-d*7)*sin(d*20)*14:0;at(x,y+sway(1.4,i*2,7)+bo,()=>{for(const[q,o]of[[-52,{top,skin,style,hair}],[48,{top:i?'pink':'blue',skin:i?'skin4':'skin3',style:i?'bun':'beanie',hat:'yellow'}]])kid(q,-30,{sit:1,nolegs:1,...o,L:[-34,q<0&&d>0?-52:30],R:[34,q>0&&d>0?-52:30],mouth:d>0?2:1,look:[.4,-.8]});still('boat')},s,s,sway(1.3,i,.03))})},
 front(b){corners(b,'leaf','teal',220,.2,5)}};

/* ---------- Dubai: the tallest building in the world ---------- */
const TIERS=[[116,60],[98,-90],[80,-210],[62,-330],[46,-440],[30,-540],[16,-630]];
const DUBAI={key:.25,far(b){stars([[-330,-600,8],[-190,-700,7],[330,-640,8],[250,-480,6],[-600,-560,8],[620,-580,8],[-860,-480,7],[880,-520,7]]);const ks=['teal','pale','blue','pale'];for(let i=0;i<15;i++){const x=-1060+i*146,h=110+Math.round(220*rnd(i+14));if(Math.abs(x+50)<150)continue;F(rnd(i)>.5?`M${x} 90 V${-h} L${x+50} ${-h-50} L${x+100} ${-h} V90Z`:`M${x} 90 V${-h} Q${x+86} ${-h-20} ${x+100} ${-h+90} V90Z`,ks[i%4],84)}},
 still:{back:[b=>hatchGround(b,72,'tan','yellow',3,360),()=>{TIERS.forEach(([w,y],i)=>{const y1=i<6?TIERS[i+1][1]:-690;F(`M${-w} ${y+6} V${y1+18} Q${-w} ${y1} ${-w+14} ${y1} H${w-14} Q${w} ${y1} ${w} ${y1+18} V${y+6}Z`,i%2?'pale':'blue',84,{shade:[[`M${w*.4} ${y+8} V${y1} H${w} V${y+8}Z`,'navy',84]]});for(let q=1;q<4;q++)Ln(`M${Math.round(-w+w*q/2)} ${y} V${y1+12}`,1.6)});F('M-9 -690 L-3 -800 H3 L9 -690Z','grey',84)},()=>{F(oval(0,200,430,88),'sea',2,{shade:[[oval(40,226,360,56),'blue',2]]});for(const[x,h]of[[-420,230],[430,260]]){trunk(x,120,h,x>0?-20:20,.9)}}],crown:CROWN},
 mid(b,lt){still('back');const y=way('dubai',lt)[1];if(color)TIERS.forEach(([w,y0],i)=>{if(y<y0-40||lt>1.75)for(let j=0;j<3;j++)Ln(`M${-w+12} ${y0-24-j*32} H${w-12}`,7,PALK[(i+j)%3===0?2:(i+j)%3===1?5:1])});
  crown([-420,120,230,20,.8],1);crown([430,120,260,-20,.85],3);
  /* the fountains dance */
  for(let i=0;i<9;i++){const x=-300+i*75,h=(70+60*Math.abs(sin(i*1.3)))*(.5+.5*Math.round(4*(.5+.5*sway(3.2,i*.8)))/4)*seg(lt,.1,.8);if(h>8){const H_=Math.round(h/8)*8;Ln(`M${x} 200 Q${x-4} ${200-H_*1.5} ${x-20} ${200-H_*.5} M${x} 200 V${200-H_*1.3} M${x} 200 Q${x+4} ${200-H_*1.5} ${x+20} ${200-H_*.5}`,5,'blue')}}
  const top=lt-1.75;burst(0,-800,top,250,'gold',20,0,TAU,31);burst(-170,-640,top-.3,150,'pink',14,0,TAU,33);burst(180,-620,top-.5,150,'teal',14,0,TAU,35);
  [[-250,'teal','skin4','long'],[-120,'snow','skin2','short'],[120,'pink','skin3','bun'],[250,'gold','skin','beanie']].forEach(([x,k,sk,st],i)=>{const j=top>0?Math.abs(sway(5,i,14)):0;kid(x,396-j,{s:1.2+(i%2)*.1,top:k,skin:sk,style:st,hat:'coral',look:[x<0?.6:-.6,-1],L:top>0&&i%2===0?[-36,-54]:[-32,44],R:top>0&&i%2?[36,-54]:[32,44],mouth:top>0?2:1.4})})},
 front(b){corners(b,'gold','green',210,.12,5)}};

/* ---------- Rio: everyone in white, jumping the waves ---------- */
const RIOJ=[.55,1.05,1.55,2.05];
const RIO={key:.25,far(b){stars([[-330,-560,8],[-60,-660,7],[260,-600,8],[-600,-600,8],[620,-560,8],[860,-640,7],[-880,-500,7]]);
  at(land?100:0,0,()=>{F(`M${b.l-200} 60 C-900 -60 -760 -120 -640 -60 C-560 -260 -470 -330 -400 -340 C-300 -330 -260 -140 -150 -70 C-90 -50 -40 -30 20 10 L20 60Z`,'teal',62,{shade:[['M-400 -340 C-300 -330 -260 -140 -150 -70 L-140 60 H-330Z','blue',62]]});
  F('M-418 -340 L-412 -430 H-466 V-450 H-412 Q-414 -482 -400 -484 Q-386 -482 -388 -450 H-334 V-430 H-388 L-382 -340Z','snow',84)});
  F('M70 60 C100 -160 170 -330 260 -340 C360 -330 400 -120 440 60Z','green',66,{shade:[['M260 -340 C360 -330 400 -120 440 60 H300Z','leaf',66]]});F(`M400 60 C470 -70 560 -110 660 -60 C780 -130 900 -90 ${b.r} 60Z`,'teal',62);Ln('M260 -336 Q470 -230 660 -60',2.4);at(420,-246,()=>F('M-24 0 H24 V30 H-24Z M0 0 V-14','coral',10))},
 still:{back:[b=>hatchGround(b,52,'sea','blue',2,240),b=>{F(`M${b.l} 372 Q-400 340 -100 372 T500 366 T${b.r} 376 V${b.b} H${b.l}Z`,'tan',4,{shade:[[`M${b.l} 480 Q0 430 ${b.r} 490 V${b.b} H${b.l}Z`,'yellow',4]]});for(let i=0;i<10;i++)flower(mix(b.l,b.r,rnd(i+61)),440+Math.round(rnd(i+9)*120),i%2?'pink':'coral',13)}]},
 mid(b,lt){still('back');swell(b,96,3);
  RIOJ.forEach((h,i)=>{const x=-285+i*190,u=(lt-h+.35)/.7,j=u>0&&u<1?sin(u*Math.PI)*92:0,up=u>.05;kid(x,322-j,{s:1.28+.05*(i%2),top:'snow',pants:'pale',skin:['skin4','skin3','skin','skin3'][i],hair:['black','black','hair2','black'][i],style:['long','short','bun','beanie'][i],hat:'yellow',L:up?[-40,-48]:[-44,14],R:up?[40,-48]:[44,14],mouth:up?2:1.5,look:[.3,up?-1:-.2]})});
  /* foam rolling in under their feet */
  for(let r=0;r<2;r++){const y=300+r*46,dx=Math.round(sway(1.6,r*2,5))*6;at(dx,0,()=>{let d=`M${b.l-120} ${y}`,x=b.l-120,q=0;d=`M-1240 ${y}`;for(let i=0;i<31;i++)d+=` q40 ${i%2?-34:-22} 80 0`;const p=shaky(d);if(color){c.strokeStyle=pat('blue',4);c.lineWidth=26;c.stroke(p)}c.strokeStyle=PAPER;c.lineWidth=17;c.lineCap='round';c.stroke(p);ink(p,2.4)})}
  const e=lt-2.1;burst(-210,-560,e,190,'yellow',18,0,TAU,51);burst(230,-520,e-.25,180,'pink',18,0,TAU,53)},
 front(b){corners(b,'green','leaf',250,.2,6)}};

/* ---------- Bangkok: a tuk-tuk gives the light a lift ---------- */
const tukX=lt=>mix(-190,215,io(seg(lt,.2,3.1)));
const BANGKOK={key:.25,far(b){for(const[x,y,s]of[[-330,-600,8],[-190,-700,7],[330,-640,8],[-620,-520,8],[640,-600,8],[880,-480,7],[-880,-420,7]])if(!wordy(x,y))star5(x,y,s);at(410,40,watArun,1.12);
  for(const[x,y,R,s]of[[-700,-110,150,3],[-430,-60,120,6],[640,-120,150,7],[-980,-60,130,5],[900,-70,130,9]])tree(x,y,R,s)},
 still:{back:[b=>hatchGround(b,64,'grass','green',4,900),b=>{F(`M${b.l} 214 Q0 196 ${b.r} 212 V396 Q0 380 ${b.l} 398Z`,'grey',3);for(let x=-1080;x<1100;x+=170)F(`M${x} 298 h84 v12 h-84Z`,'yellow',3,{line:2});F(`M${b.l} 396 Q0 378 ${b.r} 394 V${b.b} H${b.l}Z`,'tan',4)},b=>{tufts(b,22,440,600,'leaf',7);for(const x of[-430,-330,320,430]){F(`M${x-26} 176 L${x-20} 214 H${x+20} L${x+26} 176Z`,'coral',80);for(let i=-1;i<2;i++)Ln(`M${x+i*10} 176 Q${x+i*16} 150 ${x+i*22} 134`,3.4,'leaf');flower(x-20,132,'pink',13);flower(x+20,130,'yellow',13);flower(x,120,'pink',13)}}],
  cab:Object.assign([()=>F('M-106 -84 V-172 H50 L66 -112 H-20 L-34 -84Z','pale',40,{line:0})],{box:[-130,-195,90,-60]}),tuk:Object.assign([tukBody2],{box:[-145,-212,122,12]})},
 mid(b,lt){still('back');Ln('M-620 -330 Q-300 -190 0 -300 T620 -320',2.6);for(let i=0;i<14;i++){const u=(i+.5)/14,x=-600+u*1200,y=-318+Math.round(sin(u*TAU)*(u<.5?58:22))+12;F(`M${x-16} ${y} H${x+16} L${x} ${y+34}Z`,PALK[i%6],70,{line:2.2,amp:.8})}
  const x=tukX(lt),j=(Math.floor(T0*12)%2)*2,wv=CITY==='bangkok';at(x,352,()=>{if(color){c.fillStyle=pat('navy',3);c.beginPath();c.ellipse(-8,2,132,9,0,0,TAU);c.fill()}
   at(0,-j,()=>{still('cab');kid(-66,-58,{s:.74,nolegs:1,top:'pink',skin:'skin2',style:'long',L:[-34,lt>.4?-50:30],R:[30,34],look:[.5,-.6],mouth:2});kid(22,-58,{s:.7,nolegs:1,top:'teal',skin:'skin4',style:'beanie',hat:'coral',L:[20,34],R:wv?[34,-50]:[40,30],look:[1,0],mouth:1.7});still('tuk')});
   for(const q of[-78,66])at(q,-24,()=>{F(oval(0,0,25),'black',30);F(oval(0,0,9),'pale',30,{amp:.6});Ln('M-18 0 H18',2.4,'pale')},1,1,(Math.floor(T0*12)%8)*TAU/8);
   for(let i=0;i<3;i++){const u=(T0*1.4+i/3)%1;fade(1-u,()=>at(-142-u*60,-40-u*22,()=>Ln(oval(0,0,9),2.2),.6+u*1.3))}},2)},
 front(b){corners(b,'green','leaf')}};
function tukBody2(){F('M-120 -34 V-86 H-32 L-12 -98 H70 L106 -62 V-34Z','yellow',18,{shade:[['M-120 -58 H110 V-30 H-120Z','coral',4]]});Ln('M-108 -86 V-174 M66 -98 L46 -174',5);F('M-130 -172 Q-40 -204 66 -172 V-158 H-130Z','blue',4);F(oval(96,-62,9),'gold',30,{amp:.7})}

/* ---------- the places: far, mid (with everyone in it), front ---------- */
const PLACE={
 home:HOMEPLACE,start:STARTPLACE,bangkok:BANGKOK,mumbai:MUMBAI,dubai:DUBAI,rio:RIO,
 taipei:{key:.3,far(b){stars([[-360,-560,8],[-200,-640,7],[330,-600,8],[-620,-500,8],[-840,-620,7],[600,-560,9],[860,-460,7],[-60,-520,6]]);
   F(`M${b.l} 60 C-820 -200 -700 -230 -560 -90 C-460 -280 -330 -330 -190 -110 C-80 -230 20 -220 110 -80 C230 -250 380 -300 520 -90 C640 -230 760 -210 ${b.r} 60Z`,'pale',64,{shade:[['M-330 -300 C-240 -260 -180 -160 -140 -60 H-290Z M380 -270 C460 -220 500 -140 540 -60 H400Z','blue',64]]})},
  still:{back:[()=>{bld(-560,150,150,'pale');bld(-400,110,230,'teal');bld(-270,110,120,'pale');bld(300,130,170,'teal');bld(440,110,110,'pale');bld(560,150,210,'pale');bld(-800,130,190,'teal');bld(790,130,140,'teal');},()=>{F('M60 60 L82 -160 H178 L200 60Z','teal',80);for(let i=0;i<8;i++){const y=-160-44*i;F(`M88 ${y} L70 ${y-44} H190 L172 ${y}Z`,i%2?'teal':'blue',80)}F('M98 -512 L103 -560 H157 L162 -512Z','blue',80);F('M118 -560 L125 -612 L130 -700 L135 -612 L142 -560Z','coral',80);darkWins('taipei')},b=>{hatchGround(b,64,'tan','yellow',3,330);cobbles(b,120,5)},b=>{F(`M${b.l} 34 H${b.r} V48 H${b.l}Z`,'coral',2);for(let i=-7;i<8;i++){F(rect(i*150-12,18,24,76),'coral',86);F(oval(i*150,12,14,10),'yellow',20)}
   for(const x of[-440,-10,300,430,-700,680]){Ln(`M${x} 112 q-4 -26 0 -44`,4,'leaf');flower(x,64,'pink',15)}}]},
  mid(b,lt){const go=lt-1.7;still('back');litWins('taipei',lt*2.4);
   if(color)for(let i=0;i<8;i++)if(lt>.85+i*.1)Ln(`M80 ${-182-44*i} H180`,8,PALK[(i*2)%6]);
   if(go>0){burst(130,-706,go,300,'gold',24,0,TAU,77);for(let k=0;k<2;k++)for(let i=0;i<8;i++){const a=go-.1-k*.7-i*.05,y=-190-44*i,col=PALK[(i+k*2)%6];burst(72,y,a,210,col,7,Math.PI-.55,1.1,i+k*9);burst(188,y,a,210,col,7,-.55,1.1,i+k*9+40)}}
   const j=go>0?Math.abs(sway(4.5,0,12)):0,wv=CITY==='taipei',re=seg(lt,.1,.4)*(1-seg(lt,.6,.95));
   Ln('M-620 -40 Q-380 40 -190 -50',2.6);for(let i=0;i<5;i++){const u=(i+.7)/5.4,x=mix(-600,-200,u),y=-40+sin(u*Math.PI)*42;at(x,y+4,()=>{F('M-17 6 Q-24 22 -17 38 H17 Q24 22 17 6Z','coral',4);Ln('M-9 6 H9 M-9 38 H9 M0 38 V52',3,'gold')},1,1,sway(1.6,i,.12))}
   kid(-330,212,{s:1.12,top:'green',style:'bun',hair:'grey',L:[-26,44],R:wv?[34,-56+sway(8,0,12)]:[28,44],look:[.7,-.8],mouth:go>0?2:1.4});
   kid(-190,216-j*.4,{s:1.24,top:'blue',back:1,L:[-20,-30],R:[20,-30]});
   kid(-190,82-j*.4,{s:.78,top:'coral',back:lt<.1&&!wv,L:[-36,mix(-20,-54,re)],R:[mix(38,16,re),mix(-24,-66,re)+(go>0?sway(8,0,10):0)],look:[0,-1],mouth:re>.2||go>0?2:1.4,style:'beanie',hat:'yellow'});
   kid(-50,214-j,{s:1.16,top:'pink',style:'long',back:1,L:[-30,44],R:go>0?[34,-50]:[30,44]})},
  front(b){corners(b,'leaf','green',230,.26,5)}},
 london:{key:.25,far(b){for(const[x,y,w]of[[-330,-560,1.1],[60,-640,.9],[470,-520,1.2],[-760,-600,1.2],[830,-620,1]])if(!wordy(x-110*w,y-60))at(x,y,()=>F('M-90 20 q-24 -34 18 -44 q10 -44 58 -30 q36 -34 66 8 q44 0 36 38 q4 28 -26 28Z','grey',4),w);
   for(const[x,y,R,s]of[[-640,-130,140,3],[-880,-90,120,8],[640,-140,150,5],[880,-80,120,2]])tree(x,y,R,s,'teal','blue')},
  still:{back:[()=>{['coral','pale','pink'].forEach((k,i)=>{const x=-420+i*130;F(`M${x} 70 V-170 L${x+65} -230 L${x+130} -170 V70Z`,k,80);F(`M${x-6} -166 L${x+65} -234 L${x+136} -166 L${x+126} -150 L${x+65} -208 L${x+4} -150Z`,'navy',30);F(rect(x+48,-6,34,76),'navy',86)});F('M390 70 V-70 L490 -130 L590 -70 V70Z','coral',80);darkWins('london')},()=>{F('M195 80 V-430 H305 V80Z','gold',84,{shade:[['M272 80 V-430 H305 V80Z','coral',84]]});for(let i=1;i<5;i++)Ln(`M${195+i*22} 60 V-416`,1.8);for(const y of[-120,-270])Ln(`M195 ${y} H305`,2.4);
   F('M184 -430 V-534 H316 V-430Z','yellow',80);F('M184 -534 L222 -628 L250 -724 L278 -628 L316 -534Z','blue',70);
   F(oval(250,-482,43),'pale',30);Ln('M250 -482 V-514 M250 -482 V-502',4.6);for(let i=0;i<12;i++){const a=i/12*TAU;Ln(`M${250+cos(a)*34} ${-482+sin(a)*34} L${250+cos(a)*38} ${-482+sin(a)*38}`,2.4)}},b=>{hatchGround(b,80,'grey','pale',3,320);cobbles(b,130,9);},()=>{for(const x of[-400,400]){if(color){c.fillStyle=pat('glow',30+v*20);c.fill(new Path2D(blob(x,-204,84,9,x+v)))}F(rect(x-6,-170,12,310),'navy',86);F(`M${x-20} -172 H${x+20} L${x+27} -236 H${x-27}Z`,'yellow',60);F(`M${x-32} -236 H${x+32} L${x} -268Z`,'navy',10)}for(const[x,y,w]of[[-160,330,120],[260,300,90]])F(oval(x,y,w,w*.17),'sea',2)}]},
  mid(b,lt){still('back');litWins('london',lt*2.2);const wv=CITY==='london';
   /* two umbrellas, each one shared. The light bounces on the first, then gets out of the rain under the second */
   [[-215,.4,'coral'],[125,1.35,'teal']].forEach(([x,hit,k],i)=>{const d=lt-hit,bo=d>0&&d<.6?Math.exp(-d*7)*sin(d*20)*16:0,in_=i?seg(lt,1.15,1.45)*(1-seg(lt,2.35,2.6)):0;at(x+sway(1.8,i*2,5),218,()=>{Ln('M0 -70 V-262',7);
     for(const q of[-1,1])kid(q*66,0,{s:1.18+(q>0)*.05,top:i?(q<0?'pink':'gold'):(q<0?'blue':'green'),skin:i?(q<0?'skin2':'skin4'):(q<0?'skin':'skin3'),hair:i&&q<0?'hair2':'black',style:i?(q<0?'long':'beanie'):(q<0?'short':'bun'),hat:'coral',L:q>0?[-38,mix(4,-2,in_)]:wv&&!i?[-40,-54]:[-30,44],R:q<0?[38,mix(4,-2,in_)]:wv&&i?[40,-54]:[30,44],look:[-q*.9,in_?.2:-.5],mouth:d>0?2:1.5});
     at(0,bo,()=>F('M-142 -236 C-136 -372 136 -372 142 -236 Q106 -262 71 -238 Q36 -262 0 -238 Q-36 -262 -71 -238 Q-106 -262 -142 -236Z',k,70,{shade:[['M-71 -238 C-70 -310 -30 -338 0 -338 V-238 Q-36 -262 -71 -238Z M71 -238 C74 -310 50 -330 40 -332 C100 -318 134 -286 142 -236 Q106 -262 71 -238Z',k,20]]}));
     if(!i&&d>0&&d<.5)wet(()=>{for(let q=0;q<5;q++){const a=-Math.PI/2+(q-2)*.45,r=130+d*90;fade(1-d*2,()=>at(cos(a)*r,-215+sin(a)*r,()=>Ln('M0 0 H18',5,'gold'),1,1,a))}})},1,1,sway(1.8,i,.025))});
   for(let i=0;i<8;i++){const u=(T0*.8+rnd(i))%1;fade(1-u,()=>Ln(oval(-430+i*124,250+Math.round(rnd(i+4)*120),12+u*36,4+u*9),2,'blue'))}},
  over(b,lt){wet(()=>{c.strokeStyle=pat('blue',70);c.lineCap='round';c.lineWidth=3;c.beginPath();const n=land?170:90;for(let i=0;i<n;i++){const x=mix(b.l,b.r,rnd(i)),y=-900+((rnd(i+200)*1400+(CALM?0:T0*760))%1400);if(wordy(x,y))continue;c.moveTo(x,y);c.lineTo(x-6,y+30)}c.stroke()})},
  front(b){corners(b,'teal','leaf',220)}},
 newyork:{key:.3,far(b){const ks=['pale','grey','pale','teal'];for(let i=0;i<16;i++){const x=-1040+i*132,w=96+30*rnd(i),h=(230+290*rnd(i+4))*(land&&x<0?.5:1);F(`M${x} 80 V${-h} H${x+w*.3} V${-h-34} H${x+w*.7} V${-h} H${x+w} V80Z`,ks[i%4],84)}},
  still:{back:[()=>{const B=[[-740,130,250,'pink'],[-600,130,300,'blue'],[-460,110,210,'coral'],[-340,130,380,'teal'],[-200,100,190,'yellow'],[-90,130,280,'blue'],[440,130,230,'coral'],[580,130,320,'teal'],[730,120,220,'yellow']];for(const[x,w,h,k]of B){bld(x,w,h,k,120);F(`M${x-8} ${-h+6} Q${x-4} ${-h-16} ${x+w*.4} ${-h-14} T${x+w+8} ${-h+4} Q${x+w*.7} ${-h+16} ${x+w*.5} ${-h+6} T${x-8} ${-h+6}Z`,'snow',4)}},()=>{F('M90 120 V-370 H130 V-416 H250 V-370 H290 V120Z','navy',84);F('M185 -416 V-640 H195 V-416Z','grey',84,{amp:.7});F('M338 120 V-420 H356 V-490 H372 L382 -640 L392 -490 H408 V-420 H426 V120Z','pale',84,{shade:[['M390 120 V-560 L426 -420 V120Z','blue',84]]});darkWins('newyork')},b=>{F(`M${b.l} 196 C-600 180 -300 206 0 192 S500 184 ${b.r} 200 V${b.b} H${b.l}Z`,'snow',4,{shade:[[`M${b.l} 330 Q0 270 ${b.r} 340 V${b.b} H${b.l}Z`,'pale',4]]});
   F(rect(-480,8,550,200),'brick',4);for(let j=1;j<6;j++)Ln(`M-480 ${8+j*33} H70`,1.8);for(let j=0;j<6;j++)for(let i=0;i<8;i++){const x=-480+i*70+(j%2)*35;if(x>-478)Ln(`M${x} ${10+j*33} v31`,1.8)}},()=>{F('M-506 24 C-500 -22 -400 -6 -320 -10 C-200 -18 -60 2 96 -8 C110 30 60 18 40 30 C20 56 0 24 -40 24 C-120 20 -160 50 -200 28 C-300 16 -340 48 -380 26 C-440 20 -470 52 -506 24Z','snow',3)}]},
  mid(b,lt0){still('back');litWins('newyork',lt0*2.4);const lt=lt0+3.4;
   const f=lt<4.4?0:io(seg(lt,4.4,5.3)),y=mix(-612,-450,f),hit=lt-5.3,lit=lt>4.4;if(lit)wet(()=>{c.fillStyle=pat('glow',v*30);c.fill(new Path2D(blob(190,y,62,9,v)))});at(190,y,()=>{lit?wet(()=>F(oval(0,0,29),'yellow',50)):F(oval(0,0,29),'teal',50);Ln('M-27 -9 H27 M-27 9 H27 M-9 -27 V27 M9 -27 V27',1.8)});
   if(hit>0){burst(190,-450,hit,280,'gold',24,0,TAU,5);burst(-160,-600,hit-.4,200,'coral',18,0,TAU,8);burst(400,-720,hit-.8,210,'green',18,0,TAU,9);wet(()=>{for(let i=0;i<60;i++){const a=hit-rnd(i)*.8;if(a>0){c.fillStyle=pat(PALK[i%6],30);at(-520+rnd(i+9)*1040+sin(a*3+i)*22,-760+a*(190+rnd(i+30)*150),()=>c.fillRect(-9,-5,18,11),1,1,a*4+i)}}})}
   const near=0,wv=CITY==='newyork';
   kid(-256,0,{sit:1,s:1.18,top:'blue',skin:'skin3',style:'beanie',hat:'yellow',L:[-26,40],R:wv?[34,-56+sway(8,0,12)]:[mix(26,18,near),mix(38,16,near)],look:[mix(.2,.9,near),hit>0||lt>3.7?-1:mix(0,.1,near)],mouth:hit>0?2:mix(.8,1.7,near)});
   kid(-112,0,{sit:1,s:1.14,top:'coral',skin:'skin2',style:'long',hair:'hair2',L:[mix(-24,-20,near),mix(36,14,near)],R:hit>0?[34,-56+sway(8,0,10)]:[26,40],look:[mix(-.1,-.9,near)+(lt>3.7?1.1:0),lt>3.7?-1:.1],mouth:hit>0?2:1.4});
   F('M-226 2 L-142 2 L-150 -10 H-218Z','grey',4,{amp:.7});F('M-210 -10 H-158 L-184 -52Z','yellow',60,{amp:.8});F('M-212 -8 H-156 L-160 -18 H-208Z','gold',3,{amp:.7});for(const[x,y]of[[-190,-22],[-177,-24],[-184,-36]])F(oval(x,y,4.5),'coral',20,{line:1.4,amp:.4});for(const k of[-8,6])Ln(`M${-184+k} -60 q8 -10 0 -18 q-8 -8 0 -16`,2.4);
   /* the crowd, cheering */
   for(let i=-1;i<8;i++){const x=-390+i*130+(i%2)*14,jy=hit>0?Math.abs(sway(6,i*1.3,30)):0,up=lt0>.55+((i+1)*7%5)*.12;if(x<b.l-60||x>b.r+60)continue;kid(x,430+(i&1)*26-jy,{s:1.3,back:1,top:['teal','coral','yellow','pink','green','gold'][(i+6)%6],skin:['skin','skin3','skin2','skin4'][(i+4)%4],hair:['black','hair2','black','brick'][(i+4)%4],style:['short','long','beanie','bun'][(i*3+4)%4],hat:'blue',L:up?[-36,-54]:[-30,40],R:up?[36,-54]:[30,40]})}},
  over(b){wet(()=>{c.fillStyle=pat('pale',30);for(let i=0;i<(land?110:64);i++){const y=-900+((rnd(i+20)*1400+(CALM?0:T0*(70+60*rnd(i))))%1400),x=mix(b.l,b.r,rnd(i))+sway(.8,i,26);c.beginPath();c.arc(x,y,4+rnd(i+8)*5,0,TAU);c.fill()}})},
  front(b){for(const[X,w,h]of[[b.l+60,330,150],[b.r-70,360,170]])at(X,b.b,()=>F(`M${-w/2} 20 C${-w*.4} ${-h} ${w*.2} ${-h*1.2} ${w/2} 20Z`,'snow',10,{shade:[[`M0 0 C20 ${-h*.6} ${w*.3} ${-h*.8} ${w/2} 0Z`,'pale',20]]}))}},
 la:{key:.25,far(b,lt){if(color)nightFall(b,FALL(lt));F(oval(-215,-455,74),'yellow',50);for(const[x,y,r]of[[-240,-475,13],[-190,-440,9],[-222,-420,7]])Ln(oval(x,y,r),1.8,'gold');stars([[-20,-600,8],[150,-500,7],[380,-620,9],[-420,-610,7],[-650,-480,8],[640,-470,8],[860,-600,7],[-880,-600,8]]);
   F(`M${b.l} 90 C-800 -40 -700 -110 -560 -30 C-420 -190 -270 -170 -130 -20 C10 -150 160 -160 300 -10 C430 -130 560 -120 700 -20 C800 -80 900 -60 ${b.r} 90Z`,'pink',62,{shade:[['M-330 -160 C-230 -130 -170 -60 -110 40 H-300Z M150 -130 C230 -90 280 -20 330 50 H180Z','blue',62]]})},
  still:{back:[b=>hatchGround(b,70,'teal','teal',3,900),()=>PALMS.la.forEach(p=>trunk(...p)),b=>{hatchGround(b,120,'grass','green',4,330);tufts(b,30,150,380,'leaf',9);for(let i=0;i<14;i++)flower(mix(b.l,b.r,rnd(i+31)),290+Math.round(rnd(i)*90),i%2?'coral':'pink',12);
   at(20,262,()=>{if(color){c.fillStyle=pat('navy',3);c.beginPath();c.ellipse(4,2,270,12,0,0,TAU);c.fill()}});}],crown:CROWN,car:Object.assign([carBody],{box:[-248,-180,262,12]})},
  mid(b,lt){const z=lt>.7,near=seg(lt,.8,1.2)*(1-seg(lt,1.8,2.3)),wv=CITY==='la';still('back');wet(()=>{for(let i=0;i<60;i++){const x=-980+i*34;if(lt<rnd(i+2)*.8||PALMS.la.some(p=>Math.abs(x+3-p[0])<18))continue;const y=92-Math.round(rnd(i+80)*46);c.fillStyle=pat(i%4?'gold':'coral',20);c.fillRect(x,y,7,7)}});
   PALMS.la.forEach(crown);
   kid(-104,154,{sit:1,s:1.14,top:'yellow',skin:'skin4',L:[-26,42],R:[30,30],shut:!wv,mouth:mix(.6,1.5,near),tilt:.07});
   kid(-14,156,{sit:1,s:1.08,top:'teal',skin:'skin2',style:'long',L:[-22,38],R:wv?[34,-56+sway(8,0,12)]:[26,42],tilt:-.17,look:[.4,-.8],shut:!wv&&near<.4,mouth:mix(.6,1.5,near)});
   if(near<.4)zzz(56,-20,lt,FALL(lt)>.5?'yellow':'navy');
   at(20,262,()=>still('car'));
   const hop=lt>.7&&lt<2.05?Math.abs(sin((lt-.7)*7))*34:0;at(-322,262-hop,()=>{const w=Math.round(sway(z?12:1,0,9));limb(new Path2D(`M34 -12 Q62 -16 ${60-w} -46`),8,'tan');F('M36 0 C46 -52 22 -72 -4 -74 C-32 -72 -32 -48 -28 -44 L-30 0Z','tan',80);F('M-46 -92 C-46 -124 18 -128 18 -92 C18 -62 -46 -62 -46 -92Z','tan',40);F('M8 -112 C28 -118 32 -84 22 -72 C12 -78 8 -96 8 -112Z M-36 -112 C-56 -118 -60 -84 -50 -72 C-40 -78 -36 -96 -36 -112Z','gold',80);for(const k of[-26,-4])z?dot(k,-94,4.4):Ln(`M${k-4} -95 q4 5 8 0`,3);dot(-15,-82,5.5);if(z)F('M-21 -75 Q-15 -56 -9 -75Z','coral',80,{line:2,amp:.5})})},
  front(b){corners(b,'teal','green',260,.1,7)}},
 window:{key:2.8,slow:26,far(b){nightSky(b,NIGHT,'night');wet(()=>{stars([[-380,-640,8],[380,-600,8],[-560,-500,7],[620,-520,8],[-820,-620,9],[860,-640,7],[-420,-380,6],[430,-370,6]]);F('M330 -700 C290 -694 268 -660 276 -626 C284 -594 316 -580 346 -590 C312 -600 298 -626 302 -652 C306 -676 316 -690 330 -700Z','yellow',40)});for(const[x,y,R,s]of[[-620,-150,170,3],[-880,-90,140,8],[620,-170,170,5],[870,-90,130,2],[-400,-60,110,6],[410,-60,110,9]])tree(x,y,R,s,'teal','blue')},
  still:{back:[b=>{hatchGround(b,100,'grass','green',4,320);
   F(rect(-300,-520,600,650),'pink',4,{shade:[[rect(-300,-520,600,60),'coral',4],[rect(220,-520,80,650),'coral',84]]});for(let j=0;j<16;j++)for(let i=0;i<8;i++)if(rnd(i+j*9)>.66)Ln(`M${-296+i*76+(j%2)*36} ${-450+j*36} h34 v16`,1.8);
   F(rect(150,-770,54,200),'coral',4);F(rect(141,-784,72,20),'navy',4);},()=>{F('M-370 -500 L0 -780 L370 -500 L340 -476 H-340Z','blue',50,{shade:[['M0 -780 L370 -500 L340 -476 H60Z','navy',130]]});for(let j=0;j<4;j++){const y=-520-j*56,w=320-j*74;Ln(`M${-w} ${y} `+Array.from({length:Math.round(w/22)},()=>'q22 20 44 0').join(' '),2)}
   F(rect(-150,-350,300,390),'navy',38,{line:0});},b=>{tufts(b,30,130,380,'leaf',12);for(const x of[-250,-215,-180,190,225])flower(x,118+x%3*4,x%2?'yellow':'coral',15)}],vines:Object.assign([()=>{Ln('M250 124 C300 40 236 -40 276 -130 C310 -210 240 -280 280 -390',3.6,'leaf');for(let i=0;i<20;i++){const x=262+sin(i*1.2)*30+rnd(i)*16,y=110-i*25,f=leafy(x,y,34,rnd(i+3)*6,.32);F(f.d,i%2?'leaf':'green',50,{line:1.8,amp:.8})}}],{box:[195,-420,345,150]})},
  mid(b,lt){const t=lt+T.window[0],g=seg(t,T.glow,T.glow+1.1);still('back');if(color&&g>0){c.save();c.beginPath();c.rect(-150,-350,300,390);c.clip();c.clip(new Path2D(blob(mix(-176,0,g),-150,10+Math.round(g*12)*32,11,4)));c.fillStyle=PAPER;c.fillRect(-160,-360,320,410);c.fillStyle=pat('yellow',58);c.fillRect(-160,-360,320,410);c.restore()}
   F('M-150 -350 H-86 C-100 -200 -120 -80 -150 -20Z M150 -350 H86 C100 -200 120 -80 150 -20Z','coral',80);
   const up=t>T.knock+.65?1:t>T.knock+.5?.5:0,purr=g*Math.max(0,sway(3,0,2));
   at(72,40,()=>{limb(new Path2D(`M36 -8 Q84 -2 ${78+Math.round(sway(2.4,0,8))} -46`),9,'coral');F(`M-46 0 C-58 -44 -30 ${-58-up*22} 0 ${-56-up*24} C34 ${-54-up*18} 46 -30 42 0Z`,'coral',80,{shade:[['M-20 0 C-22 -26 -10 -38 0 -38 C12 -38 20 -26 18 0Z','snow',30]]});for(const y of[-44,-32])Ln(`M30 ${y} l12 3 M-30 ${y} l-12 3`,4,'brick');at(0,-60-up*42-purr,()=>{F('M-34 0 L-34 -48 L-14 -31 H10 L30 -48 V0 C28 27 -32 27 -34 0Z','coral',40,{shade:[['M-20 4 C-20 -6 16 -6 16 4 C16 18 -20 18 -20 4Z','snow',30]]});Ln('M-10 -30 v9 M-2 -31 v11 M6 -30 v9',4,'brick');for(const k of[-14,10])up===1?(F(oval(k,-6,7.5),'snow',20,{line:1.6,amp:.4}),dot(k,-6,3.4)):(c.strokeStyle=DARK,c.lineWidth=3,c.beginPath(),c.moveTo(k-5,-6),c.quadraticCurveTo(k,-1,k+5,-6),c.stroke());dot(-2,4,3.4,'oklch(.6 .15 14)');c.strokeStyle=DARK;c.lineWidth=1.6;c.beginPath();for(const s of[-1,1])for(const d of[0,6]){c.moveTo(-2+s*14,5+d);c.lineTo(-2+s*44,1+d*1.6)}c.stroke()})},1.08);if(!up)zzz(110,-70,lt);
   Ln('M0 -350 V40 M-150 -155 H150',8,'navy');Ln('M-150 -350 H150 V40 H-150Z',10,'navy');F(rect(-182,38,364,26),'pale',3);
   for(const d of[.05,.45]){const a=t-T.knock-d;if(a>0&&a<.7)wet(()=>fade(1-a/.7,()=>{for(let i=-1;i<2;i++){const A=Math.PI+i*.55;Ln(`M${-186+cos(A)*(40+a*34)} ${-150+sin(A)*(40+a*34)} L${-186+cos(A)*(64+a*50)} ${-150+sin(A)*(64+a*50)}`,6,'coral')}}))}
   if(g>0)wet(()=>{for(let i=0;i<16;i++){const A=-Math.PI*(.02+i/15*.96)+(i%2)*.05,r0=235+(i%2)*26,r1=r0+Math.round(g*8)*(9+4*rnd(i+v));if(sin(A)*r0-150>-560)Ln(`M${cos(A)*r0} ${-150+sin(A)*r0} L${cos(A)*r1} ${-150+sin(A)*r1}`,7,i%2?'gold':'yellow')}});
   still('vines')},
  front(b){corners(b,'green','leaf',230)}}
};
function zzz(x,y,lt,k='navy'){wet(()=>{for(let i=0;i<3;i++){const u=(lt*.45+i/3)%1;fade(sin(u*Math.PI),()=>at(x+u*34+i*3,y-u*70,()=>Ln('M0 0 H12 L0 14 H12',3.4,k),.7+u*.7))}})}

function watArun(){at(372,0,()=>{
 /* Wat Arun */
 F('M-560 60 L-545 -46 L-506 -62 L-500 -122 C-448 -156 -404 -290 -386 -470 L-372 -566 L-358 -470 C-340 -290 -296 -156 -244 -122 L-238 -62 L-199 -46 L-184 60Z','pale',70,{shade:[['M-372 -570 C-340 -290 -296 -150 -180 60 H-372Z','blue',70]]});
 for(let i=0;i<8;i++){const u=i/8,w=mix(112,14,u**.5),y=-140-u*350;Ln(`M${-372-w} ${y} Q-372 ${y+12} ${-372+w} ${y}`,i%2?2.4:6,i%2?'pencil':'yellow')}
 Ln('M-545 -46 H-199 M-500 -122 H-244 M-372 -566 V-604',2.6);F('M-396 60 V-6 Q-372 -40 -348 -6 V60Z','navy',10);
 for(const[x,h]of[[-540,170],[-204,170]])F(`M${x-24} 60 C${x-22} ${20-h*.4} ${x-8} ${40-h*.8} ${x} ${20-h} C${x+8} ${40-h*.8} ${x+22} ${20-h*.4} ${x+24} 60Z`,'pale',80);
 })}

/* ---------- the camera, the coloring in, and the light ---------- */
let FPS=12,lastF=-1,lastM='';
const mkc=()=>{const e=document.createElement('canvas');e.width=cv.width;e.height=cv.height;return e};
const SHELTER=[1.1,1.4,2.3,2.5].map(l=>when('london',l));
let LEFT=[0,-58];
const inTrip=t=>{for(let i=0;i<N_-1;i++)if(t>T[K_[i]][1]&&t<T[K_[i+1]][0])return i;return -1};
/* the camera barely moves; places melt into each other (see draw) */
function camAt(i,t){const k=K_[i],[E,X]=T[k],tt=cl(t,E,X);
 let x=k==='home'?0:k==='start'?mix(-14,14,seg(tt,E,X)):mix(-12,12,seg(tt,E,X)),y=0,z=1;
 if(k==='window'){const b=io(seg(tt,E+.3,T.knock+.6));x=mix(-60,0,b);y=-80*b;z=1+(land?.04:.12)*b}
 if(k==='taipei'||k==='dubai'){const b=io(seg(tt,when(k,.4),when(k,1.8)))*(1-io(seg(tt,when(k,2.3),X)));y=-(k==='dubai'?(land?95:150):70)*b}
 return{x,y,z}}
const px=(k,x,y,p=1)=>{const s=S*(1+(k.z-1)*p);return[W/2+(x-k.x*p)*s,GY+(y-k.y*p)*s,s]};
/* between two places the light draws one smooth loop: it leaves the way it was going and arrives the way it will go on */
function swoop(i,ts,t){const X=T[K_[i]][1],E=T[K_[i+1]][0],h=E-X,u=(ts-X)/h,u2=u*u,u3=u2*u,at=(j,a)=>px(camAt(j,t),...way(K_[j],loc(K_[j],a-T[K_[j]][0]))),a=at(i,X),b=at(i+1,E),p=at(i,X-.1),q=at(i+1,E+.1);
 return[0,1,2].map(n=>(2*u3-3*u2+1)*a[n]+(u3-2*u2+u)*h*(a[n]-p[n])*10+(3*u2-2*u3)*b[n]+(u3-u2)*h*(q[n]-b[n])*10)}
function light(ts,t){let i=0;while(i<N_-1&&ts>=T[K_[i+1]][0])i++;const g=j=>{const k=K_[j],w=k==='home'?(on?LEFT:homeAt(ts)):way(k,loc(k,ts-T[k][0]));return px(camAt(j,t),w[0],w[1])};
 if(i&&i<N_-1&&ts>T[K_[i]][1])return swoop(i,ts,t);
 if(i<N_-1&&ts>T[K_[i]][1]){const u=io(seg(ts,T[K_[i]][1],T[K_[i+1]][0])),a=g(i),b=g(i+1);return[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]}return g(i)}
function layer(k,p,f){const s=S*(1+(k.z-1)*p);c.save();c.translate(W/2-k.x*p*s,GY-k.y*p*s);c.scale(s,s);f({l:-W/2/s+k.x*p-30,r:W/2/s+k.x*p+30,b:(H-GY)/s+k.y*p+30});c.restore()}
function scribbled(k,kk,lt){const P=PLACE[k],sl=P.slow||80;layer(kk,1,()=>{c.strokeStyle='#000';c.lineCap='round';const end=Math.min(lt,P.key+.1);for(let ts=0;ts<end;ts+=.2){const l=way(k,ts),a=lt-ts,r=70*Math.min(1,a*2)+(ts>P.key-.35?Math.max(0,a-.2)**1.5*(land?1000:800):Math.max(0,a-.5)**1.7*sl);if(r<6||r>2600&&ts<end-.3)continue;const g=Math.max(11,r/16),n=Math.ceil(r/g),A=-1.02+.12*sin(ts*3);c.lineWidth=g*1.5;c.beginPath();
  for(let i=-n;i<=n;i++){const o=i*g,h=Math.sqrt(Math.max(0,r*r-o*o)),e=q=>(rnd(i*3+q+ts*10)-.35)*Math.min(70,r*.34),x0=-h-e(1),x1=h+e(2);c.moveTo(l[0]+cos(A)*x0-sin(A)*o,l[1]+sin(A)*x0+cos(A)*o);c.lineTo(l[0]+cos(A)*x1-sin(A)*(o+g*.5),l[1]+sin(A)*x1+cos(A)*(o+g*.5))}c.stroke()}});}
/* coloring by hand: patches of back-and-forth strokes that start one after another, grow, and join up.
   near(x,y) says how early a patch starts, 0 to 1. Everything here is in screen pixels */
let DABS={};
function dabs(id,near,h=H){return DABS[id]||(DABS[id]=(()=>{const z=land?H/2.7:W/2.1,L=[];for(let j=0;j*z<h+z*.5;j++)for(let i=0;i*z<W+z*.5;i++){const n=i*7+j*31+id.length*3,x=(i+(j%2)*.4+(rnd(n)-.5)*.3)*z,y=(j+(rnd(n+1)-.5)*.3)*z;L.push({x,y,n,R:z*(.86+.16*rnd(n+2)),A:-1.02+(rnd(n+3)-.5)*.7,o:near(x,y)+rnd(n+4)*.22})}
 const a=Math.min(...L.map(d=>d.o)),b=Math.max(...L.map(d=>d.o));for(const d of L)d.o=(d.o-a)/(b-a||1)*.6;return L})())}
let GRAIN=null;
function rub(g,L,u,pens){g.lineCap=g.lineJoin='round';for(const d of L){const p=cl((u-d.o)/.4);if(p<=0)continue;const R=d.R*mix(.55,1.12,p),m=15,s=R*2/m,go=cl(p*1.5)*(m+1),q=new Path2D(),C=cos(d.A),Z=sin(d.A);
  for(let i=0;i<=m&&i<go;i++){const o=-R+i*s,w=Math.sqrt(Math.max(0,R*R-o*o))*(.86+.24*rnd(d.n+i*3)),k=i%2?-1:1,f=Math.min(1,go-i),P=(e,o)=>[d.x+C*e-Z*o,d.y+Z*e+C*o];if(i)q.lineTo(...P(-w*k,o));else q.moveTo(...P(-w*k,o));q.lineTo(...P(-w*k+2*w*k*f,o+s*.45))}
  for(const[style,w]of pens){g.strokeStyle=style;g.lineWidth=s*w*mix(.8,1.45,p);g.stroke(q)}}}
/* the grainy edge of a crayon stroke, then its solid middle */
const maskPens=g=>{if(!GRAIN){const e=document.createElement('canvas');e.width=e.height=N;const x=e.getContext('2d');x.fillRect(0,0,N,N);x.globalCompositeOperation='destination-out';x.drawImage(TOOTH,0,0);GRAIN=g.createPattern(e,'repeat');GRAIN.setTransform(new DOMMatrix().scale(1/D*Math.max(1,D*.75)))}return[[GRAIN,1.25],['#000',.72]]};
/* how soon the light passes a spot */
const passing=pts=>(x,y)=>{let b=1e9,k=0;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<b){b=d;k=i}});return k/(pts.length-1||1)*.5+b/Math.hypot(W,H)*.9};
/* night, colored in over the sky from the top down */
const nightFall=(b,u)=>{if(u<=0)return;if(u>=1)return nightSky(b,NIGHT,'night');c.save();c.setTransform(D,0,0,D,0,0);const p=pat('night',24),m=p.turn;p.setTransform&&p.setTransform(new DOMMatrix().scale(S).multiply(m));rub(c,dabs('dusk',(x,y)=>Math.hypot(x-W*(land?.2:.5),y-H*.16)/H,GY),u,[[p,1.05],[NIGHT,.62],[p,.9]]);p.setTransform&&p.setTransform(m);c.restore()};
const FALL=lt=>(lt-.95)/1.5;
/* outlines that run edge to edge get one fixed width. If they followed the camera, each picture would have to measure them all over again, which is slow */
const wide=()=>({l:-W/2/S-110,r:W/2/S+110,b:(H-GY)/S+30});
const wob=t=>((Math.floor(t*5+1e-6)%3)+3)%3;
/* one place at one moment, in up to three short steps: the sketch, the colored one, then the color kept only where the light has scribbled */
function paintSteps(i,t,buf){const k=K_[i],P=PLACE[k],lt=loc(k,t-T[k][0]),kk=camAt(i,t),g=buf.getContext('2d'),full=P.lit||lt>P.key+1.75,w=wob(t);
 const step=f=>()=>{T0=t;v=w;pk=k;f();c=M;color=true};
 const pass=(x,col)=>step(()=>{c=x;color=col;c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=PAPER;c.fillRect(0,0,W,H);layer(kk,.6,()=>P.far(wide(),lt));layer(kk,1,b=>P.mid(b,lt));layer(kk,1.3,P.front);if(P.over)layer(kk,1.1,b=>P.over(b,lt))});
 if(full)return[pass(g,true)];if(lt<=-.9)return[pass(g,false)];
 return[pass(g,false),pass(oc,true),step(()=>{c=kc;kc.setTransform(D,0,0,D,0,0);kc.globalCompositeOperation='source-over';kc.clearRect(0,0,W,H);scribbled(k,kk,lt);kc.setTransform(1,0,0,1,0,0);kc.globalCompositeOperation='source-atop';kc.drawImage(O,0,0);g.setTransform(1,0,0,1,0,0);g.drawImage(K,0,0)})]}
function spark(t,where=light){const a=where(t,t),b=1,held=Math.max((on&&t>GO?1:0)*(1-seg(t,T.send-.1,T.send+.2)),seg(t,SHELTER[0],SHELTER[1])*(1-seg(t,SHELTER[2],SHELTER[3])),seg(t,T.knock-.5,T.knock)*(1-seg(t,T.glow,T.glow+.5))*.8),kn=t>T.knock&&t<T.glow?Math.max(0,sin(seg(t,T.knock,T.knock+.22)*Math.PI),sin(seg(t,T.knock+.4,T.knock+.62)*Math.PI))*16*a[2]:0,s=a[2]*mix(.4,1,b),x=a[0]+kn,y=a[1],pu=1+(CALM?0:.08*sin(t*5));
 c.save();c.lineCap='round';let p=[x,y];for(let i=1;i<26;i++){const ts=t-i*.06;if(on&&ts<0)break;const r=where(ts,t),u=1-i/26;if(Math.hypot(r[0]-p[0],r[1]-p[1])>.4){c.save();c.scale(S,S);c.strokeStyle=pat(i%5<3?'yellow':'gold',30);c.lineWidth=3+11*u;c.beginPath();c.moveTo(p[0]/S,p[1]/S);c.lineTo(r[0]/S,r[1]/S);c.stroke();c.restore()}p=r}
 c.translate(x,y);c.scale(s,s);const dark=!on||t<T.start[1]+GO*.4||t>when('la',1.8);if(dark)halo(0,0,150,.95);else c.fillStyle=pat('glow',50+v*20),c.fill(new Path2D(blob(0,0,mix(58,38,held)*pu,9,v*9)));
 c.strokeStyle=pat('gold',30);c.lineWidth=4.5;for(let i=0;i<9;i++){const A=i/9*TAU+v*.22,r=mix(33,24,held),q=r+11+5*rnd(i+v);c.beginPath();c.moveTo(cos(A)*r,sin(A)*r);c.lineTo(cos(A)*q,sin(A)*q);c.stroke()}
 const q=shaky(oval(0,0,held>.5?16:20),1);c.fillStyle=PAPER;c.fill(q);c.fillStyle=pat('yellow',50);c.fill(q);ink(q,3.4,'gold');c.restore()}
/* ---------- drawing one moment ---------- */
function turnPage(i,t,fresh){const X=T[K_[i]][1],B=sheet(i+1),u=(clockAt(t)-X)/(GO*.94);if(u>=1){c.drawImage(B.cv,0,0,W,H);return}
 if(fresh||qc.page!==i||qc.from!==B.cv){qc.page=i;qc.from=B.cv;qc.setTransform(D,0,0,D,0,0);qc.globalCompositeOperation='source-over';qc.clearRect(0,0,W,H);rub(qc,dabs('to'+i,passing([0,.2,.4,.6,.8,1].map(k=>swoop(i,X+k*GO,X+k*GO)))),u,maskPens(qc));qc.globalCompositeOperation='source-in';qc.drawImage(B.cv,0,0,W,H)}
 c.drawImage(Q_,0,0,W,H)}
const MELT=1.7;
const clockAt=t=>Math.floor(t*FPS+1e-6)/FPS;
/* three sheets: the place on screen, the next one during a trip, and a spare that the coming picture is painted on */
let SHEETS=[],jobs=[];
const sheet=i=>SHEETS.find(s=>s.i===i);
function queue(i,t,both){for(const n of both?[i,i+1]:[i]){let s;const go=()=>{s=SHEETS.find(x=>x.i!==i&&!(both&&x.i===i+1))||SHEETS.find(x=>x.i<0);return s};
  jobs.push(()=>{go();s.i=-1;const st=paintSteps(n,t,s.cv);st.push(()=>{const o=sheet(n);if(o)o.i=-1;s.i=n;s.cam=camAt(n,t)});const last=st.pop(),end=st.pop();jobs.unshift(...st,()=>{end();last()});jobs.shift()()})}}
function draw(t,force){const tr=inTrip(t),e=t-T.globe,f=Math.floor(t*FPS+1e-6),tq=clockAt(t),fresh=force||f!==lastF;if(on)ui(t);if(!fresh&&FPS<9&&(tr<0&&!jobs.length||e>4))return false;
 let i=0;while(i<N_-1&&t>=T[K_[i+1]][0])i++;let busy=fresh;
 if(e<MELT&&(e<=0||!sheet(i))){const both=i<N_-1&&t>T[K_[i]][1]-.25;
  if(force)jobs=[];if(fresh&&!jobs.length){lastF=f;queue(i,tq,both)}
  /* normally one step per frame, so the light never waits. All at once only if a sheet is missing */
  if(jobs.length){jobs.shift()();busy=true}while(jobs.length&&(force||!sheet(i)||tr>=0&&!sheet(tr+1)))jobs.shift()();
  if(!sheet(i)||tr>=0&&!sheet(tr+1)){queue(i,tq,tr>=0);while(jobs.length)jobs.shift()()}}
 else{if(fresh)lastF=f;jobs=[]}
 T0=tq;v=wob(tq);
 c=M;color=true;c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=PAPER;c.fillRect(0,0,W,H);
 if(e<=0){const A=sheet(i);{if(tr>0){if(tr===1||tr===N_-2){c.drawImage(A.cv,0,0,W,H);turnPage(tr,t,fresh)}else{const u=(t-T[K_[tr]][1])/GO,z=1+.07*io(u);fade(1-io(seg(u,0,.7)),()=>c.drawImage(A.cv,W/2*(1-z),GY*(1-z),W*z,H*z));fade(io(seg(u,.22,.95)),()=>c.drawImage(sheet(tr+1).cv,0,0,W,H))}}else c.drawImage(A.cv,0,0,W,H);
   /* between pictures the camera keeps gliding: the last picture is nudged to where the camera is now */
   if(tr<0&&e<=0){const n=camAt(i,t),o=A.cam,q=n.z/o.z,dx=W/2-n.x*n.z*S-q*(W/2-o.x*o.z*S),dy=GY-n.y*n.z*S-q*(GY-o.y*o.z*S);if(Math.abs(dx)+Math.abs(dy)+Math.abs(q-1)*W>.05)c.drawImage(A.cv,dx,dy,W*q,H*q)}
   if(tr===0)fade(io(seg(t,T.home[1],T.start[0]-.2)),()=>c.drawImage(sheet(1).cv,0,0,W,H));
   if(e<=0)spark(t)}}
 if(e>0){finale(t);if(e<MELT){const u=io(seg(e,0,1.4)),l=light(T.globe,T.globe),z=1+.3*u;fade(1-u,()=>c.drawImage(sheet(i).cv,l[0]*(1-z),l[1]*(1-z),W*z,H*z))}if(t<T.jump+.02)spark(t,finLight)}
 if(again&&t<.8)fade(1-io(seg(t,0,.8)),()=>{c.fillStyle=NIGHT;c.fillRect(0,0,W,H)});return e>0?fresh:busy}
function size(){const w=innerWidth,h=cv.clientHeight||innerHeight;if(w===W&&h===H||w<2||h<2)return;const same=w===W&&Math.abs(h-H)<90;W=w;H=h;D=Math.min(devicePixelRatio||1,2);land=W>=H;PALMS.la[0][2]=land?330:590;PALMS.la[4][2]=land?290:480;cv.width=W*D;cv.height=H*D;GY=H*.66;{const p=!land,cb=Math.max(H*.13,72)+1.15*(p?Math.min(58,Math.max(34,W*.096)):Math.min(64,Math.max(28,H*.07)))+6+44*(!p&&W<900?2:1);S=Math.min(W/900,H/1300);/* in-between windows: keep the tall things below the words */if(p||W<H*1.5)S=Math.min(S,(GY-cb)/(p?810:660))}O=mkc();oc=O.getContext('2d');K=mkc();kc=K.getContext('2d');Q_=mkc();qc=Q_.getContext('2d');DABS={};GRAIN=null;SHEETS=[0,1,2].map(()=>({cv:mkc(),i:-1}));jobs=[];peel(()=>true);FIN=null;const n=Math.max(256,Math.round(TILE*S*D));if(!TOOTH||Math.abs(n/N-1)>.25){N=n;PT_={};TOOTH=tooth();warm=[];for(const k in BOX)for(let i=0;i<3;i++)warm.push([k,i])}lastF=-1}
/* the same crayon, for the big words */
function crayonWords(){const o=v;v=0;const e=tile('yellow',0);v=o;document.documentElement.style.setProperty('--crayon',`url(${e.toDataURL()})`)}
let warm=[];function mixCrayons(n=1){while(n--&&warm.length){const[k,i]=warm.shift(),o=v;v=i;c=M;pat(k);v=o}}

/* ---------- the Earth ---------- */
const LANDS=[[-168,66,-156,71,-125,70,-95,72,-82,68,-94,59,-82,52,-79,55,-77,62,-65,59,-56,52,-66,45,-70,42,-75,36,-81,31,-80,25,-84,30,-97,27,-97,20,-88,21,-88,16,-83,10,-79,9,-86,12,-95,16,-106,22,-113,30,-117,33,-124,40,-124,48,-133,56,-150,60,-164,55,-158,59,-166,62],
[-79,9,-71,12,-60,9,-50,1,-35,-6,-39,-16,-48,-27,-57,-37,-65,-42,-68,-53,-74,-50,-72,-32,-71,-18,-81,-5,-78,2],
[-17,15,-16,24,-6,35,10,37,20,32,32,31,37,20,43,12,51,12,40,-4,40,-16,33,-27,26,-34,18,-34,12,-17,9,0,8,4,-8,5],
[-9,37,-9,43,-1,44,-4,48,3,51,8,54,11,57,6,59,8,63,20,70,40,67,60,69,75,73,105,77,140,73,170,69,180,66,163,58,156,52,160,61,140,55,135,44,128,38,126,35,122,40,118,38,122,31,118,24,108,20,109,12,105,9,100,13,103,2,99,8,97,17,90,22,80,14,77,8,73,18,67,25,57,26,50,30,56,24,59,22,45,13,39,21,34,29,36,36,27,37,23,37,19,42,13,45,18,40,15,38,9,44,3,43,-1,37],
[114,-22,122,-18,131,-12,137,-16,142,-11,146,-19,153,-27,150,-37,141,-38,131,-32,116,-35],[-5,50,1,51,0,53,-3,58,-5,57,-4,54],[130,32,136,34,141,36,142,43,140,41,136,36],[-45,60,-22,70,-20,80,-55,81,-68,76,-53,68],[109,1,117,6,118,1,115,-4],[95,5,105,-5,103,-1],[131,-1,141,-3,150,-10,140,-8],[44,-20,49,-13,49,-18,46,-25],[173,-35,178,-38,170,-46,167,-45],[120,22,122,25,120.5,24.5],[120,18,122,14,125,7,122,8]
].map(a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i],a[i+1]]);return r});
const PT={taipei:[121.5,25],bangkok:[100.5,13.7],london:[0,51.5],newyork:[-74,40.7],la:[-118,34]};
const TZ={'Asia/Taipei':PT.taipei,'Asia/Bangkok':PT.bangkok,'Europe/London':PT.london,'America/New_York':PT.newyork,'America/Los_Angeles':PT.la,'America/Chicago':[-88,42],'Asia/Singapore':[104,1.3],'Asia/Hong_Kong':[114,22],'Asia/Shanghai':[121,31],'Asia/Tokyo':[140,35.7],'Asia/Seoul':[127,37.5],'Europe/Paris':[2.3,48.9],'Australia/Sydney':[151,-34]};
let HOME=TZ[Intl.DateTimeFormat().resolvedOptions().timeZone]||[cl(-new Date().getTimezoneOffset()/4,-180,180),25];
const vec=([o,a])=>{o*=TAU/360;a*=TAU/360;return[cos(a)*sin(o),sin(a),cos(a)*cos(o)]};
const inPoly=(p,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])r=!r;return r};
const LV=LANDS.map(p=>{const r=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/4));for(let k=0;k<n;k++)r.push(vec([mix(a[0],b[0],k/n)+sin(k*9+i)*.4,mix(a[1],b[1],k/n)+cos(k*7+i)*.4]))});return r});
const DOTS=[];for(let i=0;DOTS.length<620&&i<9000;i++){const p=[rnd(i)*360-180,Math.asin(rnd(i+5e3)*1.75-.8)*360/TAU];if(p[1]<68&&LANDS.some(l=>inPoly(p,l)))DOTS.push({v:vec(p),r:rnd(i+77)})}
/* ---------- the ending: everyone the light met, on top of the world, with one space left for you ----------
   Everything here is drawn once and then only moved, so it stays smooth on phones. */
let FIN=null,taps=[],hops_=[];
const UP_={L:[-36,-54],R:[36,-54]},HOLD={L:[-44,16],R:[44,16]};
/* [angle on the Earth, front row?, looks] */
const CROWD=[[-25,0,{top:'gold',skin:'skin',style:'beanie',hat:'coral'}],[-15,0,{top:'teal',skin:'skin4',style:'long'}],[-5,0,{top:'blue',skin:'skin3',style:'beanie',hat:'yellow'}],[5,0,{top:'coral',skin:'skin2',style:'long',hair:'hair2'}],[15,0,{top:'yellow',skin:'skin4',style:'bun'}],[25,0,{top:'teal',skin:'skin2',style:'long'}],
 [-29.5,1,{top:'green',skin:'skin4',style:'long'}],[-19.7,1,{top:'snow',skin:'skin3',style:'short',pants:'pale'}],[-10,1,{top:'blue',skin:'skin',style:'beanie',hat:'yellow'}],[10,1,{top:'coral',skin:'skin3',style:'bun'}],[19.7,1,{top:'pink',skin:'skin2',style:'long'}],[29.5,1,{top:'teal',skin:'skin',style:'bun',hair:'hair2'}]];
const YOU={top:'yellow',skin:'skin2',style:'short'},KIDS=1.55,BACKS=1.25,RB=820;
const partyHat=k=>{F('M-20 -154 L0 -208 L20 -154 Q0 -146 -20 -154Z',k,70,{line:2.4});F(oval(0,-209,8),'yellow',20,{line:2})};
const pic=(l,t,r,b,s,f)=>{const e=document.createElement('canvas'),z=s*D;e.width=Math.ceil((r-l)*z);e.height=Math.ceil((b-t)*z);const g=e.getContext('2d');g.setTransform(z,0,0,z,-l*z,-t*z);const o=[c,color,v,T0];c=g;color=true;f();[c,color,v,T0]=o;return{e,l,t,w:r-l,h:b-t}};
const put=(p,x,y,s=1,r=0,sy=s)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,sy);c.drawImage(p.e,p.l,p.t,p.w,p.h);c.restore()};
function planFinale(){const a=end.getBoundingClientRect(),flat=land&&H<=500;foot.style.top=flat?'':a.bottom+Math.max(12,Math.min(H*.032,34))+'px';foot.style.bottom=flat?'':'auto';const b=$('#foot .row').getBoundingClientRect(),low=land?H*.84:H-64,high=land?H*.06:b.bottom+4,Y=land?low:H*.84,u=land?Math.min(W*.56/900,H/1080):Math.min(W/900,Math.max(150,Y-high)/520),X=land?W*.72:W/2,F_=FIN={u,X,Y,high,low,todo:[],kids:[],you:[],lan:[],bg:null};
 const add=f=>F_.todo.push(f);
 add(()=>{const e=document.createElement('canvas');e.width=cv.width;e.height=cv.height;F_.bg=e;F_.g=e.getContext('2d');F_.g.setTransform(D,0,0,D,0,0);into(F_.g,()=>{c.fillStyle='oklch(.32 .09 285)';c.fillRect(0,0,W,H);c.save();c.scale(S,S);c.fillStyle=pat('night2',24);c.fillRect(0,0,W/S,H/S);c.restore();c.save();c.translate(X,Y);c.scale(u,u);halo(0,-90,1050,.7,60);for(let i=0;i<34;i++){const x=(rnd(i*3+1)*W-X)/u,y=(rnd(i*7+2)*(Y-40*u)-Y)/u,py=Y+y*u,px_=X+x*u;if(land?px_<W*.5&&py>H*.16&&py<H*.9:py<Y-(Y-high)/1.24+20)continue;star5(x,y,5+rnd(i)*4,'yellow')}c.restore()})});
 add(()=>into(F_.g,()=>{c.save();c.translate(X,Y+RB*u);c.scale(u,u);ball(RB);c.restore()}));
 CROWD.forEach(([ang,front,o],i)=>{F_.kids[i]=[[],[]];const s=front?KIDS:BACKS;for(const pose of[0,1])for(const w of[0,1])add(()=>{F_.kids[i][pose][w]=pic(-78,-236,78,14,u*s*1.12,()=>{v=w;T0=.8;kid(0,0,{...o,...(pose?UP_:HOLD),look:[ang<0?.8:-.8,pose?-.6:.1],mouth:pose?2:1.4});if(pose&&front&&o.style!=='beanie')partyHat(['green','coral','pink','yellow'][i%4])})})});
 for(const w of[0,1])add(()=>{F_.you[w]=pic(-78,-236,78,14,u*KIDS*1.25,()=>{v=w;T0=.8;kid(0,0,{...YOU,...UP_,mouth:2});partyHat('pink')})});
 add(()=>{F_.ghost=pic(-90,-190,90,14,u*KIDS*1.25,()=>{c.setLineDash([13,12]);c.strokeStyle='oklch(.95 .09 90)';c.lineWidth=5;c.lineCap='round';c.fillStyle='oklch(.92 .1 88 / .2)';c.fill(new Path2D(oval(0,-128,38)));for(const d of[oval(0,-128,38),'M-26 -88 L-35 -34 H35 L26 -88','M-13 -34 V-4 M13 -34 V-4','M-26 -80 L-66 -52 M26 -80 L66 -52'])c.stroke(new Path2D(d))})});
 ['gold','coral','yellow','pink','peach'].forEach((k,i)=>add(()=>{F_.lan[i]=pic(-130,-130,130,130,u*1.1,()=>{v=i%3;halo(0,0,128,.42,75);c.fillStyle='oklch(.93 .1 88)';const d='M-30 -46 Q0 -64 30 -46 Q42 0 26 46 Q0 54 -26 46 Q-42 0 -30 -46Z';c.fill(shaky(d));c.fillStyle=pat(k,80);c.fill(shaky(d));c.fillStyle=pat('yellow',80);c.fill(shaky('M-20 44 Q0 -14 20 44Z'));ink(shaky(d),3);Ln('M-25 47 Q0 56 25 47',5,'brick')})}))}
const into=(g,f)=>{const o=[c,color,v];c=g;color=true;v=0;f();[c,color,v]=o};
/* one small step at a time, between pictures. True while there is more to do */
function readyFinale(){if(!FIN)planFinale();if(!FIN.todo.length)return false;FIN.todo.shift()();return true}
/* where the light goes on the last page: over everyone's heads, then into the empty space */
function finLight(ts){const F_=FIN,a=light(T.globe,T.globe),t=ts-T.globe,j=T.jump-T.globe,z=finZoom(ts),at_=(x,y)=>[F_.X+x*F_.u*z,F_.Y+(y+0)*F_.u*z,Math.max(.36,F_.u*1.25)],P=[[0,...a],[1.35,...at_(-240,-400)],[2.1,...at_(-20,-500)],[2.75,...at_(200,-440)],[3.3,...at_(90,-400)],[j,...at_(0,-190)]];
 if(t<=0)return a;const n=P.length;if(t>=j)return P[n-1].slice(1);let i=0;while(t>P[i+1][0])i++;const p=P[i],q=P[i+1],o=P[i-1]||p,w=P[i+2]||q,h=q[0]-p[0],u=(t-p[0])/h,u2=u*u,u3=u2*u;
 return[1,2,3].map(k=>{const m0=(q[k]-o[k])/(q[0]-o[0])*h*(i?1:0),m1=(w[k]-p[k])/(w[0]-p[0])*h;return(2*u3-3*u2+1)*p[k]+(u3-2*u2+u)*m0+(3*u2-2*u3)*q[k]+(u3-u2)*m1})}
const finZoom=t=>1+(land?.12:.24)*mix(.2,1,io(seg(t,T.globe,T.globe+2.6)))*(1-io(seg(t,T.jump-.25,T.jump+1.1)));
function finale(t){if(!FIN)planFinale();while(FIN.todo.length)FIN.todo.shift()();const F_=FIN,{u,X,Y}=F_,e=t-T.globe,j=t-T.jump,z=finZoom(t),w=Math.floor(t*4)%2;c.save();
 c.save();c.translate(X,Y);c.scale(z,z);c.translate(-X,-Y);c.drawImage(F_.bg,0,0,W,H);c.translate(X,Y);c.scale(u,u);
 /* lanterns: a sky full of wishes, plus one for every tap */
 if(j>0){const top=(F_.high-Y)/u,n=land?20:15,show=y=>cl((y-top-30)/120)*cl((-150-y)/90);for(let i=0;i<n;i++){const span=-top-120,sp=(16+rnd(i+2)*16),start=rnd(i*5+1),q=((start*span+(CALM?0:j*sp))%span),x=((land?-.42:-.46)+(i+.5)/n*(land?.84:.92)+(rnd(i+8)-.5)*.05)*(land?900:Math.min(W/u,1000)),ord=(i*7)%n,y=-150-q,a=seg(j,.15+ord*.1,.9+ord*.1);fade(a*show(y),()=>put(F_.lan[i%5],x+sway(.6,i,16),y,.55+rnd(i+4)*.5,sway(.7,i,.07)))}
  for(const p of taps){const a=t-p.t,y=p.y-a*95;if(y>top-60)fade(seg(a,0,.25)*cl((y-top+20)/110),()=>put(F_.lan[p.k],p.x+sin(a*1.6+p.k)*18,y,1.05*mix(.4,1,out(seg(a,0,.5))),sin(a*1.3)*.08))}}
 const lift=(i,a)=>{if(CALM||j<0)return 0;const own=hops_[i]?t-hops_[i]:9,h=own<.6?sin(own/.6*Math.PI)*70:0;return Math.max(h,Math.abs(sin(j*5.2+a*.11))*mix(44,13,seg(j,1.8,5)))};
 const stand=(a,R,p,s,up,sy)=>{c.save();c.translate(0,RB);c.rotate(a*TAU/360);put(p,0,-R-up,s,0,sy);c.restore()};
 fade(io(seg(e,.75,1.9)),()=>{
 CROWD.forEach(([a,front,o],i)=>{if(!front)stand(a,RB+88,F_.kids[i][j>0?1:0][w],BACKS,lift(i,a))});
 CROWD.forEach(([a,front,o],i)=>{if(front)stand(a,RB-8,F_.kids[i][j>0?1:0][w],KIDS,lift(i,a))});
 if(j<0)fade(.72+.28*sway(4,0),()=>put(F_.ghost,0,8,KIDS))});
 if(j>=0){const k=CALM?1:1+Math.exp(-j*5)*sin(j*16)*.22;stand(0,RB-8,F_.you[w],KIDS*(2-k)*mix(.8,1,seg(j,0,.12)),lift(99,0),KIDS*k);burst(0,-180,j,330,'gold',22,0,TAU,3)}
 c.restore();
 /* a darker floor under the words and buttons */
 if(!land&&t>T.text)fade(seg(t,T.text,T.foot),()=>{const g=c.createLinearGradient(0,F_.low-26,0,F_.low+22);g.addColorStop(0,'oklch(.2 .06 266 / 0)');g.addColorStop(1,'oklch(.2 .06 266 / .96)');c.fillStyle=g;c.fillRect(0,F_.low-26,W,H)});
 c.restore()}
/* tap a friend and they jump; tap the sky and another lantern goes up */
cv.addEventListener('pointerdown',ev=>{if(!on||clock<T.text||!FIN||!FIN.bg)return;const{u,X,Y}=FIN,x=(ev.clientX-X)/u,y=(ev.clientY-Y)/u;let hit=-1;[...CROWD.map((k,i)=>[k[0],k[1]?RB-8:RB+88,i]),[0,RB-8,99]].forEach(([a,R,i])=>{const A=a*TAU/360,hx=sin(A)*(R+150),hy=RB-cos(A)*(R+150);if(Math.hypot(x-hx,y-hy)<(i===99?90:80))hit=i});
 if(hit>=0)hops_[hit]=clock;taps.push({t:clock,x:hit>=0?x:x,y:hit>=0?y-120:Math.min(y,-120),k:taps.length%5});if(taps.length>24)taps.shift();$('#hint').classList.add('done');snd.tap(taps.length)});
/* the Earth, turned so that home is near the top */
function ball(q){const lon=HOME[0]*TAU/360,lat=(HOME[1]-48)*TAU/360,cL=cos(lon),sL=sin(lon),cA=cos(lat),sA=sin(lat),pr=v=>{const x=v[0]*cL-v[2]*sL,z=v[0]*sL+v[2]*cL;return[x,v[1]*cA-z*sA,v[1]*sA+z*cA]},bp=new Path2D(oval(0,0,q));
 c.save();c.fillStyle=PAPER;c.fill(bp);c.clip(bp);c.fillStyle=pat('sea',-18);c.fillRect(-q,-q,q*2,q*2);
 for(const l of LV){let any=0;c.beginPath();l.forEach((v,i)=>{let[x,y,z]=pr(v);if(z<0){const k=1/(Math.hypot(x,y)||1);x*=k;y*=k}else any=1;i?c.lineTo(x*q,-y*q):c.moveTo(x*q,-y*q)});if(any){c.closePath();c.fillStyle=PAPER;c.fill();c.fillStyle=pat('green',58);c.fill();c.strokeStyle=pat('pencil',20);c.lineWidth=3;c.lineJoin='round';c.stroke()}}
 for(const d of DOTS){const[x,y,z]=pr(d.v);if(z<.05)continue;const s=7+d.r*8;c.fillStyle=pat(d.r<.45?'yellow':d.r<.7?'coral':'pink',30);c.fillRect(x*q,-y*q,s,s)}c.restore();ink(shaky(oval(0,0,q)),4)}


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
 ev(T.send,()=>snd.noise(.6,900,3000,.05,'bandpass',.15));
 for(let k=0;k<5;k++)ev(when('taipei',1.7+k*.24),()=>snd.pop());
 for(const x of[0,.45])ev(when('bangkok',.5+x),()=>snd.note(x?740:622,.05,.18,'triangle'));
 for(const[x,f]of[[1.75,98],[2.25,87]])ev(when('mumbai',x),()=>snd.clip('horn')||snd.note(f,.2,1.1,'sawtooth'));
 for(let i=0;i<3;i++)ev(when('dubai',1.75+i*.3),()=>snd.pop());
 ev(when('london',-.3),()=>snd.clip('rain')||snd.noise(4,2600,2600,.03,'highpass',.6));
 for(const x of[-.3,1.5])ev(when('rio',x),()=>snd.clip('waves')||snd.noise(2,300,1100,.08,'lowpass',.8));
 ev(when('newyork',1.9),()=>{snd.clip('cheer')||snd.noise(2,900,1300,.06,'bandpass',.3);snd.pop()});ev(when('newyork',2.3),()=>snd.pop());
 ev(when('la',0),()=>snd.clip('crickets',.5));for(let i=0;i<3;i++)for(let j=0;j<3;j++)ev(when('la',.2+i*1+j*.07),()=>{if(!buf.crickets)snd.note(2250,.01,.09)});
 ev(T.knock+.05,()=>snd.clip('knock')||snd.noise(.09,700,180,.5));ev(T.knock+.45,()=>buf.knock||snd.noise(.09,700,180,.5));
 ev(T.jump,()=>{snd.clip('cheer')||snd.noise(2.2,900,1500,.06,'bandpass',.2);snd.pop()});
 EV.sort((a,b)=>a[0]-b[0])}


/* ---------- run ---------- */
let again=false,cardOpen=false,last=0,ei=0,capKey='',frozen=q.has('t')?+q.get('t'):null;
/* ---------- the song: our own warm, slightly wistful tune, timed to the story ----------
   Swap in another recording by changing SONG_FILE. tools/song-maker.js made this one. */
const SONG_FILE='sounds/song.m4a?v=7';
let song=null,songSrc=null,songAt=0;
const songReady=fetch(SONG_FILE).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,44100).decodeAudioData(b,y,n))).catch(()=>null).then(b=>song=b);
function stopSong(){if(songSrc){try{songSrc.stop()}catch(e){}songSrc=null}}
function startSong(){stopSong();songReady.then(()=>{if(!ac||!song||!on||frozen!==null)return;const go=()=>{if(songSrc||!on)return;const s=ac.createBufferSource();s.buffer=song;s.connect(master);const off=clock;if(off<song.duration)s.start(0,off);songSrc=s;songAt=ac.currentTime-off};ac.state==='running'?go():ac.resume().then(go)})}

/* the front page plays the same song softly. Most phones only allow sound after the first tap, so it tries at once, then again on the first tap anywhere */
let hum=null;
function humOn(){if(on||hum||muted||!ac||ac.state!=='running'||frozen!==null)return;const h=hum={};songReady.then(()=>{if(hum!==h||!song)return;const s=ac.createBufferSource(),g=ac.createGain(),n=ac.currentTime;s.buffer=song;s.loop=true;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.7,n+1.2);s.connect(g).connect(master);s.start();h.s=s;h.g=g});sayMute()}
function humOff(){const h=hum;hum=null;if(!h||!h.s)return;const n=ac.currentTime;h.g.gain.cancelScheduledValues(n);h.g.gain.setTargetAtTime(0,n,.12);h.s.stop(n+.7)}
const heard=()=>!muted&&!!ac&&ac.state==='running';
function sayMute(){const y=heard();mute.textContent=y?'Sound on':'Sound off';mute.setAttribute('aria-pressed',!y)}
function wake(){if(!ac)snd.init();if(!ac)return;ac.resume().then(()=>{sayMute();humOn()}).catch(()=>{})}
function firstTap(e){const x=e.target;if(on||heard())return;if(x.closest&&x.closest('#mute,.open')||e.type==='keydown'&&e.key==='Enter')return;wake()}

const cap=$('#cap'),end=$('#end'),foot=$('#foot'),gate=$('#gate'),mute=$('#mute');
const nm=$('#nm'),pl=$('#pl'),title=()=>{const n=nm.value.trim();$('#gate span').textContent=FROM?(n?`${n}, ${FROM} sent you`:`${FROM} sent you`):n?`${n}, it came all this way`:'It came all this way';const b=$('#gate b');b.dataset.t=b.textContent=FROM?'a little light':'for you';b.classList.toggle('long',!!FROM)};
const city0=ask_('city');nm.value=NAME;pl.value={la:'Los Angeles',newyork:'New York',nyc:'New York'}[city0.toLowerCase()]||city0;
/* someone sent this. If it was made for one friend there is nothing to fill in; a link for lots of friends asks each one's name */
if(FROM){if(NAME)$('#gate .ask').hidden=true;$('.love').textContent=`love, ${FROM}`}else $('.love').hidden=true;
addEventListener('hashchange',()=>location.reload());
nm.oninput=title;title();who(nm.value,pl.value);
for(const[,n]of PLACES)for(const x of n){const o=document.createElement('option');o.value=x;$('#places').append(o)}
function ui(t){const k=on?caption(t):null,id=k?k[2]:'';if(k&&id!==capKey){cap.children[0].dataset.t=cap.children[0].textContent=k[2];cap.children[1].textContent=k[3];cap.classList.toggle('big',!!k[4])}capKey=id;document.body.classList.toggle('night',t<T.taipei[0]-GO*.7||t>when('la',1.25));
 cap.style.opacity=k?Math.min(io(seg(t,k[0],k[0]+.6)),1-io(seg(t,k[1]-.45,k[1]))):0;
 end.classList.toggle('on',on&&t>=T.text);foot.classList.toggle('on',on&&t>=T.foot)}
let idle=0,clock=0,slow=16;
/* which stickers are needed soon: this place, then the next one. Old ones are thrown away */
function readyNext(t){let i=0;while(i<N_-1&&t>=T[K_[i+1]][0])i++;const done=loc(K_[i],t-T[K_[i]][0])>PLACE[K_[i]].key+1.9;peel(e=>{const j=K_.indexOf(e.k);return (j<i&&t<T.globe)||j===i&&done&&!e.col&&!PLACE[e.k].lit});if(t>=T.globe){peel(e=>e.k!=='home'&&e.k!=='start');if(t>T.foot+2)prepare(0,true)||prepare(1,true);return}if(prepare(i,!done)||i<N_-1&&prepare(i+1,true))return;if(i>N_-4)readyFinale()}
/* the next frame is booked first, so one bad moment can never stop the film. Some apps open the page before it has a size: wait for it */
function loop(n){requestAnimationFrame(loop);if(!W){size();last=n;if(!W)return}if(typeof cardOpen!=='undefined'&&cardOpen&&(frozen!==null||clock>T.foot)){last=n;if(frozen===null&&songSrc)clock=ac.currentTime-songAt;return}const dt=Math.min(.1,(n-last)/1000||0);last=n;
 if(!on){idle+=dt;const did=draw(idle-ROUND*300);if(!did)warm.length?mixCrayons(2):readyNext(.95)}
 else{if(frozen===null){clock+=dt;if(songSrc&&ac.state==='running'){const d=ac.currentTime-songAt-clock;clock+=Math.abs(d)>.2?d:d*.12}}const t=frozen??clock;while(frozen===null&&ei<EV.length&&EV[ei][0]<=t){if(t-EV[ei][0]<.3)EV[ei][1]();ei++}/* a phone that still can't keep up gets fewer pictures a second */slow+=(dt*1000-slow)*.03;if(slow>45&&FPS>8&&t>3){FPS=FPS>10?10:8;slow=30}if(!draw(t)&&inTrip(t)<0)warm.length?mixCrayons(1):readyNext(t)}}
function play(){again=on;on=true;FIN=null;hops_=[];$('#hint').classList.remove('done');jobs=[];clock=T0=0;lastF=-1;ei=0;taps=[];capKey='';if(!again){LEFT=homeAt(idle-ROUND*300);for(const e of[gate,$('#share')]){e.classList.add('bye');setTimeout(()=>e.hidden=true,700)}}humOff();if(!ac)snd.init();ac&&ac.resume().then(sayMute);startSong()}
gate.onsubmit=e=>{e.preventDefault();document.activeElement?.blur();who(nm.value,pl.value);play()};$('#again').onclick=play;
mute.onclick=()=>{muted=heard();if(!muted)wake();if(ac)master.gain.setTargetAtTime(muted?0:.8,ac.currentTime,.03);sayMute()};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
addEventListener('resize',size);size();if(N)crayonWords();
window.__story={T,get at(){return[clock,songSrc?ac.currentTime-songAt:null,ac&&ac.state]},get song(){return song},get heavy(){return[slow,FPS,STICK.size]},sheet(ts,w,cols){mixCrayons(999);frozen=ts[0];on=true;gate.hidden=true;cap.hidden=end.hidden=foot.hidden=true;let o=$('#sheet');if(!o){o=document.createElement('canvas');o.id='sheet';document.body.append(o)}const h=w*H/W,R=Math.ceil(ts.length/cols);o.width=w*cols*2;o.height=h*R*2;o.style.cssText=`position:fixed;left:0;top:0;z-index:9;width:${w*cols}px;height:${h*R}px`;const x=o.getContext('2d');ts.forEach((v,i)=>{draw(v,1);x.drawImage(cv,(i%cols)*w*2,Math.floor(i/cols)*h*2,w*2-4,h*2-4)})},seek(t){who(nm.value,pl.value);frozen=t;on=true;gate.hidden=$('#share').hidden=true;clock=t;draw(t,1)}};
if(frozen!==null){document.body.classList.add('still');window.__story.seek(frozen)}
document.body.classList.toggle('night',!on||document.body.classList.contains('night'));
if(frozen===null&&!q.has('share')){for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,firstTap,{passive:true});snd.init();if(ac){ac.onstatechange=()=>{sayMute();humOn()};wake()}}
requestAnimationFrame(loop);
