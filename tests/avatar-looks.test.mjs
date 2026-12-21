import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AVATAR_LOOKS, AVATAR_STYLE_IDS, resolveAvatarLook, createAvatarAccents } from '../src/avatar-looks.js';

// 5 доступных id, по умолчанию HOPE
assert.deepEqual([...AVATAR_STYLE_IDS], ['hope','nexus','human','quantum','aura']);
for (const id of AVATAR_STYLE_IDS) assert.ok(AVATAR_LOOKS[id], id);
assert.ok(AVATAR_LOOKS.crystal, 'crystal сохранён как совместимый вариант');
// миграция и fallback
for (const [from,to] of [['projection','quantum'],['mesh','hope'],['symbiosis','hope'],['crystal','crystal'],['hope','hope'],['aura','aura'],[undefined,'hope'],[null,'hope'],['','hope'],['nope','hope'],['toString','hope'],['__proto__','hope'],[42,'hope']]) assert.equal(resolveAvatarLook(from),to,String(from));
// числовые параметры стилей (попадают в шейдер через toFixed)
for (const [id,l] of Object.entries(AVATAR_LOOKS)) {
  for (const k of ['rim','scan','wire','points','opacity','metal','rough','clearcoat']) assert.ok(Number.isFinite(l[k]) && l[k]>=0, id+'.'+k);
  assert.ok(l.opacity<=1 && l.points<=1 && l.per>=1 && Number.isInteger(l.per), id);
  assert.match(l.rim.toFixed(3),/^\d+\.\d{3}$/); assert.match(l.scan.toFixed(3),/^\d+\.\d{3}$/); assert.match(l.wire.toFixed(3),/^\d+\.\d{3}$/);
  assert.equal(l.iris.length,2); assert.ok(Number.isInteger(l.color) && Number.isInteger(l.skin)); assert.ok(l.title && l.description && l.scene);
}
assert.equal(AVATAR_LOOKS.human.points,0); assert.equal(AVATAR_LOOKS.quantum.points,1);

// акценты: заглушка THREE, проверка освобождения ресурсов
function fakeThree(log) {
  class Obj { constructor(){this.children=[];this.rotation={set(){}};this.position={set(){}};} add(c){this.children.push(c);c.parent=this;} removeFromParent(){} traverse(f){f(this);this.children.forEach(c=>c.traverse?c.traverse(f):f(c));} }
  const geo=()=>class{constructor(){this.attrs={};} setAttribute(k,v){this.attrs[k]=v;} dispose(){log.g++;}};
  const mat=()=>class{constructor(o){Object.assign(this,o);} dispose(){log.m++;}};
  return { Group:Obj, BufferGeometry:geo(), Float32BufferAttribute:class{}, LineBasicMaterial:mat(), MeshStandardMaterial:mat(), MeshBasicMaterial:mat(), BoxGeometry:geo(), SphereGeometry:geo(), AdditiveBlending:2, BackSide:1,
    Line:class extends Obj{constructor(g,m){super();this.geometry=g;this.material=m;}}, Mesh:class extends Obj{constructor(g,m){super();this.geometry=g;this.material=m;}} };
}
for (const id of Object.keys(AVATAR_LOOKS)) for (const mini of [false,true]) {
  const log={g:0,m:0}, T=fakeThree(log), root=new T.Group();
  const a=createAvatarAccents(T,AVATAR_LOOKS[id].scene,root,{},mini);
  for (const mode of ['idle','listen','speak','think']) a.update(1.5,undefined,mode), a.update(2,.7,mode);
  a.dispose(); assert.ok(log.g===log.m||log.g>0,id); 
}
{ const log={g:0,m:0}, T=fakeThree(log); createAvatarAccents(T,'sphere',new T.Group(),{},false).dispose(); assert.ok(log.g>=4&&log.m>=4,'sphere освобождает ресурсы'); }

// интеграция UI (статическая проверка исходников, без браузера)
const app=fs.readFileSync(new URL('../src/app.js',import.meta.url),'utf8'), html=fs.readFileSync(new URL('../src/index.html',import.meta.url),'utf8'), avatar=fs.readFileSync(new URL('../src/avatar.js',import.meta.url),'utf8');
assert.match(app,/import \{[^}]*AVATAR_STYLE_IDS[^}]*AVATAR_LOOKS[^}]*resolveAvatarLook[^}]*\} from '\.\/avatar-looks\.js'/);
assert.match(app,/\.\.\.AVATAR_STYLE_IDS, 'crystal'/);
assert.match(app,/S\.get\('avatar', 'hope'\)/); assert.doesNotMatch(app,/S\.get\('avatar', '(mesh|projection)'\)/);
assert.match(app,/\$\('#avatarPick'\)\.innerHTML = html; \$\('#avatarList'\)\.innerHTML = html/);
assert.match(app,/aria-pressed="\$\{k === cur\}"/); assert.match(app,/type="button" class="sw avatar-sw/);
assert.match(app,/if \(live \|\| livePending\)/,'блок смены вида во время живого диалога');
assert.match(app,/prev\.voiceShape/,'перенос voiceShape при пересборке');
for (const ru of ['цифровой свет','титановый андроид','естественный портрет','живые частицы','голограмма в энергетической сфере']) assert.ok(app.includes(ru),ru);
assert.ok(html.includes('id="avatarPick"')&&html.includes('id="avatarList"'));
assert.match(avatar,/destroy\(\) \{\s*if \(this\.dead\) return;/); assert.match(avatar,/m\.map !== GLOW/); assert.doesNotMatch(avatar,/GLOW\.dispose/);
console.log('avatar-looks tests ok');
