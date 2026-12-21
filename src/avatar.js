// Procedural, three-dimensional projection onto Canvas 2D. No face, models,
// texture downloads or GPU context required. Existing teacher API preserved.
import {AVATAR_LOOKS,resolveAvatarLook,clamp01,envelope,fibonacciPoints} from './avatar-looks.js';
const TAU=Math.PI*2;
const rgba=(hex,a)=>`rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${clamp01(a)})`;
const octa=[[1,0,0],[-1,0,0],[0,1.2,0],[0,-1.2,0],[0,0,1],[0,0,-1]];
const edges=octa.flatMap((a,i)=>octa.map((b,j)=>i<j&&a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>=0?[i,j]:null).filter(Boolean));
export class Avatar{
 constructor(el,color,opts={}){
  this.el=el;this.mini=!!opts.mini;this.lookId=resolveAvatarLook(opts.variant);this.look=AVATAR_LOOKS[this.lookId];this.mode='idle';this.level=0;this.amp=0;this.voiceLevel=null;this.voiceShape=null;this.mic=0;this.out=0;this.t=0;this.dead=false;this.emotion='neutral';this.emoUntil=0;this.kick=0;this.reveal=1;this.last=0;
  this.points=fibonacciPoints(this.mini?120:460);this.canvas=document.createElement('canvas');this.canvas.setAttribute('aria-hidden','true');Object.assign(this.canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});el.appendChild(this.canvas);this.ctx=this.canvas.getContext('2d');if(!this.ctx){this.canvas.remove();throw Error('Canvas unavailable');}
  this.resize=()=>{const w=el.clientWidth||300,h=el.clientHeight||300,d=Math.min(window.devicePixelRatio||1,this.mini?1.5:2);this.w=w;this.h=h;this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);this.ctx.setTransform(d,0,0,d,0,0);};this.resize();this.observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(this.resize):null;this.observer?.observe(el);if(!this.observer)window.addEventListener('resize',this.resize);
  const frame=ms=>{if(this.dead)return;this.raf=requestAnimationFrame(frame);const dt=this.last?Math.min(.05,(ms-this.last)/1000):.016;this.last=ms;if(!el.offsetParent&&!el.getClientRects().length)return;this.t+=dt;this.draw(dt);};this.raf=requestAnimationFrame(frame);
 }
 setColor(color){this.themeColor=color;}
 setMode(m){this.mode=['idle','listen','speak','think'].includes(m)?m:'idle';if(m==='speak'||m==='listen')this.emotion='neutral';if(m==='idle')this.level=0;}
 setEmotion(name,sec=2.5){this.emotion=name;this.emoUntil=this.t+sec;if(name!=='neutral')this.kick=.22;}
 react(name){this.setEmotion(name);this.kick=name==='correct'||name==='happy'?.65:.28;}
 nod(){this.kick=.38;} shake(){this.kick=.25;} onWord(){this.kick=Math.max(this.kick,.18);} assemble(){this.reveal=0;}
 destroy(){if(this.dead)return;this.dead=true;cancelAnimationFrame(this.raf);this.observer?.disconnect();if(!this.observer)window.removeEventListener('resize',this.resize);this.canvas.remove();}
 draw(dt){
  const c=this.ctx,w=this.w,h=this.h,t=this.t,L=this.look,thinking=this.mode==='think'||(this.mode==='idle'&&this.emotion==='think');if(this.t>this.emoUntil)this.emotion='neutral';
  this.mic=envelope(this.mic,this.mode==='listen'?this.level:0,dt);this.out=envelope(this.out,this.mode==='speak'?(this.voiceLevel??.12):0,dt,26,10);this.kick*=Math.exp(-dt*4);this.reveal=Math.min(1,this.reveal+dt*2.5);
  const energy=Math.max(this.mic,this.out),signal=this.mode==='listen'?'#79f6cc':this.mode==='speak'?L.color:thinking?'#c5a3ff':L.color;
  const scale=Math.min(w,h)*(.29+.045*energy+.013*Math.sin(t*1.5))*Math.max(.12,this.reveal),cx=w/2,cy=h*.5;
  c.clearRect(0,0,w,h);c.save();c.translate(cx,cy);
  const halo=c.createRadialGradient(0,0,0,0,0,scale*1.9);halo.addColorStop(0,rgba(signal,.10+.13*energy));halo.addColorStop(.6,rgba(L.secondary,.055));halo.addColorStop(1,rgba(L.color,0));c.fillStyle=halo;c.fillRect(-scale*2,-scale*2,scale*4,scale*4);
  const spin=t*(thinking?.62:.23),cs=Math.cos(spin),sn=Math.sin(spin),ct=Math.cos(.37),st=Math.sin(.37);
  const project=(x,y,z)=>{const X=x*cs-z*sn,Z=x*sn+z*cs,Y=y*ct-Z*st,D=y*st+Z*ct,k=1/(1+D*.19);return [X*scale*k,Y*scale*k,D];};
  const stroke=(coords,col,a,width=1)=>{if(coords.length<2)return;c.beginPath();c.moveTo(coords[0][0],coords[0][1]);for(let i=1;i<coords.length;i++)c.lineTo(coords[i][0],coords[i][1]);c.strokeStyle=rgba(col,a);c.lineWidth=width;c.stroke();};
  const ring=(radius,tilt,phase,amp,wave=0)=>{const p=[],n=this.mini?48:96;for(let i=0;i<=n;i++){const a=i/n*TAU,r=radius*(1+wave*Math.sin(a*5+t*4+phase));p.push(project(r*Math.cos(a),r*Math.sin(a)*Math.cos(tilt)+amp*Math.sin(a*3+t*3),r*Math.sin(a)*Math.sin(tilt)));}return p;};
  c.globalCompositeOperation='lighter';
  const pulse=energy*.2+this.kick*.08;
  if(L.kind==='core'){
    for(let i=0;i<10;i++){const p=ring(.83+i*.022,.24+i*.22,i*.42,.04+energy*.07,.06+pulse);stroke(p,i%3?signal:L.secondary,.19+energy*.14,i%3?.8:1.65);}
    for(let i=0;i<3;i++)stroke(ring(.38+i*.08,i*1.03,t,.025,.09+pulse),L.color,.35+energy*.2,1.3);
  }else if(L.kind==='lattice'||L.kind==='prism'){
    for(let layer=0;layer<3;layer++){const r=.50+layer*.34+energy*.08,ps=octa.map(([x,y,z])=>project(x*r,y*r,z*r));for(const [a,b] of edges)stroke([ps[a],ps[b]],layer===1?L.secondary:signal,.22+layer*.12+energy*.18,layer===2?1.6:.8);for(const p of ps){c.beginPath();c.arc(p[0],p[1],1.6+energy*2,0,TAU);c.fillStyle=rgba(signal,.8);c.fill();}}
    if(L.kind==='prism')for(let i=0;i<5;i++)stroke(ring(.76+i*.07,.9,i,0,.03),L.secondary,.17,1);
  }else if(L.kind==='flow'){
    for(let i=0;i<13;i++){const p=[];for(let j=0;j<=70;j++){const a=j/70*TAU,x=Math.sin(a)*1.05,y=Math.sin(2*a+t*.6+i*.14)*(.45+energy*.24),z=Math.cos(a)*.65+Math.sin(3*a+t*2+i*.2)*(.11+pulse);p.push(project(x,y,z));}stroke(p,i%3?signal:L.secondary,.14+energy*.21,i%3?.8:1.8);}
  }else{
    for(let i=0;i<this.points.length;i++){const [x,y,z]=this.points[i],wave=.82+.13*Math.sin(x*6+y*5+t*2.3+i*.004)+pulse*Math.sin(z*9+t*5),p=project(x*wave,y*wave,z*wave),depth=Math.max(.18,1-p[2]*.5);c.beginPath();c.arc(p[0],p[1],(.65+depth*.9+energy*.65)*(this.mini?.7:1),0,TAU);c.fillStyle=rgba(i%7?signal:L.secondary,.27+depth*.26);c.fill();}
    const n=L.kind==='orbit'?5:3;for(let i=0;i<n;i++)stroke(ring(1.02+i*.075,i*1.02+.3,i+t,.01,.02+pulse*.3),i%2?L.secondary:signal,.30+energy*.25,i%2?1:1.5);
  }
  // The small expanding listening rings are driven by the captured mic envelope.
  if(this.mode==='listen'||this.mode==='speak'){for(let i=0;i<3;i++){const p=(t*.73+i/3)%1,rr=scale*(1.1+p*.55+energy*.1);c.beginPath();c.arc(0,0,rr,0,TAU);c.strokeStyle=rgba(signal,energy*(1-p)*.33);c.lineWidth=1;c.stroke();}}
  c.restore();
 }
}
