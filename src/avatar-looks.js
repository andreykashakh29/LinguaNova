// Abstract audio-reactive entities; stable IDs preserve saved profiles.
export const AVATAR_LOOKS=Object.freeze({
 hope:{title:'HOPE',description:'Световое ядро',kind:'core',color:'#72eaff',secondary:'#7788ff'},
 nexus:{title:'NEXUS',description:'Геометрический механизм',kind:'lattice',color:'#9defff',secondary:'#427dff'},
 human:{title:'FLOW',description:'Живая волна',kind:'flow',color:'#f2a7ff',secondary:'#8b85ff'},
 quantum:{title:'QUANTUM',description:'Облако энергии',kind:'cloud',color:'#a7a6ff',secondary:'#64f5f0'},
 aura:{title:'AURA',description:'Орбитальная сфера',kind:'orbit',color:'#8affd1',secondary:'#37addc'},
 crystal:{title:'PRISM',description:'Световой кристалл',kind:'prism',color:'#e3b5ff',secondary:'#91deff'}
});
export const AVATAR_STYLE_IDS=Object.freeze(['hope','nexus','human','quantum','aura']);
export function resolveAvatarLook(id){return id==='projection'?'quantum':id==='mesh'||id==='symbiosis'?'hope':Object.hasOwn(AVATAR_LOOKS,id)?id:'hope';}
export const clamp01=x=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0;
export function envelope(current,target,dt,attack=24,release=7){return current+(clamp01(target)-current)*(1-Math.exp(-Math.max(0,dt)*(target>current?attack:release)));}
export function fibonacciPoints(n){return Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963229728653;return [r*Math.cos(a),y,r*Math.sin(a)];});}
