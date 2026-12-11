const $=s=>document.querySelector(s);
const CONTACT='contact@davidzhornski.fr';
let salle=0, current=null, list=[], soundOn=false, touring=false;

/* ---------- Son : obturateur argentique synthétisé ---------- */
let AC=null;
function audio(){ if(!AC){ try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){} } if(AC&&AC.state==='suspended')AC.resume(); return AC; }
function noiseBurst(t,dur,freq,q,vol){
  const a=AC, len=Math.ceil(a.sampleRate*dur), b=a.createBuffer(1,len,a.sampleRate), d=b.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
  const s=a.createBufferSource(); s.buffer=b;
  const f=a.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q;
  const g=a.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
function thump(t,vol){
  const o=AC.createOscillator(), g=AC.createGain(); o.type='sine';
  o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(55,t+.06);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.08);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t+.1);
}
function relay(){
  if(!soundOn||!AC||AC.state!=='running')return; const t=AC.currentTime+.005;
  noiseBurst(t,.008,2600,2,.10); thump(t,.05);
}
function slosh(dur){ // bac de révélateur : eau qui ondule, clapotis, bulles
  if(!soundOn||!audio())return; const a=AC, t0=a.currentTime+.05, sr=a.sampleRate, n=Math.ceil(sr*dur), P=1.7;
  const out=a.createGain(); out.gain.setValueAtTime(0,t0); out.gain.linearRampToValueAtTime(.9,t0+2.4);
  out.gain.setValueAtTime(.9,t0+dur-3.2); out.gain.linearRampToValueAtTime(0,t0+dur); out.connect(a.destination);
  const bb=a.createBuffer(1,n,sr), bd=bb.getChannelData(0); let l=0;
  for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02; bd[i]=l*3.5;}
  const N=128, fc=new Float32Array(N), ga=new Float32Array(N), gh=new Float32Array(N);
  for(let k=0;k<N;k++){const tt=k/(N-1)*dur, ph=Math.sin(2*Math.PI*tt/P+.4*Math.sin(tt*.7));
    fc[k]=420+300*ph+60*Math.random(); ga[k]=(.55+.45*ph)*.5; gh[k]=Math.pow(Math.max(0,ph),3)*.05;}
  const s1=a.createBufferSource(); s1.buffer=bb; const bp=a.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=1.1;
  bp.frequency.setValueCurveAtTime(fc,t0,dur); const g1=a.createGain(); g1.gain.setValueCurveAtTime(ga,t0,dur);
  s1.connect(bp).connect(g1).connect(out); s1.start(t0);
  const wb=a.createBuffer(1,n,sr), wd=wb.getChannelData(0); for(let i=0;i<n;i++) wd[i]=Math.random()*2-1;
  const s2=a.createBufferSource(); s2.buffer=wb; const hp=a.createBiquadFilter(); hp.type='bandpass'; hp.frequency.value=2400; hp.Q.value=.6;
  const g2=a.createGain(); g2.gain.setValueCurveAtTime(gh,t0,dur); s2.connect(hp).connect(g2).connect(out); s2.start(t0);
  const bub=tt=>{const o=a.createOscillator(),g=a.createGain(),f0=320+Math.random()*900,d=.018+Math.random()*.05,v=.012+Math.random()*.03;
    o.type='sine'; o.frequency.setValueAtTime(f0,tt); o.frequency.exponentialRampToValueAtTime(f0*(1.7+Math.random()),tt+d);
    g.gain.setValueAtTime(0,tt); g.gain.linearRampToValueAtTime(v,tt+.003); g.gain.exponentialRampToValueAtTime(.0004,tt+d);
    o.connect(g).connect(out); o.start(tt); o.stop(tt+d+.02);};
  for(let c=P*.25;c<dur;c+=P){const m=4+Math.floor(Math.random()*6); for(let j=0;j<m;j++) bub(t0+Math.max(0,c+(Math.random()-.3)*.35));}
  for(let j=0;j<dur*1.5;j++) bub(t0+Math.random()*dur);
}
function advance(){ // armement du levier
  if(!soundOn||!audio())return; const t=AC.currentTime+.01;
  for(let i=0;i<7;i++) noiseBurst(t+i*.032,.012,3400-i*120,2.2,.16);
  noiseBurst(t+.25,.03,1800,1,.2); thump(t+.25,.1);
}
function shutter(){
  if(!soundOn||!audio())return; const t=AC.currentTime+.01;
  noiseBurst(t,.022,4200,1.2,.55);  thump(t,.18);            // miroir qui se lève
  noiseBurst(t+.012,.05,1400,.8,.22);
  noiseBurst(t+.115,.03,3000,1.4,.45); thump(t+.115,.22);    // rideau qui se referme
  noiseBurst(t+.13,.07,900,.7,.18);
}

/* ---------- Diaphragme ---------- */
const cv=$('#iris'), cx=cv.getContext('2d');
function sizeIris(){cv.width=Math.round(innerWidth*devicePixelRatio);cv.height=Math.round(innerHeight*devicePixelRatio);cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';}
sizeIris();
function drawIris(k){ // k=0 fermé, 1 ouvert — vrai diaphragme à lames métalliques, du centre de l'écran
  const W=cv.width,H=cv.height,D=devicePixelRatio||1,R=Math.hypot(W,H)/2*1.06,n=9,x0=W/2,y0=H/2;
  cx.clearRect(0,0,W,H); if(k>=1)return;
  const r=Math.max(R*k,2*D), rot=.35+(1-k)*1.15, Lb=R*.95, Wd=R*3, G=R*.4;
  const pts=[]; for(let i=0;i<n;i++){const a=rot+i*2*Math.PI/n; pts.push([x0+r*Math.cos(a),y0+r*Math.sin(a)]);}
  const bl=pts.map((P,i)=>{const Q=pts[(i+1)%n],dx=Q[0]-P[0],dy=Q[1]-P[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
    let mx=uy,my=-ux; if(mx*(P[0]-x0)+my*(P[1]-y0)<0){mx=-mx;my=-my;} return {P,Q,ux,uy,mx,my};});
  function blade(b,back){
    const {P,Q,ux,uy,mx,my}=b, A=[P[0]-ux*Lb,P[1]-uy*Lb], B=back?P:Q;
    cx.save();
    cx.beginPath(); cx.moveTo(A[0],A[1]); cx.lineTo(B[0],B[1]); cx.lineTo(B[0]+mx*Wd,B[1]+my*Wd); cx.lineTo(A[0]+mx*Wd,A[1]+my*Wd); cx.closePath();
    const g=cx.createLinearGradient(P[0],P[1],P[0]+mx*G,P[1]+my*G);
    g.addColorStop(0,'#46433e'); g.addColorStop(.012,'#232220'); g.addColorStop(.07,'#121110'); g.addColorStop(.38,'#080808'); g.addColorStop(1,'#000');
    cx.shadowColor='rgba(0,0,0,.75)'; cx.shadowBlur=16*D; cx.shadowOffsetX=2*D; cx.shadowOffsetY=3*D;
    cx.fillStyle=g; cx.fill();
    cx.shadowColor='transparent'; cx.shadowBlur=0; cx.shadowOffsetX=0; cx.shadowOffsetY=0;
    cx.clip();
    cx.lineWidth=D; cx.strokeStyle='rgba(255,250,240,.028)';           // brossage du métal
    for(const f of [.03,.07,.12,.19,.28,.4,.55]){cx.beginPath(); cx.moveTo(A[0]+mx*G*f,A[1]+my*G*f); cx.lineTo(B[0]+mx*G*f,B[1]+my*G*f); cx.stroke();}
    cx.strokeStyle='rgba(0,0,0,.55)'; cx.lineWidth=2.4*D;             // ombre portée de l'arête
    cx.beginPath(); cx.moveTo(A[0]+mx*3*D,A[1]+my*3*D); cx.lineTo(B[0]+mx*3*D,B[1]+my*3*D); cx.stroke();
    cx.strokeStyle='rgba(205,198,186,.5)'; cx.lineWidth=1.4*D;       // arête vive
    cx.beginPath(); cx.moveTo(A[0],A[1]); cx.lineTo(B[0],B[1]); cx.stroke();
    cx.restore();
  }
  bl.forEach(b=>blade(b,false));
  blade(bl[0],true); // fermeture du cycle : la lame 0 recouvre la lame n-1
  // reflet de la bague, au bord de l'ouverture
  cx.save(); cx.beginPath(); pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])); cx.closePath();
  cx.strokeStyle='rgba(255,246,228,.08)'; cx.lineWidth=D; cx.stroke(); cx.restore();
}
function anim(from,to,ms){return new Promise(res=>{const t0=performance.now();
  (function f(t){let p=Math.min(1,(t-t0)/ms); p=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2; drawIris(from+(to-from)*p); p<1?requestAnimationFrame(f):res();})(t0);});}
async function go(fromId,toId,onShow){
  drawIris(0);
  $('#'+fromId).classList.remove('on'); $('#'+toId).classList.add('on'); onShow&&onShow();
  await new Promise(r=>setTimeout(r,250));
  await anim(0,1,1800);
}

/* ---------- Page 1 ---------- */
function develop(el,delay){setTimeout(()=>el.classList.add('go'),delay);}
function intro(){
  document.querySelectorAll('#p1 .dev').forEach(e=>e.classList.remove('go'));
  const sl=$('#safe'); sl.classList.remove('go'); void sl.offsetWidth; setTimeout(()=>sl.classList.add('go'),300);
  develop($('#t1'),800); develop($('#t2'),1700); develop($('#enter'),2600);
}
intro();
/* ---------- Page 2 : texte écrit lettre à lettre ---------- */
const typeEls=[...document.querySelectorAll('#p2 article p, #p2 .sign')];
typeEls.forEach(el=>{const t=el.textContent; el.textContent=''; for(const c of t){const sp=document.createElement('span'); sp.className='ch'; sp.textContent=c; el.appendChild(sp);}});
let typeGen=0;
function typeAll(){
  const g=++typeGen, spans=[]; $('#visit').classList.remove('go');
  typeEls.forEach((el,k)=>el.querySelectorAll('.ch').forEach(sp=>{sp.classList.remove('on'); spans.push([sp,k]);}));
  let i=0, lastK=0;
  (function next(){
    if(g!==typeGen)return; if(i>=spans.length)return;
    const [sp,k]=spans[i++]; let pause=0;
    if(k!==lastK){ pause=650; lastK=k; if(k===1) develop($('#visit'),0); }
    setTimeout(()=>{ if(g!==typeGen)return; sp.classList.add('on'); const c=sp.textContent;
      let w=10+Math.random()*16; if(c===',')w+=160; else if('.:;'.includes(c))w+=320; else if(c===' ')w+=8;
      setTimeout(next,w); },pause);
  })();
}
function finishType(){ typeGen++; document.querySelectorAll('#p2 .ch').forEach(sp=>sp.classList.add('on')); develop($('#visit'),0); }
$('#p2 .txt').addEventListener('click',finishType);
function showP2(){
  document.querySelectorAll('#p2 .ch').forEach(sp=>sp.classList.remove('on'));
  setTimeout(typeAll,900); setTimeout(()=>slosh(9),500);
}
$('#enter').onclick=()=>{audio(); go('p1','p2',showP2);};
$('#visit').onclick=()=>go('p2','p3',()=>buildRoom(0));

/* ---------- Salle d'exposition 3D ---------- */
const stage=$('#stage'), room=$('#room');
/* ---------- Portes : chambranle, vantail à panneaux, clenche ---------- */
function latch(){ if(!soundOn||!audio())return; const t=AC.currentTime+.02; noiseBurst(t,.018,2600,3,.07); noiseBurst(t+.2,.03,1300,2,.06); }
function makeDoor(prev,n){
  const d=document.createElement('button'); d.className='door';
  const lab=prev?(n>0?'Salle '+n:'Entrée'):(n<SALLES.length-1?'Salle '+(n+2):'Sortie');
  d.innerHTML='<span class="dl">'+lab+'</span><span class="chb"></span><span class="gap"></span><span class="leaf"><span class="pan"></span><span class="pan"></span><span class="hdl"><span class="ros"></span><span class="lev"></span></span></span>';
  d.setAttribute('aria-label',lab);
  d.onclick=()=>viaDoor(prev);
  return d;
}
/* ---------- Parquet : lames longitudinales, joints décalés (texture générée une fois) ---------- */
(function parquet(){
  const N=30, PW=48, H=2048, cv=document.createElement('canvas'); cv.width=N*PW; cv.height=H; const g=cv.getContext('2d');
  const R=(a,b)=>a+Math.random()*(b-a);
  for(let k=0;k<N;k++){ let y=-R(0,900);
    while(y<H){ const L=R(560,1100), x=k*PW, l=R(17,23), hue=R(22,28);
      g.fillStyle=`hsl(${hue},${R(26,34)}%,${l*.55}%)`; g.fillRect(x,y,PW,L);
      for(let j=0;j<16;j++){ const x0=x+R(2,PW-2), a=R(.05,.14), amp=R(.5,3), fr=R(.004,.012), ph=R(0,6);
        g.strokeStyle=`rgba(${Math.random()<.5?'0,0,0':'120,90,60'},${a})`; g.lineWidth=R(.6,1.8); g.beginPath();
        for(let yy=0;yy<=L;yy+=16){ const xx=x0+Math.sin(yy*fr+ph)*amp; yy?g.lineTo(xx,y+yy):g.moveTo(xx,y); } g.stroke(); }
      if(Math.random()<.12){ const kx=x+R(12,PW-12), ky=y+R(60,L-60); g.fillStyle='rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(kx,ky,R(2,4),R(5,9),0,0,7); g.fill(); }
      g.fillStyle='rgba(0,0,0,.85)'; g.fillRect(x,y,PW,2); y+=L; }
    g.fillStyle='rgba(0,0,0,.9)'; g.fillRect(k*PW,0,2,H); g.fillStyle='rgba(255,220,180,.025)'; g.fillRect(k*PW+2,0,1,H); }
  room.style.setProperty('--parquet',`url(${cv.toDataURL('image/jpeg',.82)})`);
})();
function buildRoom(n){
  salle=n; hardClose(); room.innerHTML='';
  const S=SALLES[n]; list=[...S.gauche,...S.fond,...S.droite];
  room.insertAdjacentHTML('beforeend','<div class="ceil"></div><div class="floor"></div>');
  [['l',S.gauche],['b',S.fond],['r',S.droite]].forEach(([c,arr])=>{
    const w=document.createElement('div'); w.className='wall '+c; w.innerHTML='<div class="rail"></div>';
    arr.forEach(o=>{
      const sp=document.createElement('div'); sp.className='spot'; sp.style.setProperty('--r',(o.r*.86+.14).toFixed(3));
      sp.innerHTML=`<div class="cone"></div><div class="lamp"></div><button class="frame" aria-label="${o.titre}"><div class="mat"><img src="img/th/${o.slug}.webp" alt="${o.titre}"></div></button><div class="halo"></div><div class="cartel"><b>${o.titre}</b>${o.dim}</div>`;
      const i=list.indexOf(o), fr=sp.querySelector('.frame');
      fr.addEventListener('mouseenter',()=>sp.classList.add('hot'));
      fr.addEventListener('mouseleave',()=>sp.classList.remove('hot'));
      fr.addEventListener('click',()=>{touring=false; audio(); sp.classList.remove('hot'); show(i);});
      o._el=sp; w.appendChild(sp);
    });
    if(c!=='b') w.appendChild(makeDoor(c==='l',n));
    room.appendChild(w);
  });
  $('#nextRoom').textContent = n<SALLES.length-1 ? 'Suivant' : 'Sortie';
  // reflet sur le parquet ciré : copie inversée de chaque mur, sous le plan du sol
  room.querySelectorAll('.wall').forEach(w=>{
    const m=w.cloneNode(true); m.className='mirror'; m.querySelectorAll('.door,.cartel,.rail,.lamp,.cone,.halo').forEach(e=>e.remove());
    m.querySelectorAll('button').forEach(b=>{b.tabIndex=-1;b.removeAttribute('aria-label');}); m.setAttribute('aria-hidden','true');
    const src=w.querySelectorAll('.spot'), dst=m.querySelectorAll('.spot');
    src.forEach((sp,i)=>new MutationObserver(()=>{dst[i].className=sp.className;}).observe(sp,{attributes:true,attributeFilter:['class']}));
    w.appendChild(m);
  });
  layout();
  // allumage des spots un à un
  list.forEach(o=>o._el.style.setProperty('--fd',(-Math.random()*9).toFixed(2)+'s'));
  list.forEach((o,i)=>setTimeout(()=>{o._el.classList.add('lit'); relay(); if(Math.random()<.35){setTimeout(()=>o._el.classList.remove('lit'),130);setTimeout(()=>{o._el.classList.add('lit');relay();},300);}},1800+i*700));
  list.forEach(o=>{const im=new Image(); im.src='img/hd/'+o.slug+'.webp';});
}
function layout(){
  const W=innerWidth,H=innerHeight, flat=W/H<1.05||W<700;
  stage.classList.toggle('flat',flat);
  const walls=room.querySelectorAll('.wall');
  if(flat){ const fh=Math.min(W*.62,H*.5); walls.forEach(w=>{w.style.setProperty('--fh',fh+'px');w.style.setProperty('--top','0px');w.querySelectorAll('.spot').forEach(s=>s.style.setProperty('--fw',fh*parseFloat(s.style.getPropertyValue('--r'))+'px'));}); return; }
  const B=W*.96, D=W*.72, P=W*.62, Hr=H*1.04, y0=-H*.02, X=W/2-B/2;
  room.style.transformOrigin=`50% ${H*.46}px ${-D/2}px`;
  stage.style.perspective=P+'px'; stage.style.perspectiveOrigin=`50% ${H*.46}px`;
  const fh=Hr*.31, top=Hr*.32;
  const set=(el,css)=>Object.assign(el.style,css);
  const [l,b,r]=walls, ceil=room.querySelector('.ceil'), floor=room.querySelector('.floor');
  set(b,{left:X+'px',top:y0+'px',width:B+'px',height:Hr+'px',transform:`translateZ(${-D}px)`});
  set(l,{left:X+'px',top:y0+'px',width:D+'px',height:Hr+'px',transformOrigin:'0 50%',transform:'rotateY(90deg)'});
  set(r,{left:(X+B-D)+'px',top:y0+'px',width:D+'px',height:Hr+'px',transformOrigin:'100% 50%',transform:'rotateY(-90deg)'});
  set(floor,{left:X+'px',top:(y0+Hr)+'px',width:B+'px',height:D+'px',transformOrigin:'50% 0',transform:'rotateX(-90deg)'});
  set(ceil,{left:X+'px',top:(y0-D)+'px',width:B+'px',height:D+'px',transformOrigin:'50% 100%',transform:'rotateX(90deg)'});
  ceil.style.setProperty('--tile',(B/10)+'px');
  walls.forEach(w=>{w.style.setProperty('--fh',fh+'px');w.style.setProperty('--top',top+'px');w.style.setProperty('--front',(D*.2)+'px');
    w.querySelectorAll('.spot').forEach(s=>s.style.setProperty('--fw',fh*parseFloat(s.style.getPropertyValue('--r'))+'px'));});
}
let mx=0,my=0,cxp=0,cyp=0; const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5; my=e.clientY/innerHeight-.5;});
(function par(){ if($('#p3').classList.contains('on')&&!stage.classList.contains('flat')&&!RM){
  cxp+=(mx-cxp)*.05; cyp+=(my-cyp)*.05; room.style.transform=`rotateY(${(-cxp*5).toFixed(3)}deg) rotateX(${(cyp*2.4).toFixed(3)}deg)`; }
  requestAnimationFrame(par); })();
addEventListener('resize',()=>{sizeIris(); if($('#p3').classList.contains('on'))layout();});

/* ---------- Visionneuse : le tableau se décroche et vient à nous ---------- */
const V=$('#viewer'), vimg=$('#vimg'), vpic=$('#vpic');
let busy=false, autoT=null;
const EASE='cubic-bezier(.45,0,.2,1)', WALL_F='blur(3px) brightness(.5) grayscale(.4)';
function angOf(o){ if(stage.classList.contains('flat'))return 0; const c=o._el.parentElement.classList; return c.contains('l')?28:c.contains('r')?-28:0; }
function flyer(o,r){ const f=document.createElement('div'); f.className='flyer'; f.innerHTML=`<div class="mat"><img src="img/hd/${o.slug}.webp" alt=""></div>`;
  Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'}); document.body.appendChild(f); return f; }
function tf(src,base,ang,lift){ return `translate(${src.left-base.left}px,${src.top-base.top-(lift||0)}px) scale(${src.width/base.width},${src.height/base.height}) perspective(900px) rotateY(${ang}deg)`; }
function fill(o){ vimg.classList.remove('rake'); $('#vti').textContent=o.titre; $('#vinfo').innerHTML=[o.support.replace(/ (\S+)$/,'\u00a0$1'),o.dim.replace(/ /g,'\u00a0'),'Œuvre unique'].join('<br>'); }
async function flyIn(i){
  current=(i+list.length)%list.length; const o=list[current];
  fill(o); V.classList.add('nopic','nocap'); vimg.classList.remove('ok'); vimg.src='img/hd/'+o.slug+'.webp'; vimg.alt=o.titre;
  try{await vimg.decode();}catch(e){}
  if(!V.classList.contains('on')){V.classList.add('on'); V.setAttribute('aria-hidden','false');}
  const from=o._el.querySelector('.frame').getBoundingClientRect(), to=vpic.getBoundingClientRect(), ang=angOf(o);
  o._el.classList.add('away','sel'); relay();
  const f=flyer(o,to), im=f.querySelector('img');
  im.animate([{filter:WALL_F},{filter:WALL_F,offset:.25},{filter:'invert(1) blur(4px)'}],{duration:1250,easing:EASE,fill:'forwards'});
  await f.animate([{transform:tf(from,to,ang,0)},{transform:tf(from,to,ang*.8,from.height*.08),offset:.2},{transform:'none'}],{duration:1250,easing:EASE,fill:'forwards'}).finished;
  V.classList.remove('nopic'); f.remove(); requestAnimationFrame(()=>vimg.classList.add('ok')); shutter();
  setTimeout(()=>V.classList.remove('nocap'),350);
}
async function flyOut(){
  if(current==null)return; const o=list[current];
  const from=vpic.getBoundingClientRect(), to=o._el.querySelector('.frame').getBoundingClientRect(), ang=angOf(o);
  lens.classList.remove('on'); V.classList.add('nocap'); const f=flyer(o,from), im=f.querySelector('img'); V.classList.add('nopic');
  im.animate([{filter:'none'},{filter:WALL_F}],{duration:1050,easing:EASE,fill:'forwards'});
  await f.animate([{transform:'none'},{transform:tf(to,from,ang*.8,to.height*.08),offset:.8},{transform:tf(to,from,ang,0)}],{duration:1050,easing:EASE,fill:'forwards'}).finished;
  o._el.classList.remove('away','sel'); f.remove(); relay();
}
function clearAuto(){ clearTimeout(autoT); autoT=null; V.classList.remove('tour'); }
function arm(){ clearAuto(); if(!touring)return; void $('#vbar').offsetWidth; V.classList.add('tour');
  autoT=setTimeout(()=>{ current+1>=list.length ? closeViewer() : show(current+1); },5000); }
async function show(i){
  if(busy)return; busy=true; clearAuto();
  if(V.classList.contains('on')&&current!=null){ const out=flyOut(); await new Promise(r=>setTimeout(r,450)); await Promise.all([out,flyIn(i)]); }
  else await flyIn(i);
  busy=false; arm();
}
async function closeViewer(){
  if(busy||!V.classList.contains('on'))return; busy=true; touring=false; clearAuto();
  await flyOut(); V.classList.remove('on'); V.setAttribute('aria-hidden','true'); current=null; busy=false;
  setTimeout(()=>{ if(!V.classList.contains('on')) V.classList.remove('nopic','nocap'); },950);
}
function hardClose(){ touring=false; clearAuto(); lens.classList.remove('on'); V.classList.remove('on','nopic','nocap'); V.setAttribute('aria-hidden','true');
  document.querySelectorAll('.flyer').forEach(f=>f.remove()); list.forEach(x=>x._el&&x._el.classList.remove('away','sel')); current=null; busy=false; }
$('#vclose').onclick=closeViewer;
$('#vprev').onclick=()=>{touring=false; show(current-1);};
$('#vnext').onclick=()=>{touring=false; show(current+1);};
V.addEventListener('click',e=>{if(e.target===V)closeViewer();});
addEventListener('keydown',e=>{
  if($('#ask').classList.contains('on')){if(e.key==='Escape')closeAsk();return;}
  if(!V.classList.contains('on'))return;
  if(e.key==='Escape')closeViewer(); if(e.key==='ArrowRight'){touring=false; show(current+1);} if(e.key==='ArrowLeft'){touring=false; show(current-1);}
});

/* ---------- Visite : départ sur la première œuvre, 5 s chacune ---------- */
$('#tour').onclick=()=>{ audio(); touring=true; show(0); };

function goRoom(prev){
  hardClose(); moving=false;
  if(prev){
    if(salle>0){ drawIris(0); buildRoom(salle-1); setTimeout(()=>anim(0,1,1800),250); }
    else go('p3','p2',()=>{ typeGen++; document.querySelectorAll('#p2 .ch').forEach(sp=>sp.classList.add('on')); develop($('#visit'),0); });
  } else {
    advance(); setTimeout(()=>steps(5),450);
    if(salle<SALLES.length-1){ drawIris(0); buildRoom(salle+1); setTimeout(()=>anim(0,1,1800),250); }
    else go('p3','p4',endCard);
  }
}
/* Suivant / Précédent / clic sur une porte : la clenche bascule, la porte s'entrouvre, puis on passe */
let moving=false;
function viaDoor(prev){
  if(moving)return; hardClose();
  const d=room.querySelector(prev?'.wall.l .door':'.wall.r .door');
  if(!d||stage.classList.contains('flat')||RM){ goRoom(prev); return; }
  moving=true; audio(); latch(); d.classList.add('press');
  setTimeout(()=>d.classList.add('open'),300); setTimeout(()=>goRoom(prev),1650);
}
$('#nextRoom').onclick=()=>viaDoor(false);
$('#prev').onclick=()=>viaDoor(true);
$('#prevEnd').onclick=()=>go('p4','p3',()=>buildRoom(SALLES.length-1));

/* ---------- Demande de prix ---------- */
$('#bprice').onclick=()=>{
  clearAuto(); paused=false; const o=list[current];
  const desc=o.support+' - '+o.dim+' - Œuvre unique';
  $('#fwork').textContent=o.titre+'\n'+desc;
  $('#fm').value='Bonjour, je souhaiterais connaître le prix et obtenir des informations sur l’œuvre « '+o.titre+' » ('+desc+').';
  $('#fmsg').textContent=''; $('#ask').classList.add('on'); $('#ask').setAttribute('aria-hidden','false'); setTimeout(()=>$('#fn').focus(),300);
};
function closeAsk(){$('#ask').classList.remove('on');$('#ask').setAttribute('aria-hidden','true');}
$('#fcancel').onclick=closeAsk;
$('#fask').onsubmit=async e=>{
  e.preventDefault(); const f=e.target, m=$('#fmsg');
  if(!f.nom.value.trim()||!/^\S+@\S+\.\S+$/.test(f.email.value)){m.textContent='Merci d’indiquer votre nom et un courriel valide.';return;}
  const o_=list[current], data={oeuvre:o_.titre+' - '+o_.support+' - '+o_.dim+' - Œuvre unique',nom:f.nom.value,email:f.email.value,tel:f.tel.value,message:f.message.value,site:f.site.value};
  m.textContent='Envoi…';
  try{
    const r=await fetch('contact.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const j=await r.json(); if(!j.ok)throw 0;
    m.textContent='Merci. Votre demande a bien été transmise à David Zhornski.'; f.reset();
  }catch(_){
    const body=`Œuvre : ${data.oeuvre}\nNom : ${data.nom}\nCourriel : ${data.email}\nTéléphone : ${data.tel}\n\n${data.message}`;
    location.href=`mailto:${CONTACT}?subject=${encodeURIComponent('Demande de prix — '+data.oeuvre)}&body=${encodeURIComponent(body)}`;
    m.textContent='Votre messagerie va s’ouvrir pour finaliser l’envoi.';
  }
};
/* ---------- Pas sur un parquet ---------- */
function thumpF(t,f,vol){
  const o=AC.createOscillator(), g=AC.createGain(); o.type='sine';
  o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*.5,t+.09);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.12);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t+.14);
}
function creak(t,v){
  const o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type='sawtooth';
  o.frequency.setValueAtTime(190+Math.random()*60,t); o.frequency.linearRampToValueAtTime(240+Math.random()*60,t+.18);
  f.type='bandpass'; f.frequency.value=1100; f.Q.value=7;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.018*v,t+.04); g.gain.linearRampToValueAtTime(0,t+.2);
  o.connect(f).connect(g).connect(AC.destination); o.start(t); o.stop(t+.22);
}
function steps(n){
  if(!soundOn||!audio())return; const t0=AC.currentTime+.05;
  for(let i=0;i<n;i++){ const t=t0+i*.52+Math.random()*.05, v=.45+.55*Math.sin(Math.PI*(i+.5)/n);
    thumpF(t,85+Math.random()*25,.24*v); noiseBurst(t,.05,450+Math.random()*200,1.2,.12*v); noiseBurst(t+.08,.04,950,1.5,.05*v);
    if(Math.random()<.3) creak(t+.02,v); }
}
/* ---------- Loupe ---------- */
const lens=$('#lens'), Z=3, canHover=matchMedia('(hover:hover)').matches, rakeLight=$('#rakeLight');
let paused=false;
vimg.addEventListener('mouseenter',()=>{ if(autoT){clearAuto(); paused=true;} });
vimg.addEventListener('mousemove',e=>{
  if(!canHover||!vimg.classList.contains('ok')||V.classList.contains('nopic'))return;
  const r=vimg.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top, R=110;
  lens.style.transform=`translate(${e.clientX-R}px,${e.clientY-R}px)`;
  lens.style.backgroundImage=`url(${vimg.src})`; lens.style.backgroundSize=`${r.width*Z}px ${r.height*Z}px`;
  lens.style.backgroundPosition=`${-(x*Z-R)}px ${-(y*Z-R)}px`;
  lens.style.filter=vimg.classList.contains('rake')?'url(#rake)':''; lens.classList.add('on');
});
vimg.addEventListener('mouseleave',()=>{ lens.classList.remove('on'); if(paused&&V.classList.contains('on')&&!busy){paused=false; arm();} });
/* ---------- Lumière rasante : la lampe suit la souris ---------- */
V.addEventListener('mousemove',e=>{ if(!vimg.classList.contains('rake'))return;
  const r=vimg.getBoundingClientRect(); rakeLight.setAttribute('azimuth',(Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI).toFixed(1)); });
/* ---------- Fin de visite : carte révélée dans le bain ---------- */
function endCard(){
  const c=$('#card'), inks=c.querySelectorAll('.ink'); c.classList.remove('go'); inks.forEach(e=>e.classList.remove('on')); $('#home').classList.remove('go'); $('#prevEnd').classList.remove('go');

  setTimeout(()=>c.classList.add('go'),900);
  inks.forEach((e,i)=>setTimeout(()=>e.classList.add('on'),3400+i*700));
  develop($('#home'),7000); develop($('#prevEnd'),7000);
}
$('#home').onclick=()=>go('p4','p2',showP2);
