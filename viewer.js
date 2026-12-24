import values from './weights.json'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,1,1,22000),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.prepend(r.domElement);r.setPixelRatio(Math.min(devicePixelRatio,2));scene.background=new T.Color(0x20262e)
scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.18;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const c=new OrbitControls(cam,r.domElement);c.minDistance=250;c.maxDistance=3500;c.maxPolarAngle=Math.PI/2;c.enablePan=false
function group(name,parent=scene){let g=new T.Group;g.name=name;parent.add(g);return g}
let model=group('BRUTE 04 | chassis'),body=group('Folded tray',model),lid=group('Removable cover',model),p=body
function mat(color,metalness=.7,roughness=.36){return new T.MeshStandardMaterial({color,metalness,roughness})}
let gun=mat(0x414d59),edge=mat(0x76818b),steel=mat(0xc2ccd2,.85,.26),black=mat(0x111722,.5),rub=mat(0x14171b,.03,.83),lug=mat(0x22262a,.03,.69),orange=mat(0xff4c05,.38),red=mat(0xd70809,.16),gold=mat(0xffa000,.32),pcb=mat(0x11655b,.15)
function mesh(g,m,x,y,z){let n=new T.Mesh(g,m);n.position.set(x,y,z);n.castShadow=n.receiveShadow=true;p.add(n);return n}
function box(x,y,z,a,b,d,m,k=1){return mesh(k?new RoundedBoxGeometry(a,b,d,1,k):new T.BoxGeometry(a,b,d),m,x,y,z)}
function cyl(x,y,z,rad,h,m,axis='y',s=48){let n=mesh(new T.CylinderGeometry(rad,rad,h,s),m,x,y,z);if(axis==='x')n.rotation.z=Math.PI/2;if(axis==='z')n.rotation.x=Math.PI/2;return n}
function bolt(x,y,z,a='y'){cyl(x,y,z,2.5,1.4,steel,a,6);cyl(x,y+(a==='y'?.72:0),z+(a==='z'?.72:0),1.1,.3,black,a,6)}
const pi=Math.PI
box(0,10.75,5.5,160,1.5,191,edge)
const receiver=mat(0x52606b),aqua=mat(0x00cec2,0,.41),navy=mat(0x183549,0,.52),ice=mat(0xe5f4f5,0,.46)
const pattern=[[-55,18],[-55,30],[55,18],[55,30]]
function wall(width,lo,hi,z,thick,m,title){
let w=width/2,shape=new T.Shape();shape.moveTo(-w,lo);shape.lineTo(w,lo);shape.lineTo(w,hi);shape.lineTo(-w,hi);shape.closePath()
for(let [x,y] of pattern)cut(shape,x,y,2.25)
let n=mesh(new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false,curveSegments:36}),m,0,0,z)
n.name=title;return n}
wall(156,11.5,38,99,2,receiver,'Front wall | 110 × 12 hole spacing')
const fix=group('Four removable M4 connectors',model)
p=fix
for(let [x,y] of pattern){
cyl(x,y,101.9,2,10,steel,'z').name='M4 shank'
cyl(x,y,97.5,3.65,3,steel,'z',6).name='Tray-side hex head'
cyl(x,y,98.7,4.15,.6,black,'z')
}
p=body
function cut(shape,u,v,r){let hole=new T.Path();hole.absarc(u,v,r,0,Math.PI*2,true);shape.holes.push(hole)}
const back=new T.Shape();back.moveTo(-78,11.5);back.lineTo(78,11.5);back.lineTo(78,59);back.lineTo(-78,59);back.closePath();cut(back,0,40,4.25)
mesh(new T.ExtrudeGeometry(back,{depth:3,bevelEnabled:false}),edge,0,0,-90).name='Rear crossmember with eye bore'
const ramp=group('A • Removable ramp',model)
p=ramp
const ang=32*pi/180,cs=Math.cos(ang),sn=Math.sin(ang), h=z=>69+(58-z)*Math.tan(ang)
const lip=h(153)-3/cs, toe=153+3*sn, run=(toe-58)/cs
// Co-planar tread-free face with radiused shoulders around the front tyres.
function panel(x,z,width,len,thick,m,offset=0,rad=.3){
let n=box(x,h(z)+offset*cs,z+offset*sn,width,thick,len,m,rad)
n.rotation.x=ang;return n}
const wide=(102-58)/cs
let outline=new T.Shape()
outline.moveTo(-75,0);outline.lineTo(75,0);outline.quadraticCurveTo(80,0,80,5)
outline.lineTo(80,wide-4);outline.quadraticCurveTo(80,wide,84,wide)
outline.lineTo(113,wide);outline.quadraticCurveTo(117.4,wide,117.4,wide+5)
outline.lineTo(117.4,run-.7);outline.lineTo(-117.4,run-.7)
outline.lineTo(-117.4,wide+5);outline.quadraticCurveTo(-117.4,wide,-113,wide)
outline.lineTo(-84,wide);outline.quadraticCurveTo(-80,wide,-80,wide-4)
outline.lineTo(-80,5);outline.quadraticCurveTo(-80,0,-75,0);outline.closePath()
let plate=mesh(new T.ExtrudeGeometry(outline,{depth:1.8,bevelThickness:.6,bevelSize:.6,bevelSegments:5}),gun,0,69-.6*cs,58-.6*sn)
plate.rotation.x=pi/2+ang;plate.name='One-piece formed face • 3 mm'
box(0,lip,153,236,6,6,steel,2.99).name='Smooth R3 leading edge'
function cheek(x,points,thick,m,holes=[]){
let shape=new T.Shape();shape.moveTo(...points[0]);for(let pt of points.slice(1))shape.lineTo(...pt);shape.closePath()
for(let a of holes)cut(shape,...a);let rib=mesh(new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelSegments:3,bevelSize:.28,bevelThickness:.25}),m,x+thick/2,0,0)
rib.rotation.y=-pi/2;return rib}
for(let s of [-1,1]){
p=ramp
panel(75*s,106,2.2,104,.12,steel,.1)
panel(66*s,106,7,104,.14,orange,.11)
panel(56*s,106,3,104,.14,black,.11)
panel(111*s,128,5,46,.12,orange,.1)
for(let j=0;j<3;j++)panel((84+j*7.5)*s,128,3.7,32,.14,black,.1).rotateY(-s*.26)
for(let j=0;j<3;j++)panel(21*s,105+j*14,45,5,.12,j===0?orange:edge,.12).rotateY(s*.4)
for(let x of [69,113])cheek(s*x,[[103.6,10],[103.6,h(104)-3.2],[146,10]],2,gun)
p=body
cheek(79*s,[[-90,11.5],[-90,59],[57,59],[57,h(57)-4],[101,h(101)-4],[101,11.5]],1.5,gun,[[57,34,6],[-45,34,6],...(s===1?[[6,42,8.1]]:[])])
box(s*73.25,58.25,-16.5,10.5,1.5,145,edge,.4).name='Cover flange'
for(const z of [57,-45]){
mesh(new T.TorusGeometry(7.6,.8,10,48),edge,s*80,34,z).rotation.y=Math.PI/2
}
for(const z of [-66,-19,32,77])cyl(80.2*s,18,z,2,1.2,steel,'x',6)
}
p=body
mesh(new T.TorusGeometry(11.25,1.35,12,64),gold,80.1,42,6).rotation.y=Math.PI/2
mesh(new T.TorusGeometry(8.8,.6,10,64),black,80.2,42,6).rotation.y=Math.PI/2
// A viewer-only mock-up, separate from the chassis export.
let preview=group('Stop location preview');p=preview
cyl(92,42,6,12.6,24,gun,'x');cyl(105,42,6,14,3,gold,'x')
cyl(109,42,6,7,6,black,'x');cyl(115,42,6,11,8,red,'x');cyl(119.5,42,6,10,1,red,'x')
preview.visible=false
p=ramp
for(let j of [-1,1]){
panel(-13+8*j,80,4,26,.14,steel,.16)
panel(-13,80+j*9.4,14,4,.14,steel,.16)
}
panel(20,80,4,26,.14,steel,.16)
panel(12,82,17,4,.14,steel,.16)
panel(6,75.7,4,16,.14,steel,.16)
p=body
const eye=group('Tug only | removable closed eye',model);p=eye
mesh(new T.TorusGeometry(6,.95,12,48),gun,0,40,-90.15)
cyl(0,40,-94,4,21,steel,'z')
mesh(new T.TorusGeometry(16,4,16,64),steel,0,40,-120).rotation.x=pi/2
box(0,40,-85.5,40,30,3,steel);cyl(0,40,-81,8,7,gun,'z',6)
p=lid
box(0,68.25,-17,160,1.5,146,gun,.65).name='1.5 mm cover'
for(let s of [-1,1])box(s*79.25,63.25,-17,1.5,8.5,146,edge,.6)
box(0,63.25,-89.25,157,8.5,1.5,edge,.6)
box(0,63.25,55.25,157,8.5,1.5,gun,.6)
for(let s of [-1,1]){
box(66*s,69.1,-16,7,.28,140,orange)
box(56*s,69.1,-16,3,.28,140,black)
for(let z of [-78,-16,46])bolt(74*s,69,z)
for(let j=0;j<4;j++)box(40*s,69.12,-68+j*13,15,.3,4,black).rotation.y=s*.24
}
for(let s of [-1,1])for(let j=0;j<3;j++)box(34*s,69.15,6+j*11,27,.3,4,black).rotation.y=s*.24
const soccer=group('B • Curved ball guide',model)
for(let g of [ramp,soccer]){
p=g
wall(g===ramp?230:158,11.5,35.8,101,3,g===ramp?edge:navy,'Attachment flange • Ø4.5 through')
for(let [x,y] of pattern){
const hex=new T.Shape()
for(let a=0;a<6;a++){let u=3.9*Math.cos(a*pi/3),v=3.9*Math.sin(a*pi/3);if(a===0)hex.moveTo(u,v);else hex.lineTo(u,v)}
hex.closePath();cut(hex,0,0,2)
mesh(new T.ExtrudeGeometry(hex,{depth:3.2,bevelEnabled:false}),g===ramp?steel:navy,x,y,104).name='Retained threaded insert • M4'
}}
p=soccer
box(0,37.6,102.4,154,4.4,2.6,navy,.3).name='Flange to hood return'
panel(0,79.5,158,50.4,2.6,ice,-1.3,1.1).name='Sloped tray closure'
for(let s of [-1,1]){
panel(s*66,79.5,7,48,.3,aqua,.15)
panel(s*55,79.5,3,48,.3,navy,.15)
box(s*33,24,110,12,22,12,navy,1.8).name='Guide bridge'
box(s*69,24,117,9,22,26,navy,1.8)
}
for(let i=-2;i<3;i++)panel(i*9,80,4,20,.26,navy,.17).rotateY(.35)
function arcPlate(low,height,front,back,m){
const path=new T.Shape()
function edgeAt(x){return 118+29*(x/105)**2}
path.moveTo(-105,edgeAt(-105)+front)
for(let x=-103;x<=105;x+=2)path.lineTo(x,edgeAt(x)+front)
for(let x=105;x>=-105;x-=2)path.lineTo(x,edgeAt(x)-back)
path.closePath()
let n=mesh(new T.ExtrudeGeometry(path,{depth:height,bevelSize:1.1,bevelThickness:1.1,bevelSegments:4}),m,0,low+height,0)
n.rotation.x=pi/2;n.name='Shallow open ball guide';return n
}
arcPlate(9,39,0,8,navy)
arcPlate(20,16,2,-.2,aqua)
for(let s of [-1,1]){
cyl(s*105,28.5,143,6.2,40,ice)
cyl(s*105,28,143,6.55,17,aqua)
}
p=scene
let ground=mesh(new T.PlaneGeometry(15000,15000),mat(0x222933,.06,.94),0,0,0);ground.rotation.x=-pi/2;ground.castShadow=false
let key=new T.DirectionalLight(0xfff2d9,2.7);key.position.set(240,480,180);scene.add(key);key.castShadow=true;Object.assign(key.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:1,far:1100});key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.32
let fill=new T.DirectionalLight(0xb9daff,3);fill.position.set(-250,180,-190);scene.add(fill)
let ortho=false,part='ramp',position=0,hasEye=false,angle=0
function draw(){if(!ortho){r.render(scene,cam);return}
const k=Math.max(118,182/cam.aspect)*c.getDistance()/650
let oc=new T.OrthographicCamera(-k*cam.aspect,k*cam.aspect,k,-k,1,22000)
oc.position.copy(cam.position);oc.lookAt(c.target);if(ortho===3)oc.rotateZ(Math.PI/2);ground.visible=false;r.render(scene,oc);ground.visible=true}
function size(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight);draw()}
function view(i){angle=i;ortho=i>2?i:0;lid.visible=i!==2;let extra=position===1?1:0;c.target.set(0,43,extra?52:0);cam.position.set(...[[440,290,423],[-295,297,-512],[222,580,-295],[0,830,.02],[650,43,0],[0,43,650]][i]).sub(new T.Vector3(0,43,0)).multiplyScalar((1+.20*extra)*Math.max(1,(i>2?0.84:1.12)/cam.aspect)).add(c.target);c.update();draw();document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',i===j))}
onresize=()=>{size();view(angle)};size();c.addEventListener('change',draw);document.querySelectorAll('nav button').forEach((b,j)=>b.onclick=()=>view(j));view(0)

const $=id=>document.getElementById(id)
const materials=new Map([[gun,ice],[edge,mat(0x88a6b5,0,.46)],[orange,aqua],[steel,navy],[black,navy],[receiver,navy],[gold,mat(0xffbf00,0,.45)]])
for(let g of [body,lid,fix])g.traverse(n=>{if(n.isMesh)n.baseMaterial=n.material})
function dims(nodes){let bounds=new T.Box3;for(let n of nodes)bounds.expandByObject(n,true);return bounds.getSize(new T.Vector3()).toArray()}
const dialog=$('weightPanel')
$('mass').onclick=()=>dialog.showModal()
$('closeWeight').onclick=()=>dialog.close()
function showWeight(ball){
$('mass').hidden=ball
if(ball)return
let sums=values.Tug.sums
let rows=[['Tray and mounting flanges','Tray'],['Cover','Cover']]
if(position!==2)rows.push(['Ramp and steel lip','Ramp'],['Ramp hardware','Connectors'])
if(hasEye)rows.push(['Tow eye and backing plate','Eye'])
const grams=rows.reduce((total,[,key])=>total+sums[key].grams,0)
$('mass').textContent='Est. '+Math.round(grams)+' g / 1,500 g  ·  Details'
$('numbers').innerHTML=rows.map(([label,key])=>'<div><span>'+label+'</span><b>'+sums[key].grams.toFixed(1)+' g</b></div>').join('')
$('total').textContent=Math.round(grams)+' g'
$('bar').style.width=(grams/15)+'%'
$('space').textContent=Math.floor(1500-grams)+' g below your target'
}
function update(){
const ball=part==='soccer',front=ball?soccer:ramp
showWeight(ball);ramp.visible=!ball&&position!==2;soccer.visible=ball&&position!==2
eye.visible=hasEye&&!ball;fix.visible=position!==2
front.position.z=position===1?100:0
fix.position.z=position===1?-27:0
for(let g of [body,lid,fix])g.traverse(n=>{if(n.isMesh)n.material=(ball&&materials.get(n.baseMaterial))||n.baseMaterial})
$('mode').disabled=ball;$('mode').textContent=eye.visible?'Remove eye':'Fit eye'
$('mode').hidden=ball
$('stop').textContent=preview.visible?'Hide button':'Show button'
$('material').textContent=ball?'POLYMER CHASSIS  /  SOCCER':'METAL CHASSIS  /  '+(hasEye?'TUG OF WAR':'ROBO WAR')
$('note').textContent=position===1?'Separated view · four connectors':position===2?'Front removed · 110 × 12 mm hole pattern':ball?'Open ball guide · non-metallic concept':'32° ramp · removable front'
for(let key of ['soccer','ramp'])$(key).classList.toggle('active',part===key)
document.querySelectorAll('section button').forEach((el,i)=>el.classList.toggle('active',position===i))
let nd=[body,lid,...(eye.visible?[eye]:[]),...(position===2?[]:[front])]
let shift=front.position.z;front.position.z=0
let [w,h,l]=dims(nd);front.position.z=shift
$('dims').textContent=[l,w,h].map(v=>Math.round(v*10)/10).join(' × ')+' mm'+(position===1?' assembled':'')
view(angle)
}
for(let id of ['ramp','soccer'])$(id).onclick=()=>{part=id;update()}
document.querySelectorAll('section button').forEach((el,i)=>el.onclick=()=>{position=i;update()})
$('mode').onclick=()=>{hasEye=!hasEye;update()}
$('stop').onclick=()=>{preview.visible=!preview.visible;angle=4;update()}
update()
window.exportFile=async key=>{
part=key.startsWith('Soccer')?'soccer':'ramp';hasEye=key==='Tug';position=0;angle=0;update()
const pieces={Tug:[body,lid,eye,fix,ramp],War:[body,lid,fix,ramp],Soccer:[body,lid,fix,soccer],Ramp:[ramp],SoccerGuide:[soccer],Base:[body,lid],Eye:[eye],Fasteners:[fix]}[key]
let copy=new T.Group;copy.name=key;for(let node of pieces){const clone=node.clone();clone.visible=true;copy.add(clone)}
copy.scale.setScalar(.001)
let buf=await new GLTFExporter().parseAsync(copy,{binary:true});let data=await new Promise(res=>{let f=new FileReader();f.onload=()=>res(f.result);f.readAsDataURL(new Blob([buf]))});return [dims(pieces),data.split(',')[1]]
}
