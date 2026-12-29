// Superficies por secciones elípticas. El perfil define altura, anchura,
// profundidad y desplazamiento longitudinal de cada sección.
function loft(g,material,sections,fold=0){
 const vertices=[],indices=[],n=32
 for(let i=0;i<sections.length;i++){
 const [y,w,d=w,z=0]=sections[i]
 for(let j=0;j<n;j++){
 let t=j*2*pi/n,r=1+fold*(Math.sin(7*t+6*y)+.45*Math.sin(12*t-5*y))
 vertices.push(w*Math.sin(t)*r,y,z+d*Math.cos(t)*r)
 let k=i*n+j,l=i*n+(j+1)%n
 if(i)indices.push(k-n,l-n,k,l-n,l,k)
 }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals()
 return mesh(g,geo,material)
}
function muscle(g,col,profile){
 return loft(g,col,profile.map(([t,w,d,z])=>[t-.5,w,d,z]))
}
function bend(a,b,l1,l2,pole){
 let axis=b.clone().sub(a),len=Math.max(axis.length(),.001)
 axis.normalize()
 let root=clamp((len*len+l1*l1-l2*l2)/(2*len),0,l1)
 let normal=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 return a.clone().addScaledVector(axis,root).addScaledVector(normal,Math.sqrt(Math.max(0,l1*l1-root*root)))
}
function stitch(g,c,points,r){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(t=>V(...t))),16,r,6,false),c)
}
function athlete(side,shirt,shorts,skin,hair){
 const g=group(scene),chest=group(g),pelvis=group(g),limbs=[]
 const accent=grass?0xe3dfcd:side===1?0x66ddfb:0xffbb55,trim=grass?0xc4cec9:side===1?0x082c52:0x992d22
 g.rotation.y=side>0?0:pi
 const cloth=new T.MeshStandardMaterial({color:shirt,roughness:.91})
 const fabric=loft(chest,cloth,[[-.048,.175,.133],[.004,.185,.139],[.022,.175,.128],[.044,.18,.13],[.084,.164,.123],[.11,.169,.12],[.156,.156,.115],[.207,.164,.119],[.295,.185,.133],[.369,.208,.145,-.007],[.423,.225,.134],[.455,.222,.119],[.486,.18,.103],[.519,.094,.085],[.52,0,0]],.017)
 const pos=fabric.geometry.attributes.position,colors=[]
 const stripe=new T.Color(trim),base=new T.Color(shirt),edge=new T.Color(accent)
 for(let i=0;i<pos.count;i++){
 const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i)
 let c=base.clone().lerp(stripe,clamp((.32-y)*1.65,0,.55))
 if(x>.14&&Math.abs(z)<.082&&y<.42)c.lerp(stripe,.87)
 if(y>.418)c.lerp(stripe,.8)
 if(y>.35&&y<.40&&z>.075)c.lerp(edge,.54)
 colors.push(c.r,c.g,c.b)
 }
 cloth.color.set(0xffffff);cloth.vertexColors=true
 fabric.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 loft(pelvis,shorts,[[-.128,.143,.095],[-.09,.183,.129],[-.04,.19,.139],[.036,.169,.123],[.039,0,0]],.012)
 loft(pelvis,trim,[[.005,.182,.138],[.034,.177,.132]])
 loft(chest,skin,[[.45,.094,.09],[.54,.071,.074],[.64,.061,.068,-.025]])
 loft(chest,trim,[[.495,.13,.099],[.523,.091,.089],[.532,.084,.082]])
 loft(chest,accent,[[.518,.103,.092],[.525,.095,.091]])
 const head=group(chest,0,.704,-.033)
 loft(head,skin,[[-.126,.015,.024,-.052],[-.119,.045,.058,-.046],[-.089,.074,.088,-.02],[-.045,.092,.105,-.006],[-.018,.098,.109], [.015,.097,.109],[.04,.101,.113],[.084,.093,.102],[.124,.061,.068],[.138,0,0]])
 oval(head,skin,0,-.021,-.109,.016,.029,.022)
 const mouth=oval(head,0x814334,0,-.069,-.109,.029,.004,.004)
 oval(head,hair,0,.066,.018,.103,.081,.102)
 oval(head,hair,0,.002,.057,.098,.086,.067)
 for(let s of [-1,1]){
 oval(head,skin,.096*s,-.017,.004,.015,.033,.022)
 oval(head,white,.042*s,.001,-.099,.02,.007,.008)
 oval(head,0x261918,.041*s,.001,-.105,.008,.008,.006)
 oval(head,hair,.043*s,.019,-.102,.026,.006,.005).rotation.z=.1*s
 oval(head,hair,s*.094,.029,.025,.011,.042,.038)
 }
 if(side>0){
 loft(head,white,[[.038,.117,.142],[.087,.116,.147],[.137,.092,.114],[.162,.053,.069],[.171,0,0]])
 oval(head,trim,0,.045,-.124,.107,.012,.098)
 oval(head,white,0,.051,-.124,.108,.011,.098)
 box(head,0x24364c,0,.066,.144,.066,.021,.006)
 oval(head,white,0,.171,0,.012,.007,.012)
 }else{
 for(let i=0;i<35;i++){
 let t=i*2.4,r=Math.sqrt(i/36)
 oval(head,hair,.082*Math.cos(t)*r,.151-.062*r*r,.01+.087*Math.sin(t)*r,.031,.031,.034)
 }
 loft(head,white,[[.032,.109,.13,.008],[.051,.113,.134,.008],[.079,.111,.128,.008]])
 }
 for(let s of [-1,1]){
 stitch(chest,accent,[[.085*s,.515,.046],[.154*s,.491,.071],[.21*s,.458,.062]],.006)
 const shoe=group(g)
 loft(shoe,0xb69b80,[[0,.065,.143,-.056],[.024,.071,.157,-.055],[.036,.07,.153,-.055]])
 loft(shoe,white,[[.022,.072,.155,-.055],[.051,.071,.154,-.055],[.074,.066,.137,-.043],[.094,.065,.099,-.012],[.123,.059,.072,.014],[.129,.05,.061,.009]])
 for(let j of [-1,1]){
 stitch(shoe,shirt,[[j*.052,.04,-.139],[j*.071,.063,-.071],[j*.062,.083,.027],[j*.04,.09,.067]],.008)
 }
 for(let k=0;k<4;k++)box(shoe,white,0,.114-k*.008,-.045-k*.022,.072,.009,.009)
 let sock=muscle(g,white,[[0,.056],[.08,.06],[.55,.049],[1.1,.046]])
 let pant=loft(g,shorts,[[-.52,.074,.086],[-.29,.117,.124],[.17,.126,.131],[.46,.12,.123],[.51,.119,.122],[.516,.094,.1]],.025)
 loft(pant,side===1?0x326198:0xdbd8c8,[[.423,.123,.126],[.46,.122,.125]],.022)
 const sleeve=muscle(g,shirt,[[0,.083],[.26,.09],[.59,.081],[1,.078]])
 loft(sleeve,trim,[[.364,.08],[.5,.08]])
 loft(sleeve,accent,[[.35,.081],[.39,.081]])
 const hand=group(g)
 oval(hand,skin,0,.019,0,.042,.052,.032)
 for(let f=0;f<4;f++){
 let length=(s<0?.044:.027)-Math.abs(f-1.4)*.003
 oval(hand,skin,(f-1.5)*.018,-.027,0,.011,length,.014).rotation.x=s>0?-.7:-.18
 }
 oval(hand,skin,-s*.036,.006,-.014,.017,.037,.018).rotation.z=-s*.48
 limbs.push({s,shoe,pant,sock,hand,sleeve,
 thigh:muscle(g,skin,[[.405,.088],[.51,.099],[.61,.094],[.81,.078],[1,.064]]),
 knee:oval(g,skin,0,0,0,.065,.069,.069),
 calf:muscle(g,skin,[[0,.064],[.18,.074],[.31,.079],[.46,.066],[.76,.045],[1,.035]]),
 upper:muscle(g,skin,[[0,.071],[.28,.074],[.56,.069],[.84,.049],[1,.044]]),
 shoulder:oval(g,shirt,0,0,0,.083,.083,.089),
 fore:muscle(g,skin,[[0,.045],[.18,.059],[.35,.057],[.67,.043],[1,.032]]),
 elbow:oval(g,skin,0,0,0,.047),band:muscle(g,side===1?white:trim,[[0,.045],[.1,.046],[1,.043]])})
 }
 const racket=group(g),paint=side>0?0xd9fa36:0xee4928
 rod(racket,0xe4e1cc,V(0,-.054,0),V(0,.159,0),.018)
 for(let i=0;i<8;i++)rod(racket,0x949181,V(0,i*.021-.03,0),V(0,i*.021-.028,0),.0185)
 for(let s of [-1,1])rod(racket,black,V(0,.14,0),V(s*.085,.343,0),.012)
 const frame=mesh(racket,new T.TorusGeometry(.135,.011,8,48),black,0,.481,0)
 frame.scale.y=1.31
 mesh(racket,new T.TorusGeometry(.135,.012,8,30,pi),paint,0,.481,0).scale.y=1.31
 const strings=texture(128,128,c=>{
 c.fillStyle='#e2e0ca'
 for(let i=0;i<128;i+=8){c.fillRect(i,0,1.65,128);c.fillRect(0,i,128,1.65)}
 })
 mesh(racket,new T.CircleGeometry(.134,48),new T.MeshBasicMaterial({map:strings,transparent:true,side:T.DoubleSide}),0,.481,0,false).scale.y=1.31
 return {g,chest,pelvis,head,mouth,limbs,racket,p:g.position,side,vel:V(),phase:0,energy:1,anim:null,slide:0}
}
const human=athlete(1,grass?0xf8f7ee:0x126bcc,grass?white:0x13243a,0xd39167,0x35261e)
const ai=athlete(-1,grass?0xf3f0df:0xe04929,0xfff7e7,0x985a37,0x231816)
const ease=t=>(1-Math.cos(pi*clamp(t,0,1)))/2
const stringOffset=.481
// Cada pie conserva su apoyo en el mundo hasta el despegue.
function resetFeet(a){
 for(let l of a.limbs){
 l.foot=V(.245*l.s,.096,.063*l.s)
 l.path=null
 }
 a.nextFoot=0;a.split=0;a.lean=V();a.coil=0
}
function footwork(a,dt){
 let speed=a.vel.length(),fast=clamp(speed/7,0,1),u=a.vel.clone().multiplyScalar(a.side)
 let running=speed>.42
 a.phase=(a.phase+dt*clamp(speed/4.6,0,2.14))%1
 a.lean.lerp(u,1-Math.exp(-17*dt))
 a.split=Math.max(0,a.split-dt)
 // Preparación lateral al leer la trayectoria, sin disparar un golpe automático.
 let anticip=0
 if(mode==='play'&&receiver===a&&!a.anim){
 let eta=(a.p.z-p.z)/v.z
 if(eta>.008&&eta<.54){
 let side=(p.x+v.x*eta-a.p.x)*a.side
 anticip=Math.tanh(side*3)*ease((.54-eta)/.268)
 }
 }
 if(a===human&&charging)anticip=clamp(anticip*1.5,-1.4,1.4)
 a.coil=lerp(a.coil,anticip,1-Math.exp(-16*dt))
 let travel=u.clone().multiplyScalar(dt)
 a.nextFoot-=dt
 for(let l of a.limbs){
 l.foot.sub(travel)
 let path=l.path
 if(path){
 path.t+=dt;path.from.sub(travel)
 let t=Math.min(1,path.t/path.duration)
 let goal=V(l.s*(.242-.071*fast),.096,l.s*.057)
 goal.addScaledVector(u,.047)
 goal.x=l.s*Math.max(.067,goal.x*l.s)
 l.foot.copy(path.from).lerp(goal,ease(t))
 l.foot.y+=Math.sin(pi*t)*(.058+.174*fast)
 l.foot.x=l.s*Math.max(.055,l.s*l.foot.x)
 if(t>=1){
 l.path=null
 if(speed>2.1){
 sound('step',a.p.x,a.p.z,.55)
 scuff(V(a.p.x+l.foot.x*a.side,0,a.p.z+l.foot.z*a.side),a.vel,3)
 }
 }
 }
 }
 if(a.nextFoot>0)return
 let best=null,cost=running?.038:.105
 for(let l of a.limbs){
 if(l.path)continue
 let desired=V(.245*l.s,.096,.057*l.s).addScaledVector(u,.055)
 let d=l.foot.distanceTo(desired)
 if(d>cost){cost=d;best=l}
 }
 if(best){
 let period=lerp(.151,.099,fast)
 best.path={t:0,duration:period*1.08,from:best.foot.clone()}
 a.nextFoot=period
 }
}
function pose(a,clock){
 const {chest,pelvis,head,side,limbs,racket,anim}=a
 a.mouth.scale.y=.004+.011*clamp((a.expression||0)*4,0,1)
 const vel=a.lean,run=clamp(vel.length()/6,0,1)
 const cycle=a.phase*gait.length,index=Math.floor(cycle)
 const sample=k=>lerp(gait[index][k],gait[(index+1)%gait.length][k],cycle-index)
 const sprint=run*(anim?0:1)
 const serving=mode==='toss'&&a===server&&!anim
 const toss=serving?clamp(timer/.72,0,1):0
 const hit=anim?anim.time:0,sw=anim?anim.sw:1
 const cut=anim&&(anim.code==='KeyK'||anim.code==='KeyI')
 const overhead=anim&&anim.high,volley=anim&&anim.volley&&!overhead
 let windup=anim?ease(1+hit/Math.max(.041,anim.lead||.17)):0
 let weight=anim?(1-ease((hit-.175)/.325))*ease((hit+.27)/.185):0
 let strike=anim?1-Math.sin(pi*.5*clamp(-hit/(volley?.092:.145),0,1)):0
 let finish=anim?Math.sin(.5*pi*clamp(hit/(volley?.148:.242),0,1)):0
 let low=anim?clamp((1.02-anim.target.y)/.8,0,1):0
 let reach=anim?clamp((Math.abs(anim.target.x)-.68)/.59,0,1):0
 let jump=overhead?clamp((anim.target.y-2.27)*.5,0,.19):0
 let lift=serving?.185*ease((toss-.7)/.3):jump*(1-ease(hit/.215))*strike
 let split=.044*Math.sin(pi*clamp(a.split/.23,0,1))
 let step=Math.max(...limbs.map(l=>l.foot.y-.096))
 let h=.876+(.009+.018*(1-a.energy))*Math.sin(clock*(3+4*(1-a.energy)))+.16*step-.027*run+lift+split
 h+=sprint*(sample(0)-.5)*.062
h-=weight*(low*.208+.057*(1-strike)+reach*.041)
 h+=overhead?.064*weight*strike:0
 if(serving)h+=.064*ease((toss-.7)/.3)-.117*Math.sin(pi*toss)
 // Rotación de caderas anterior al giro de hombros.
 let turn=sw*lerp(-.99,.22,strike)+sw*.93*finish
 if(sw<0)turn=lerp(1.09,.75,strike)-1.27*finish
 if(overhead)turn=lerp(-1.08,.21,strike)+finish
 if(volley)turn*=.53
 let yaw=lerp(-vel.x*.121-.51*a.coil,turn,weight)
 if(serving)yaw=-1.03*ease(toss/.58)+1.24*ease((toss-.71)/.29)
 let lean=weight*sw*(.092+reach*.19+low*.063)
 let forward=-.18+vel.z*.026
 forward=lerp(forward,overhead?.025:-.213-low*.39,weight)
 if(serving)forward=lerp(-.18,.025,ease(toss/.72))
 pelvis.position.set(lean*.35,h,0)
 pelvis.rotation.y=yaw*.49-(sample(5)-.5)*sprint*.31
 pelvis.updateMatrix()
 chest.position.set(lean*.35,h,-.05*weight)
 chest.rotation.set(forward,yaw+(sample(5)-.5)*sprint*.29,-lean-.027*vel.x*(1-weight),'ZXY')
 head.rotation.set(-forward-.105-clamp((p.y-1.15)*.25,-.33,.45),-yaw*.83+clamp((a.p.x-p.x)*side*.16,-.61,.61),lean)
 chest.updateMatrix()
 let grip=V(.115,1.053,-.478),dir=V(.45,.826,-.31).normalize()
 let normal=V(0,0,-1)
 grip.y+=(sample(4)-.5)*sprint*.224
 grip.add(V(.166*run+.38*a.coil,.078*run+.11*Math.abs(a.coil),.17*run+.32*Math.abs(a.coil)))
 dir.x+=a.coil*.62
 if(serving){
 let load=ease(toss/.67),release=ease((toss-.735)/.265)
 grip.lerp(V(.368,1.57,.19),load)
 dir.lerp(V(.75,.17,.48),load)
 grip.lerp(V(.246,2.159,-.355),release)
 dir.lerp(V(0,1,0),release)
 }
 if(anim&&weight>0){
 let contact=anim.target.clone()
 // La cara de la raqueta está a un radio del centro de la pelota.
 normal.set(anim.angle||0,overhead?-.12:cut?.235:anim.code==='KeyL'?.26:anim.code==='KeyJ'?-.108:.014,-1).normalize()
 let center=contact.addScaledVector(normal,-R)
 let shoulder=V(.193,.427,0).applyMatrix4(chest.matrix)
 let toCenter=center.clone().sub(shoulder)
 let long=toCenter.clone().addScaledVector(normal,-toCenter.dot(normal))
 let preferred=overhead?V(.08,1,0):V(sw,clamp((center.y-1.14)*.86,-.96,.72),0)
 preferred.addScaledVector(normal,-preferred.dot(normal)).normalize()
 if(long.lengthSq()<.007)long.copy(preferred)
 long.normalize()
 if(toCenter.length()<.84)long.lerp(preferred,.71).normalize()
 if(long.lengthSq()<.98)long.copy(preferred)
 let hand=center.clone().addScaledVector(long,-stringOffset-(anim.offY||0))
 hand.addScaledVector(V().crossVectors(long,normal).normalize(),-(anim.offX||0))
 let pre=1-strike
 let start=overhead?V(.34,1.61,.17):V(sw*(volley?.39:.52),cut?1.48:.92-low*.29,volley?-.22:.128)
 let end=overhead?V(-.32,1.025,-.372):cut?V(sw*.47,.88,-.533):V(-sw*.362,1.54,-.295)
 if(volley)end=V(sw*.31,1.11,-.615)
 let startDir=overhead?V(.62,-.36,.68):V(sw*.84,cut?.6:-.34,.61)
 let endDir=overhead?V(-.82,-.62,.07):V(-sw*.783,cut?-.41:.57,.283)
 if(volley)endDir=V(sw*.76,.43,-.4)
 hand.lerp(start,pre).lerp(end,finish)
 long.lerp(startDir,pre).lerp(endDir,finish)
 let influence=hit<0?Math.min(1,windup*2.6):weight
 grip.lerp(hand,influence);dir.lerp(long,influence)
 }
 for(let l of limbs){
 const s=l.s
 let hip=V(.098*s,-.047,0).applyMatrix4(pelvis.matrix)
 let foot=l.foot.clone()
 foot.y+=lift+split+sprint*sample(s<0?1:2)*.083*clamp((foot.y-.096)*11,0,1)
 let knee=bend(hip,foot,.445,.431,V(s*.44-vel.x*.1,0,-1))
 l.shadow.position.set(foot.x,.013,foot.z-.045);l.shadow.material.opacity=clamp(1.18-foot.y*4,0,1)
 l.shoe.position.copy(foot);l.shoe.position.y-=.095
 l.shoe.rotation.y=-s*.225-.135*vel.x
 l.shoe.rotation.x=-Math.min(.56,(l.foot.y-.096)*2)
 span(l.thigh,hip,knee,1);span(l.pant,hip.clone().add(V(0,.062,0)),hip.clone().lerp(knee,.549),1)
 l.knee.position.copy(knee);span(l.calf,knee,foot,1);span(l.sock,knee.clone().lerp(foot,.515),foot,1)
 let shoulder=V(.193*s,.427,0).applyMatrix4(chest.matrix)
 let hand=s>0?grip:V(-.05,1.167,-.464)
 if(s<0){
 hand.lerp(V(-.39,1.037+(sample(3)-.5)*.37,-.17+limbs[1].foot.z*.48),run*.83)
 if(serving)hand.set(-.25,1.04,-.3).lerp(V(-.18,1.96,-.359),ease(toss/.51)).lerp(V(-.32,1.14,-.36),ease((toss-.58)/.42))
 else if(a===server&&mode==='ready')hand.set(-.25,1.04,-.3)
 else if(sw<0&&!cut)hand.lerp(grip.clone().addScaledVector(dir,.085),weight)
 else hand.lerp(V(-.563,1.265,-.376+.72*strike),weight)
 }
 hand.sub(shoulder).clampLength(.05,.71).add(shoulder)
 let elbow=bend(shoulder,hand,.349,.363,V(s*.73,-1,.42))
 l.shoulder.position.copy(shoulder);l.elbow.position.copy(elbow);l.hand.position.copy(hand);l.hand.quaternion.setFromUnitVectors(up,elbow.clone().sub(hand).normalize())
 span(l.upper,shoulder,elbow,1);span(l.sleeve,shoulder,shoulder.clone().lerp(elbow,.57),1)
 span(l.fore,elbow,hand,1);span(l.band,elbow.clone().lerp(hand,.691),elbow.clone().lerp(hand,.91),1)
 }
 racket.position.copy(grip)
 dir.normalize()
 let right=V().crossVectors(dir,normal).normalize()
 racket.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,dir,V().crossVectors(right,dir)))
}
// Distancia al plano de las cuerdas y coordenadas en la elipse útil.
// El mismo esqueleto que se dibuja determina si es posible devolver la bola.
function stringsAt(a,point){
 const local=point.clone().sub(a.p).multiply(V(a.side,1,a.side))
 local.sub(a.racket.position).applyQuaternion(a.racket.quaternion.clone().invert())
 local.y-=stringOffset
 return local
}
function meetsStrings(a,point){
 let q=stringsAt(a,point)
 return Math.abs(q.z)<=R+.0005 && (q.x/.124)**2+(q.y/.162)**2<=1
}
const ball=oval(scene,new T.MeshStandardMaterial({color:0xe0ff29,emissive:0x727d00,roughness:1}),0,1,0,.069),p=ball.position
let seam=[]
for(let j=0;j<80;j++){
 let t=2*pi*j/80,s=.67*Math.cos(2*t)
 seam.push(V(Math.cos(t)*Math.cos(s),Math.sin(t)*Math.cos(s),Math.sin(s)))
}
mesh(ball,new T.TubeGeometry(new T.CatmullRomCurve3(seam,true),80,.034,4,true),white)
function shadowMap(){
 return texture(128,128,c=>{
 let g=c.createRadialGradient(64,64,1,64,64,64)
 g.addColorStop(0,'#200b03bd');g.addColorStop(1,'#200b0300');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
}
const soft=shadowMap()
function contact(parent,w,d){
 let m=mesh(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false}),0,.012,0,false)
 m.rotation.x=-pi/2;return m
}
for(let a of [human,ai]){
 contact(a.g,1.18,.71)
 for(let l of a.limbs)l.shadow=contact(a.g,.31,.47)
}
const shade=contact(scene,.35,.29)
const ring=mesh(human.g,new T.RingGeometry(.51,.535,48),new T.MeshBasicMaterial({color:0xdbff51,transparent:true,opacity:.82}),0,.012,0,false)
ring.rotation.x=-pi/2
const marker=mesh(scene,new T.RingGeometry(.195,.217,40),new T.MeshBasicMaterial({color:0xfff6b0,transparent:true,opacity:.72}),0,.016,0,false)
marker.rotation.x=-pi/2





