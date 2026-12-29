'use strict'
const venues=[
 {name:'Rod Laver Arena',city:'Melbourne',tour:'Australian Open',court:'#1277bd',outer:'#3ba5d5',wall:0x092a4d,seat:0x206297,trim:0x129bd3,sign:'AO',surface:'Dura',restitution:.772,friction:.55,grip:1.09,air:1.01},
 {name:'Philippe-Chatrier',city:'París',tour:'Roland-Garros',wall:0x123c32,seat:0xb67551,trim:0xdfc2a4,sign:'ROLAND-GARROS',surface:'Arcilla',restitution:.837,friction:.69,grip:.94,air:1},
 {name:'Centre Court',city:'Londres',tour:'Wimbledon',court:'#789739',outer:'#719439',wall:0x103e30,seat:0x234937,trim:0x614084,sign:'THE CHAMPIONSHIPS',surface:'Césped',restitution:.68,friction:.42,grip:.99,air:.98},
 {name:'Arthur Ashe Stadium',city:'Nueva York',tour:'US Open',court:'#2158ac',outer:'#368469',wall:0x0a285d,seat:0x173d73,trim:0x057ac7,sign:'US OPEN',surface:'Dura · Noche',restitution:.754,friction:.51,grip:1.1,air:1.03}
]
const venueId=Number(new URLSearchParams(location.search).get('pista'))-1
const courtId=venues[venueId]?venueId:0,venue=venues[courtId]
const grass=courtId===2,clayCourt=courtId===1,night=courtId===3
const profileNames=['Agresiva','Defensiva','Táctica','Saque y red']
let opponent=Number(new URLSearchParams(location.search).get('ia')??[0,1,3,2][courtId])
if(!profileNames[opponent])opponent=0
'use strict'
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,pi=Math.PI
let seed=2321
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,200)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(night?0x08162e:0xc1def0)
scene.fog=new T.FogExp2(night?0x0d1834:0xe9e6cd,night?.011:.0075)
function resize(){
 cam.aspect=innerWidth/innerHeight
 cam.fov=Math.max(40,2*Math.atan(.395/cam.aspect)*180/pi)
 cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(3250000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight)
}
onresize=resize;resize()
const hemi=new T.HemisphereLight(night?0xe1ebff:0xfffaff,night?0xacc2e0:0xe9d7cc,night?1.11:1.35)
scene.add(hemi)
const sun=new T.DirectionalLight(night?0xe3edff:0xfff1e2,night?1.54:2.47)
sun.position.set(clayCourt?-21:12,night?36:32,grass?-12:10);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:80})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00019;sun.shadow.normalBias=.013
scene.add(sun)
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),cyl=new T.CylinderGeometry(1,1,1,12),mats={}
function mesh(parent,geo,color,x=0,y=0,z=0,shadow=true){
 let mat=typeof color==='object'?color:(mats[color]??=new T.MeshStandardMaterial({color,roughness:.86}))
 let m=new T.Mesh(geo,mat)
 m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m
}
function box(p,c,x,y,z,w,h,d,s=true){let m=mesh(p,cube,c,x,y,z,s);m.scale.set(w,h,d);return m}
function oval(p,c,x,y,z,w,h=w,d=w){let m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m}
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const up=V(0,1,0)
function span(m,a,b,r){
 const d=b.clone().sub(a)
 m.position.copy(a).lerp(b,.5)
 m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(up,d.normalize())
 return m
}
function rod(p,c,a,b,r){return span(mesh(p,cyl,c),a,b,r)}
function texture(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 draw(cv.getContext('2d'),w,h)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex
}
const white=0xfffdf3,green=0x103c33,brass=0xc8ac68,black=0x171c20
const noiseField=new SimplexNoise('arcilla')
const grain=texture(512,512,(c,w,h)=>{
 let img=c.createImageData(w,h),a=img.data
 for(let i=0;i<a.length;i+=4){
 let v=186+rng()*62
 a[i]=v;a[i+1]=v*.96;a[i+2]=v*.9;a[i+3]=255
 }
 c.putImageData(img,0,0)
})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(9,15)
const clay=clayCourt&&texture(1536,2560,(c,w,h)=>{
 let img=c.createImageData(w,h),a=img.data
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=(i-w/2)/64,z=(j-h/2)/64,k=4*(j*w+i)
 let wear=Math.exp(-((Math.abs(z)-12.1)**2)*.32-x*x*.021)
 let n=noiseField.noise2D(x*.32,z*.43)*7+noiseField.noise2D(x*3,z*3)*4+noiseField.noise2D(x*15,z*15)*3+(rng()-.5)*29+wear*13
 n+=Math.sin(Math.floor((x+.08*Math.sin(z*.45))*1.15)*2)*3
 a[k]=194+n;a[k+1]=86+n;a[k+2]=51+n*.86;a[k+3]=255
 }
 c.putImageData(img,0,0)
 for(let i=0;i<5500;i++){
 let x=w/2+(rng()+rng()-1)*490,y=h/2+(rng()>.5?1:-1)*(760+(rng()+rng()-1)*192)
 c.save();c.translate(x,y);c.rotate(rng()*2-1)
 c.fillStyle=rng()<.5?'#70240e22':'#ffd8a624';c.fillRect(0,0,2+rng()*35,1+rng()*4);c.restore()
 }
 for(let i=0;i<80;i++){
 c.strokeStyle='#ffc09915';c.beginPath()
 c.moveTo(0,rng()*h);c.bezierCurveTo(w*.3,h*.45,w*.5,h*.47,w,rng()*h);c.stroke()
 }
})
const surf=clayCourt?clay:texture(1536,2560,(c,w,h)=>{
 c.fillStyle=venue.outer;c.fillRect(0,0,w,h)
 c.fillStyle=venue.court;c.fillRect(w/2-351,h/2-760.64,702,1521.28)
 const img=c.getImageData(0,0,w,h),pixels=img.data
 for(let y=0;y<h;y++){
 let z=(y-h/2)/64
 let wear=Math.exp(-((Math.abs(z)-11.96)**2)*1.95)
 for(let x=0;x<w;x++){
 let i=4*(x+y*w)
 let n=(rng()-.5)*(grass?34:11)
 if(grass){
 let a=x/64-12
 n+=noiseField.noise2D(x*.015,y*.006)*4+(Math.floor((z+12)/1.5)%2===0?6:-6)
 let fade=clamp(wear*Math.exp(-a*a*.035)*(rng()+.5)+.17*noiseField.noise2D(x*.026,y*.06),0,1)
 pixels[i]+=fade*82;pixels[i+1]-=fade*15;pixels[i+2]+=fade*16
 }
 pixels[i]+=n;pixels[i+1]+=n;pixels[i+2]+=n
 }
 }
 c.putImageData(img,0,0)
 if(!grass){
 c.textAlign='center';c.fillStyle='#f4f6f6'
 c.save();c.translate(w/2,326);c.scale(1,1.44)
 c.font=night?'italic 900 48px Arial':'bold 41px Arial'
 c.fillText(night?'NEW YORK':'M E L B O U R N E',0,0);c.restore()
 }
})
let floor=mesh(scene,new T.PlaneGeometry(24,40),new T.MeshStandardMaterial({map:surf,bumpMap:grain,bumpScale:clayCourt?.012:.003,roughness:1}),0,0,0,false);floor.rotation.x=-pi/2
const arena=group(scene)
function line(x,z,w,d){box(arena,white,x,.003,z,w,.006,d,false)}
for(let s of [-1,1]){
 line(s*4.09,0,.052,23.77);line(s*5.46,0,.052,23.77);line(0,s*11.845,10.97,.08)
 line(0,s*6.375,8.23,.05);line(0,s*11.745,.05,.15)
 rod(arena,green,V(s*6.4,0,0),V(s*6.4,1.11,0),.052)
 oval(arena,brass,s*6.4,1.114,0,.057,.028,.057)
 box(arena,green,s*6.4,.09,0,.165,.18,.165)
}
line(0,0,.05,12.8)
const netHeight=x=>.914+.156*(x/6.4)**2
const netMap=texture(64,64,c=>{
 c.fillStyle='#0c100f';c.fillRect(0,0,5,64);c.fillRect(0,0,64,5)
})
netMap.wrapS=netMap.wrapT=T.RepeatWrapping;netMap.repeat.set(252,20)
const netGeo=new T.PlaneGeometry(12.8,1,80,8),verts=netGeo.attributes.position
for(let i=0;i<verts.count;i++)verts.setY(i,.025+(verts.getY(i)+.5)*(netHeight(verts.getX(i))-.025))
const netMesh=mesh(scene,netGeo,new T.MeshBasicMaterial({map:netMap,side:T.DoubleSide,transparent:true,depthWrite:false}),0,0,0,false)
for(let i=0;i<40;i++){
 let x=-6.4+i*.32
 box(arena,white,x+.16,netHeight(x+.16)-.029,0,.322,.058,.025,false).rotation.z=(netHeight(x+.32)-netHeight(x))/.32
}
box(arena,white,0,.456,0,.049,.912,.036,false)
let ripple=0,impact=0
function flutter(dt){
 if(ripple<=0)return
 ripple=Math.max(0,ripple-dt)
 for(let i=0;i<verts.count;i++){
 let r=Math.abs(verts.getX(i)-impact)
 verts.setZ(i,.19*ripple*Math.sin(32*ripple+r*4)*Math.exp(-r*1.5)*Math.sin(pi*verts.getY(i)))
 }
 verts.needsUpdate=true
}
// Gradas, vallas de lona y vegetación. Se agrupan las piezas estáticas por geometría.
const fenceColor=venue.wall
function lettering(g,label,x,y,z,width,height,color='#fff',font='bold 108px Arial'){
 let tex=texture(1024,160,c=>{
 c.fillStyle=color;c.textAlign='center';c.font=font;let f=Math.min(3.5,938/c.measureText(label).width);c.translate(512,0);c.scale(f,1);c.translate(-512,0);c.fillText(label,512,118,985)
 })
 mesh(g,new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z,false)
}
function fence(x,z,len,rot){
 let g=group(arena,x,0,z);g.rotation.y=rot
 box(g,fenceColor,0,1.55,0,len,3.1,.18)
 let back=x===0
 for(let i=-len/2;i<=len/2;i+=2.5)box(g,fenceColor,i,1.53,.103,.032,3.09,.038)
 for(let y of [.12,3.06])box(g,fenceColor,0,y,0,len,.092,.27)
 if(!grass){
 const labels=[['KIA','AO','KIA'],['BNP PARIBAS','ROLAND-GARROS','BNP PARIBAS'],[],['Emirates','US OPEN','Emirates']][courtId]
 const sides=[['MELBOURNE','KIA','AO'],['Emirates','LACOSTE','BNP PARIBAS'],[],['CHASE','us open','CHASE']][courtId]
 for(let i=-1;i<=1;i++){
 let label=(back?labels:sides)[i+1]
 lettering(g,label,i*len*.33,1.58,.172,label.length<4?3.65:label.length>10?5.1:4.4,label.length<4?1.44:.84,'#f4f8ff',label.length<4?'italic 900 147px Arial':night?'italic bold 116px Georgia':'bold 110px Arial')
 }
 if(night)box(g,0x5093f4,0,2.92,.14,len,.04,.045)
 }else if(back){
 // Palco central y reloj del fondo sur.
 box(g,0x103423,0,3.53,-.28,10.7,.97,1.18)
 box(g,0x326447,0,4,.33,10.8,.106,.14)
 lettering(g,'W I M B L E D O N',0,3.56,.345,3.82,.44,'#f6e5ad','bold 112px Georgia')
 const dial=texture(256,256,c=>{
 c.fillStyle='#f7f0d5';c.beginPath();c.arc(128,128,121,0,2*pi);c.fill()
 c.translate(128,128);c.fillStyle='#183224'
 for(let i=0;i<12;i++){c.fillRect(-4,-110,8,18);c.rotate(pi/6)}
 c.rotate(-1.01);c.fillRect(-5,-67,10,70);c.rotate(2.04);c.fillRect(-3,-95,6,100)
 })
 mesh(g,new T.CircleGeometry(.513,48),new T.MeshBasicMaterial({map:dial,transparent:true}),-8.94,1.82,.16,false)
 lettering(g,'ROLEX',-8.94,1.02,.16,2.28,.36,'#eed497','bold 122px Georgia')
 }
 return g
}
fence(0,-18.9,22,0)
fence(0,18.9,22,pi)
const pebble=new T.IcosahedronGeometry(1,0),headGeo=new T.IcosahedronGeometry(1,1)
function blob(parent,geo,col,x,y,z,w,h,d){
 let a=mesh(parent,geo,col,x,y,z,false);a.scale.set(w,h,d);return a
}
const pick=arr=>arr[Math.floor(rng()*arr.length)]
function stand(x,z,rot,n,rows){
 let g=group(arena,x,0,z);g.rotation.y=rot
 for(let j=0;j<rows;j++){
 let y=3.15+j*.47,z=-j*.87
 box(g,clayCourt?0xb09e85:venue.wall,0,y,z,n*.62,.47,.89)
 box(g,0x635a51,0,y+.22,z+.43,n*.62,.055,.045)
 for(let k=0;k<n;k++){
 let x=(k-(n-1)/2)*.62
 if(grass&&rot===0&&j===0&&Math.abs(x)<5)continue
 if(k%14<=1)continue
 box(g,venue.seat,x,y+.63,z-.19,.51,.5,.12)
 if(rng()<.16)continue
 let top=pick([0xdedacc,0xfff9e6,0xb3c2be,0x4e7c93,0x162b3d,0xf7e4bd,0x995445,0xf5f4ec]),skin=pick([0xad704d,0xe6ae82,0xa86843,0xe4b08e,0x734338])
 let h=y+1.27+rng()*.13
 blob(g,headGeo,top,x,h-.37,z,.236,.344,.157)
 blob(g,headGeo,skin,x,h,z+.05,.113,.148,.121)
 blob(g,headGeo,pick([0x392b24,0x191616,0xf9f2df,0xb69a76]),x,h+.077,z+.03,.126,.095,.133)
 if(rng()<.23)blob(g,headGeo,white,x,h+.09,z+.05,.196,.047,.205)
 for(let t of [-1,1]){
 blob(g,pebble,skin,x+t*.22,h-.48,z+.065,.067,.196,.08)
 blob(g,pebble,0x354048,x+t*.102,h-.73,z+.17,.111,.164,.213)
 }
 }
 }
}
stand(0,-19.7,0,36,7);stand(0,21.16,pi,36,6)
for(let s of [-1,1]){
 fence(11*s,0,38,-s*pi/2);stand(11.65*s,0,-s*pi/2,62,7)
 for(let z of [-5.4,5.4]){
 let g=group(arena,8.75*s,0,z);g.rotation.y=-s*pi/2
 for(let a of [-1,1]){
 box(g,green,a*1.24,.27,0,.1,.54,.6)
 if(grass||clayCourt)box(g,green,a*1.24,1.42,-.36,.065,2.84,.065)
 }
 for(let j=0;j<5;j++)box(g,0xb68350,0,.51,j*.11-.22,3.2,.064,.09)
 for(let j=0;j<4;j++)box(g,0xb68350,0,.66+j*.118,-.29,3.2,.091,.05)
 if(!clayCourt&&!grass){
 for(let k=0;k<5;k++)box(g,venue.wall,(k-2)*.63,.882,-.21,.593,.62,.095)
 box(g,venue.wall,0,.564,0,3.23,.081,.58)
 box(g,venue.trim,0,.284,.276,3.14,.48,.031)
 lettering(g,night?'US OPEN':'AO',0,.292,.302,1.48,.345,'#fff','italic bold 132px Arial')
 }
 if(clayCourt||grass)for(let j=-7;j<=7;j++){
 let shade=grass?green:j%2?0xfff2d7:0x1a5548
 box(g,shade,j*.259,2.51,.06,.26,.044,1.85).rotation.x=.18
 box(g,shade,j*.259,2.254,.97,.26,.18,.037)
 }
 box(g,white,1.98,.28,0,.58,.56,.56);box(g,green,1.98,.56,0,.61,.08,.61)
 for(let j=0;j<3;j++)rod(g,0x8baeb2,V(-1+j*.13,.54,0),V(-1+j*.13,.81,0),.044)
 }
 if(grass||clayCourt)for(let z of [-16,-11,-1,1,11,16]){
 let x=s*9.94
 box(arena,0xa75f40,x,.28,z,.84,.56,1.5)
 for(let j=0;j<85;j++){
 let a=rng()-.5,b=rng()-.5
 blob(arena,pebble,pick([0x325329,0x688234,0x234124,0x567235,0xebeee1,grass?0x913ec1:0xc74d48]),x+a,.65+rng()*.36,z+b*1.5,.13,.145,.13)
 }
 }
}
// Silla del árbitro, escalera, dosel y recogepelotas.
for(let s of [-1,1]){
 box(arena,fenceColor,-7.99,.96,s*.47,1.08,1.92,.088)
 rod(arena,white,V(-7.56,.1,s*.48),V(-7.56,2.27,s*.48),.032)
 rod(arena,white,V(-8.55,.1,s*.48),V(-8.55,2.27,s*.48),.032)
}
box(arena,fenceColor,-8.43,1.03,0,.18,2.06,1.02)
box(arena,venue.trim,-7.91,1.87,0,1.03,.15,1.13)
for(let i=1;i<=6;i++)box(arena,white,-8.66,i*.255,0,.12,.056,.93)
for(let s of [-1,1]){
 rod(arena,green,V(-8.33,1.9,s*.43),V(-8.33,3.26,s*.43),.028)
 for(let end of [-1,1]){
 let aide=group(arena,s*(grass?7.35:9.29),0,17.99*end)
 aide.rotation.y=end>0?pi:0
 let uniform=grass?0x1e283b:night?0x629deb:clayCourt?0x243440:0x08b3eb
 blob(aide,headGeo,uniform,0,1.13,0,.226,.344,.145)
 blob(aide,headGeo,0xb77b4e,0,1.602,0,.108,.136,.111)
 blob(aide,headGeo,white,0,1.698,.016,.121,.079,.152)
 for(let k of [-1,1]){
 rod(aide,0xab7452,V(k*.1,.864,0),V(k*.19,.071,.086),.054)
 rod(aide,0x171e2b,V(k*.1,.91,0),V(k*.132,.61,0),.096)
 rod(aide,0xb77b4e,V(k*.179,1.28,0),V(k*.174,.93,.17),.046)
 oval(aide,white,k*.19,.066,.113,.075,.066,.145)
 }
 }
}
box(arena,grass?green:venue.trim,-7.94,3.28,0,1.59,.095,1.52)
blob(arena,headGeo,0x1f2c46,-7.99,2.23,0,.227,.387,.24)
blob(arena,headGeo,0xc38863,-7.91,2.731,0,.122,.155,.126)
if(night){
 for(let i=0;i<4;i++){
 let l=new T.DirectionalLight(0xc6dcff,.47)
 l.position.set(i%2?19:-19,24,i<2?-24:24);scene.add(l)
 }
}
let spectators=[]
function cheer(t,active){
 for(let o of spectators)o.position.y=Math.sin(t*3.9)*.008+(active?Math.abs(Math.sin(t*8))*.108:0)
}
if(window.architecture)window.architecture(scene,courtId)
if(window.environment)window.environment(scene,renderer,night)
function batch(root){
 let batches=new Map()
 root.updateMatrixWorld(true)
 root.traverse(m=>{
 if(!m.isMesh||m.material.map)return
 let key=m.geometry.id+'-'+m.castShadow
 if(!batches.has(key))batches.set(key,[])
 batches.get(key).push(m)
 })
 for(let list of batches.values()){
 if(list.length<3)continue
 let a=list[0],batch=new T.InstancedMesh(a.geometry,new T.MeshStandardMaterial({roughness:.93}),list.length)
 list.forEach((m,i)=>{batch.setMatrixAt(i,m.matrixWorld);batch.setColorAt(i,m.material.color);m.removeFromParent()})
 batch.castShadow=a.castShadow;batch.receiveShadow=true;scene.add(batch);if(a.geometry===headGeo)spectators.push(batch)
 }
}

for(let s of [-1,1]){
 let corner=group(arena,12.63*s,0,-20.4)
 corner.rotation.y=-s*pi/4
 box(corner,venue.wall,0,5.52,-1.6,9,5.3,.32)

 if(clayCourt)for(let z of [-12.38,12.38]){
 let x=8.6*s
 box(arena,green,x,.41,z,.92,.82,.62)
 for(let y of [.12,.7])box(arena,brass,x,y,z,.93,.03,.64)
 for(let j=0;j<95;j++){
 let r=rng()*.45,a=rng()*pi*2
 blob(arena,pebble,pick([0x254929,0x346231,0x457842]),x+Math.cos(a)*r,1.16+rng()*.58,z+Math.sin(a)*r,.21,.25,.21)
 }
 }
}
batch(arena)
// Público lejano en tiras de textura transparentes. Una sola llamada de dibujo.
function upperStands(){
 let atlas=texture(2048,512,c=>{
 let rand=()=>rng()
 function ellipse(x,y,w,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill()
 }
 for(let j=0;j<4;j++)for(let k=0;k<32;k++){
 const x=32+k*64,y=j*128+38+rand()*7
 const top=pick(['#b9b9b0','#28506d','#ece2d8','#eadbbc','#2e3344','#aa6855','#d7ded8','#777979','#b5a594','#dad1cc'])
 const skin=pick(['#af7355','#dda074','#b98563','#7b4a35','#f0bb98'])
 c.fillStyle='#'+venue.seat.toString(16).padStart(6,'0');c.fillRect(x-29,j*128+61,58,67)
 if(rand()<.105)continue
 ellipse(x,y+51,25,31,top)
 ellipse(x,y+2,13,18,skin);ellipse(x,y-10,14,10,pick(['#251c18','#292622','#66503c','#a9997d']))
 for(let s of [-1,1]){
 ellipse(x+s*22,y+48,6,18,skin);ellipse(x+s*18,y+33,9,14,top)
 ellipse(x+s*9,y+72,9,10,'#202734')
 }
 if(rand()<.19)ellipse(x,y-10,19,6,'#eae3d8')
 }
 })
 const power=[.74,.38,.59,.71][courtId],positions=[],uv=[],ids=[]
 let [ax,az,h]=[[16,25,6.1],[16,24,6],[16,24.5,6],[16,25,6.2]][courtId]
 const r=t=>Math.sign(t)*Math.pow(Math.abs(t),power)
 for(let [level,rows] of [[7,10],[8,9],[9,7],[8,7,10]][courtId].entries()){
 if(level)h+=2.6
 for(let j=0;j<rows;j++){
 let n=256
 for(let m=0;m<n;m++){
 if(m%21===0)continue
 let t=2*pi*m/n,s=2*pi*(m+1)/n
 let x=ax*r(Math.cos(t)),z=az*r(Math.sin(t)),u=ax*r(Math.cos(s)),v=az*r(Math.sin(s))
 let a=positions.length/3
 let count=clamp(Math.round(Math.hypot(x-u,z-v)/.61),1,26)
 let col=Math.floor(rng()*(32-count))/32,end=col+count/32,row=Math.floor(rng()*4)/4
 positions.push(x,h+.39,z,u,h+.39,v,x,h+1.57,z,u,h+1.57,v)
 uv.push(col,row+.003,end,row+.003,col,row+.247,end,row+.247)
 ids.push(a,a+1,a+2,a+2,a+1,a+3)
 }
 ax+=.78;az+=.78;h+=.49
 }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids)
 let people=mesh(scene,geo,new T.MeshBasicMaterial({map:atlas,alphaTest:.44,side:T.DoubleSide,color:night?0x9aaace:0xd7d3cd}),0,0,0,false)
 spectators.push(people)
}
upperStands()




