'use strict';
const $ = s=>document.querySelector(s);
const $$ = s=>Array.from(document.querySelectorAll(s));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const chapters=[
  {name:'Base camp',alt:'1,620 m',x:1108,y:747,scale:1,anchor:.79,tag:'AI-native software studio',title:'Build the<br>impossible',copy:$('#intro').textContent,action:'Begin the ascent'},
  {name:'Discovery',alt:'2,180 m',x:1030,y:629,scale:1.34,anchor:.615,tag:'Discovery',title:'Find the right<br>problem',copy:'Bring us the work that slows people down. We use AI to find patterns in interviews, then check the biggest assumption with real users.',out:'You get a one-page product brief.',action:'Explore prototyping'},
  {name:'Prototype',alt:'2,750 m',x:1184,y:488,scale:1.51,anchor:.575,tag:'Prototyping',title:'Try it before<br>you fund it',copy:'We turn a rough sketch into several working flows with AI. Watch someone try the most important task and choose what deserves a full build.',out:'You get a clickable, tested prototype.',action:'See how we build'},
  {name:'Engineering',alt:'3,340 m',x:1081,y:385,scale:1.78,anchor:.53,tag:'Engineering',title:'Build the<br>first release',copy:'AI agents draft routine code and automate setup. Our engineers design the architecture, review every change, and connect your app to the tools you use.',out:'You get working software on your own device.',action:'Explore testing'},
  {name:'Testing',alt:'3,920 m',x:1193,y:265,scale:2.06,anchor:.48,tag:'Testing',title:'Catch what<br>could break',copy:'AI helps us turn unusual scenarios into repeatable tests. We check the product on real devices, including slow networks, large text, and interrupted tasks.',out:'You get a release candidate and a test report.',action:'Reach the summit'},
  {name:'Launch',alt:'4,478 m',x:1170,y:144,scale:2.4,anchor:.373,tag:'Launch',title:'Go live',copy:'We release to a small audience first. AI groups incoming feedback while we watch for errors and check whether people finish the task we set out to improve.',out:'You get a live product and priorities for the next release.',action:'Go beyond Earth'},
  {name:'Earth',topic:'Our vision',tag:'Beyond Earth',title:'The AI<br>singularity',copy:'If machines could improve themselves faster than we can predict, what would change in a single day of your life? Explore six possible futures.',action:'Explore Mars',tint:'#3974b0',color:'#6bb8ff'},
  {name:'Mars',topic:'Learning',tag:'Mars  /  Learning',title:'A tutor in<br>your pocket',copy:'Imagine rehearsing a job interview in a new language. An AI tutor plays the interviewer, hears where you hesitate, and builds tomorrow’s lesson around that moment.',action:'Explore Jupiter',tint:'#a43a1c',color:'#ed8556'},
  {name:'Jupiter',topic:'Engineering',tag:'Jupiter  /  Engineering',title:'A factory<br>you can test',copy:'Before a workshop buys a new machine, its owner could describe a production goal. A simulator would try thousands of layouts and show where the next bottleneck might be.',action:'Explore Saturn',tint:'#915638',color:'#f6c499'},
  {name:'Saturn',topic:'Independent work',tag:'Saturn  /  Independent work',title:'A team<br>of one',copy:'A furniture maker could turn a voice memo into a materials list, a quote, and a delivery plan. One review, then it’s back to the workbench.',action:'Explore Uranus',tint:'#966e46',color:'#f4d7a9'},
  {name:'Uranus',topic:'Accessibility',tag:'Uranus  /  Accessibility',title:'Software that<br>adapts to you',copy:'Imagine an app that can rebuild its interface around your needs. Ask for larger targets, voice controls, or a simpler reading level and keep your place in the task.',action:'Explore Neptune',tint:'#25858d',color:'#b7ffef'},
  {name:'Neptune',topic:'Our oceans',tag:'Neptune  /  Our oceans',title:'Listen to<br>an ocean',copy:'A coastal research team could ask a question across years of underwater recordings. AI could find a shifting migration pattern and play the exact clips for a scientist to verify.',action:'Explore Pluto',tint:'#2c5bde',color:'#4c76ff'},
  {name:'Pluto',topic:'Your idea',tag:'Pluto  /  Your idea',title:'What would<br>you build?',copy:'Imagine asking a family archive a question and hearing the answer in a grandparent’s own recording. What idea have you been saving for someday?',action:'Start a project',tint:'#716275',color:'#d9b9a3'}
];
const last=chapters.length-1;
const corners=[
 'M887 960 C888 914 1035 938 1046 897 C1051 875 918 886 944 850 C972 819 1021 827 1057 807 S976 772 1108 747',
 'M1108 747 C1149 739 1222 739 1229 716 S1140 692 1080 684 C1014 675 984 661 1030 629',
 'M1030 629 C1061 608 1166 608 1164 589 C1161 565 1086 575 1100 548 C1113 525 1210 524 1184 488',
 'M1184 488 C1161 458 1047 482 1031 452 C1019 431 1162 429 1123 407 C1114 400 1087 401 1081 385',
 'M1081 385 C1075 369 1103 367 1131 360 C1180 348 1221 339 1194 323 C1179 314 1121 317 1147 295 C1161 285 1192 281 1193 265',
 'M1193 265 C1196 247 1132 255 1143 232 C1152 218 1198 220 1182 201 C1174 190 1151 191 1161 175 Q1172 163 1170 144'
];
const pathTable=[], stops=[], distances=[];
function buildPath(){
  const cv=$('#path'),res=innerWidth>750?3:2;
  cv.width=660*res;cv.height=900*res;
  const ctx=cv.getContext('2d');
  ctx.scale(res,res);ctx.translate(-690,-64);ctx.lineCap=ctx.lineJoin='round';
  let len=0;
  for(const [i,d] of corners.entries()){
    const seg=document.createElementNS('http://www.w3.org/2000/svg','path');
    seg.setAttribute('d',d);
    const arc=seg.getTotalLength();
    const count=Math.ceil(arc);
    for(let n=0;n<count;n++){
      const p=seg.getPointAtLength(n*arc/count);
      pathTable.push([p.x,p.y]);
    }
    len+=count;distances.push(len);
  }
  pathTable.push([1170,144]);
  // A fine, hot core over wider layers of amber light. Narrower at altitude.
  const widths=[3.35,2.8,2.25,1.92,1.62,1.25];
  for(const [w,blur,c] of [[7.6,10,'#ff3b0035'],[3.5,4.5,'#ff430077'],[1.9,2,'#ff4c00d9'],[1,0,'#ff7c30'],[.48,0,'#ffdf98']]){
    if(!('filter' in ctx)){ctx.shadowColor='#ff5a05';ctx.shadowBlur=blur*res;}
    ctx.filter=blur?'blur('+blur*res+'px)':'none';
    corners.forEach((d,i)=>{
      ctx.lineWidth=widths[i]*w;ctx.strokeStyle=c;ctx.stroke(new Path2D(d));
    });
  }
}
buildPath();
function makeButton(label, index, container, html){
  const b=document.createElement('button');b.setAttribute('aria-label',label);b.dataset.go=index;
  b.innerHTML=html;$(container).append(b);return b;
}
chapters.forEach((c,i)=>{
  makeButton(c.name,i,i<6?'#earthRoute':'#skyRoute','<span>'+c.name+'</span><small>'+(c.alt||c.topic)+'</small>');
  if(i<6){
    const b=makeButton(c.name+', '+c.alt,i,'#beacons','<span class="dot"></span><span class="marker"><b>'+c.name+'</b><small>'+c.alt.toUpperCase()+'</small></span>');
    b.className='stop';b.dataset.index=i;stops.push(b);
  }else{
    const b=makeButton(c.name,i,'#orbit-nav','<span>'+c.name+'</span>');
    b.style.setProperty('--world',c.color);
  }
});
const sparks=Array.from({length:5},()=>{
  const el=document.createElement('i');el.className='spark';$('#lights').append(el);return el;
});
let W,H,portrait,stride,frames,progress=0,target=0,current=-1,trip=null,prevTime=0,clock=0,req=0,mouseX=0,mouseY=0,px=0,py=0;
const motion=$('#motion');
const prefer=matchMedia('(prefers-reduced-motion: reduce)');
motion.checked=prefer.matches;
try{if(localStorage.geminiMotion)motion.checked=localStorage.geminiMotion==='reduce';}catch{}
let reduced=motion.checked;
document.documentElement.classList.toggle('reduce',reduced);
function layout(){
  W=innerWidth;H=innerHeight;portrait=W<=H;
  stride=Math.round(Math.max(360,H*.79));
  $('#scroll').style.height=(stride*last+H)+'px';
  const s=Math.max(W/1672,H/941);
  frames=chapters.slice(0,6).map((c,i)=>{
    const mobileSky=H<735?.35:.345;
    const z=portrait?(i===0?Math.max((1-mobileSky)*H/941,W/1672):Math.max(H/941,W/1200)*[1,1.06,1.25,1.4,1.6,1.8][i]):s*c.scale;
    const sy=portrait?z:Math.min(z,H/820*c.scale);
    let x=i===0?W*(portrait?.735:.723)-1170*z:W*(portrait?.515:.698)-c.x*z;
    let y=i===0?(portrait?H-sy*941:Math.min(0,.168*H-144*sy)):(portrait?H*.69:H*c.anchor)-c.y*sy;
    x=clamp(x,W-z*1672,0);y=clamp(y,H-sy*941,portrait?H:0);
    return {x,y,z,sy};
  });
  if(window.orbits)window.orbits.resize();
  if(current<0){target=progress=clamp(scrollY/stride,0,last);}
  else{trip=null;window.scrollTo(0,Math.round(target*stride));progress=target;}
  refresh();wake();
}
function setChapter(index){
  if(current===index)return;
  const c=chapters[index],prev=current;current=index;
  document.body.dataset.chapter=index;
  $('#kicker').textContent=c.tag;
  $('#headline').innerHTML=c.title.endsWith('?')?c.title.slice(0,-1)+'<span class="period">?</span>':c.title+'<span class="period">.</span>';
  $('#intro').textContent=c.copy;
  $('#outcome').hidden=!c.out;$('#outcome').textContent=c.out||'';
  $('#next span').textContent=c.action;
  $('#next use').setAttribute('href',index===last?'#mail':index<5?'#mountains':'#world');
  $('#restart').hidden=index!==last;
  $('#orbit-nav').hidden=index<6;
  $('#scrollCue').hidden=index===last;
  $('#scrollCue span:last-child').textContent=index===0?'Scroll to explore':index<5?'Scroll to climb':'Scroll to explore';
  $('#beacons').inert=index>5;
  beacons.hidden=index>5;
  stops.forEach((b,i)=>b.classList.toggle('active',i===index));
  $$('[data-go]').forEach(b=>{
    const idx=+b.dataset.go;
    const active=b.closest('nav')?(idx===1?index>0&&index<6:index>5):idx===index;
    if(active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  });
  if(c.tint)$('#nebula').style.setProperty('--tint',c.tint);
  if(!reduced&&prev!==-1){
    $('#chapter').getAnimations().forEach(a=>a.cancel());
    $('#chapter').animate([{opacity:0,transform:'translateY('+(index>prev?15:-15)+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'cubic-bezier(.17,.7,.23,1)'});
    $('#next span').animate([{opacity:0},{opacity:1}],{duration:360});
  }
  if(sound.on)sound.chime(index);
}
const camera=$('#camera'),land=$('#land'),atmosphere=$('#atmosphere'),sky=$('#cosmos'),beacons=$('#beacons');
function refresh(){
  const raw=reduced?Math.round(progress):progress;
  // Settle into each scene without intercepting or locking the native scroll.
  const fraction=raw%1;
  const p=Math.floor(raw)+smooth(clamp((fraction-.105)/.79)),idx=Math.round(p);
  setChapter(idx);
  const lift=smooth(clamp(p-5)),ascent=Math.min(p,5);
  if(p<6){
    land.style.visibility='visible';land.style.opacity=1-smooth(clamp((p-5.16)/.75));
    const j=Math.floor(ascent),k=Math.min(j+1,5);
    const t=mix(ascent-j,smooth(ascent-j),.52);
    let {x,y,z,sy}=frames[j];
    x=mix(x,frames[k].x,t)+px*9*clamp(p);
    y=mix(y,frames[k].y,t)+py*6*clamp(p)+lift*H*.86;
    z=mix(z,frames[k].z,t);sy=mix(sy,frames[k].sy,t);
    x=clamp(x,W-z*1672,0);
    if(!portrait)y=Math.max(H-sy*941,y);
    camera.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+z+','+sy+')';
    atmosphere.style.opacity=clamp(p);
    beacons.style.opacity=1-lift;
    stops.forEach((b,i)=>{
      const sx=x+chapters[i].x*z,ey=y+chapters[i].y*sy;
      b.style.transform='translate3d('+sx+'px,'+ey+'px,0)';
      b.classList.toggle('flip',portrait&&sx>W-128);
      const visible=sx>0&&sx<W&&ey>H*.095&&ey<H*.91&&(!portrait||ey>H*(p<.45?.405:.51));
      b.style.visibility=visible&&idx<6?'visible':'hidden';b.tabIndex=visible&&idx<6?0:-1;
    });
    const a=pathTable[Math.round(mix(distances[j],distances[k],t))];
    sparks[0].style.transform='translate3d('+a[0]+'px,'+a[1]+'px,0) scale('+(1.15/z)+')';
    sparks[0].style.opacity=(ascent%1===0||reduced)?0:1;
  }else land.style.visibility='hidden';
  sky.style.visibility=p>5?'visible':'hidden';
  if(p>5&&window.orbits) window.orbits.position(p,px,py,portrait,reduced);
}
function glimmers(){
  const n=pathTable.length-1;
  for(let i=1;i<sparks.length;i++){
    const u=(clock*.000052+i*.251)%1;
    const a=pathTable[Math.floor(n*u)];
    sparks[i].style.transform='translate3d('+a[0]+'px,'+a[1]+'px,0) scale('+(1.07-u*.71)+')';
    sparks[i].style.opacity=Math.min(1,u*14,(1-u)*18);
  }
}
function wake(){if(!req&&!document.hidden)req=requestAnimationFrame(tick)}
function tick(time){
  req=0;const dt=Math.min(64,time-prevTime||16);prevTime=time;
  const sleeping=document.querySelector('dialog[open]');
  if(sleeping)return;
  if(!reduced)clock+=dt;
  const old=progress,ox=px,oy=py;
  if(trip){
    const t=clamp((time-trip.time)/trip.duration);
    progress=mix(trip.start,trip.end,smooth(t));
    if(t>=1){progress=target=trip.end;trip=null;}
  }else if(Math.abs(progress-target)>.0001&&!reduced)progress+=(target-progress)*(1-Math.exp(-dt/82));
  else progress=target;
  const damping=1-Math.exp(-dt/330);
  px=reduced?0:mix(px,mouseX,damping);py=reduced?0:mix(py,mouseY,damping);
  if(Math.abs(px-mouseX)<.0005)px=mouseX;
  if(Math.abs(py-mouseY)<.0005)py=mouseY;
  if(old!==progress||ox!==px||oy!==py)refresh();
  if(progress<6&&!reduced)glimmers();
  if(progress>5&&window.orbits)window.orbits.render(clock,reduced);
  if(!reduced||trip||progress!==target)wake();
}
function jump(index){
  index=clamp(index,0,last);
  const distance=Math.abs(index-progress);
  document.querySelector('dialog[open]')?.close();
  target=index;window.scrollTo(0,index*stride);
  if(reduced||distance>1.8){
    trip=null;progress=index;refresh();
    if(!reduced)$('#view').animate([{opacity:.12},{opacity:1}],{duration:520,easing:'ease-out'});
  }else trip={start:progress,end:index,time:performance.now(),duration:index===6||index===5?1190:950};
  wake();
}
window.addEventListener('scroll',()=>{
  const v=clamp(scrollY/stride,0,last);
  if(trip&&Math.abs(v-trip.end)<.003)return;
  trip=null;target=v;wake();
},{passive:true});
window.addEventListener('resize',layout);
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced||portrait)return;
  mouseX=e.clientX/W-.5;mouseY=e.clientY/H-.5;
},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();sound.visibility()});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
  let index=trip?trip.end:current;
  if(['ArrowDown','ArrowRight','PageDown'].includes(e.key))index++;
  else if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))index--;
  else if(e.key==='Home')index=0;else if(e.key==='End')index=last;
  else return;
  e.preventDefault();jump(index);
});
function openModal(id){
  document.querySelector('dialog[open]')?.close();
  const dialog=document.getElementById(id);dialog.showModal();dialog.scrollTop=0;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.matches('[data-go]'))jump(Number(b.dataset.go));
  if(b?.matches('[data-open]'))openModal(b.dataset.open);
  if(b?.matches('[data-close]'))b.closest('dialog').close();
  if(e.target.matches('dialog'))e.target.close();
});
$$('dialog').forEach(el=>el.addEventListener('close',wake));
$('#next').onclick=()=>current===last?openModal('project'):jump(current+1);
$('#scrollCue').onclick=()=>jump(current+1);
$('#restart').onclick=()=>jump(0);
motion.onchange=()=>{
  reduced=motion.checked;mouseX=mouseY=px=py=0;
  document.documentElement.classList.toggle('reduce',reduced);
  try{localStorage.geminiMotion=reduced?'reduce':'full'}catch{}
  progress=target;trip=null;sparks.forEach(el=>el.style.opacity=0);
  refresh();wake();
};
const form=$('#brief');
const briefText=()=>form.idea.value.trim()+'\n\n'+form.elements.namedItem('name').value.trim()+'\n'+form.email.value.trim();
form.onsubmit=e=>{
  e.preventDefault();
  const subject=encodeURIComponent('New project idea from '+form.elements.namedItem('name').value.trim());
  location.href='mailto:hello@geminiswe.com?subject='+subject+'&body='+encodeURIComponent(briefText());
  $('#form-status').textContent='If your email app didn’t open, copy the brief and paste it into an email.';
};
$('#copy').onclick=async()=>{
  if(!form.idea.reportValidity())return;
  const str=briefText().trim();
  try{await navigator.clipboard.writeText(str);$('#form-status').textContent='Brief copied.';}
  catch{
    const temp=document.createElement('textarea');temp.value=str;form.appendChild(temp);temp.select();
    if(document.execCommand('copy')){$('#form-status').textContent='Brief copied.';temp.remove()}
    else $('#form-status').textContent='Your brief is selected. Copy the text below.';
  }
};
const sound={
  on:false,ctx:null,
  init(){
    const ctx=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    const gain=this.gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
    const buffer=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate);
    let noise=buffer.getChannelData(0);for(let i=0;i<noise.length;i++)noise[i]=Math.random()*2-1;
    const air=ctx.createBufferSource();air.loop=true;air.buffer=buffer;
    const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=320;
    const bed=ctx.createGain();bed.gain.value=.23;air.connect(filter).connect(bed).connect(gain);air.start();
    [73.42,110,146.83,220.32,277.18,329.63].forEach((freq,i)=>{
      const osc=ctx.createOscillator(),amp=ctx.createGain(),lfo=ctx.createOscillator(),mod=ctx.createGain();
      osc.frequency.value=freq;amp.gain.value=.027/(i+1);lfo.frequency.value=.044+.007*i;mod.gain.value=.024/(i+1);
      lfo.connect(mod).connect(amp.gain);lfo.start();osc.connect(amp).connect(gain);osc.start();
    });
  },
  chime(i){
    const ctx=this.ctx,t=ctx.currentTime;
    const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=[293.66,329.63,440,493.88,554.36,587.33][i%6];
    g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(.022,t+.22);
    g.gain.exponentialRampToValueAtTime(.00001,t+3);o.connect(g).connect(this.gain);o.start();o.stop(t+3.1);
  },
  visibility(){
    if(this.ctx){if(document.hidden||!this.on)this.ctx.suspend();else this.ctx.resume()}
  }
};
$('#audio').onclick=async()=>{
  const btn=$('#audio');
  try{
    if(!sound.ctx)sound.init();
    await sound.ctx.resume();sound.on=!sound.on;
    sound.gain.gain.setTargetAtTime(sound.on?.66:0,sound.ctx.currentTime,.18);
    if(sound.on)sound.chime(current);
    else setTimeout(()=>{if(!sound.on)sound.ctx.suspend()},1250);
    btn.setAttribute('aria-pressed',String(sound.on));
    btn.lastElementChild.textContent=sound.on?'Sound on':'Sound off';
  }catch{btn.lastElementChild.textContent='Audio unavailable'}
};
history.scrollRestoration='manual';
layout();
