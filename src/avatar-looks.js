// Five original 3D visual treatments of the existing animated face rig.
// No network, external textures, or additional dependencies.
export const AVATAR_LOOKS = Object.freeze({
  hope: { title:'HOPE', description:'Digital light', color:0x7eeaff, iris:['#a4f9ff','#3ea4d8'], skin:0x112e48, metal:0.12, rough:0.42, opacity:.84, clearcoat:.55, rim:1.7, scan:.36, wire:.12, points:.10, per:1, scene:'halo' },
  nexus: { title:'NEXUS', description:'Titanium android', color:0x70e9ff, iris:['#b1f9ff','#267da4'], skin:0x738398, metal:.68, rough:.29, opacity:1, clearcoat:.8, rim:.7, scan:.16, wire:.12, points:.025, per:1, scene:'android' },
  human: { title:'HUMAN', description:'Natural portrait', color:0xf7d4bf, iris:['#a6a48b','#657a59'], skin:0xc78e75, metal:0, rough:.68, opacity:1, clearcoat:.08, rim:.02, scan:0, wire:0, points:0, per:1, scene:'portrait' },
  quantum: { title:'QUANTUM', description:'Living particles', color:0xa6a5ff, iris:['#e0d5ff','#9182ff'], skin:0x1b1540, metal:.2, rough:.65, opacity:.10, clearcoat:0, rim:.6, scan:.8, wire:.14, points:1, per:3, scene:'particles' },
  aura: { title:'AURA', description:'Orbital hologram', color:0x87f8cf, iris:['#b4ffe1','#4fbfab'], skin:0x10382f, metal:.05, rough:.5, opacity:.58, clearcoat:.45, rim:1.15, scan:.26, wire:.07, points:.15, per:1, scene:'sphere' },
  crystal: { title:'Crystal', description:'Legacy crystal', color:0x9f95ff, iris:['#9ee5ff','#4785d0'], skin:0x7a68e8, metal:.05, rough:.4, opacity:.62, clearcoat:.25, rim:.75, scan:.35, wire:.16, points:.07, per:1, scene:'halo' }
});
export const AVATAR_STYLE_IDS = Object.freeze(['hope','nexus','human','quantum','aura']);
export function resolveAvatarLook(id) { return id==='projection'?'quantum':id==='mesh'||id==='symbiosis'?'hope':Object.hasOwn(AVATAR_LOOKS,id)?id:'hope'; }

// Pure shader-independent accents, rendered behind/around the face. The face rig
// drives all morphs; ornaments never obscure the mouth or pupils.
export function createAvatarAccents(THREE, style, root, color, mini=false) {
  const pack = new THREE.Group(); root.add(pack); const moving=[]; const mats=[];
  const ring=(radius, start, length, y, tilt, opacity, scaleY=1)=>{
    const arr=[]; const n=mini?44:96;
    for(let i=0;i<=n;i++){const a=start+length*i/n;arr.push(Math.cos(a)*radius,Math.sin(a)*radius*scaleY,0);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
    const m=new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending});mats.push({m,opacity});
    const line=new THREE.Line(g,m);line.rotation.set(...tilt);line.position.set(0,y,-.35);pack.add(line);return line;
  };
  if(style==='halo') {
    moving.push([ring(1.38,.18,4.7,-.12,[0,.16,0],.20,1.18),.08]);
    moving.push([ring(1.43,3.7,1.12,-.12,[0,.16,0],.38,1.18),-.12]);
  } else if(style==='android') {
    for(const side of [-1,1]) {
      const arc=ring(.39,side===1?-1.35:1.78,2.55,.10,[0,side*.30,0],.72,1.22);arc.position.x=side*.91;arc.position.z=-.08;
      const plate=new THREE.Mesh(new THREE.BoxGeometry(.12,.35,.14),new THREE.MeshStandardMaterial({color:0x526071,metalness:.72,roughness:.29}));plate.position.set(side*.96,.08,-.08);plate.rotation.z=side*.12;pack.add(plate);
    }
  } else if(style==='particles') {
    moving.push([ring(1.5,.4,2.25,-.12,[.35,-.4,0],.32),.24]);
    moving.push([ring(1.55,2.8,2.1,-.12,[-.42,.28,0],.24),-.19]);
  } else if(style==='sphere') {
    moving.push([ring(1.47,0,Math.PI*2,-.1,[0,.45,0],.32),.10]);
    moving.push([ring(1.48,0,Math.PI*2,-.1,[.9,.2,0],.30),-.17]);
    moving.push([ring(1.5,0,Math.PI*2,-.1,[1.3,.7,0],.18),.13]);
    const shell=new THREE.Mesh(new THREE.SphereGeometry(1.52,mini?16:32,mini?10:20),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.025,side:THREE.BackSide,depthWrite:false,blending:THREE.AdditiveBlending}));shell.position.set(0,-.1,-.18);pack.add(shell);
  }
  return { pack, update(t,level,mode){for(const [o,s] of moving)o.rotation.z=t*s;const strength=mode==='think'?1.25:mode==='listen'?1.12:1;for(const {m,opacity} of mats)m.opacity=Math.min(.85,opacity*strength*(.85+.15*Math.sin(t*1.6)+.35*Math.min(1,level||0)));},dispose(){pack.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});pack.removeFromParent();} };
}
