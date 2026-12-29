'use strict'
const el=id=>document.getElementById(id),keys=new Set(),v=V(),omega=V()
const noise=()=>Math.random()+Math.random()-1
let mode,paused=false,points=[0,0],timer,receiver,bounced,delay,rally,shot,server,serviceBox,second=false
let approach=false,result='',strike,flight,service,goal=V(),botCode,botHit,botSide,serveCode,letBall=false
let charging=null,impactFrame=false,clock=0,deadBounces=0,serveTiming=null
function axis(a,b,c,d){return Number(keys.has('Arrow'+a)||keys.has(b))-Number(keys.has('Arrow'+c)||keys.has(d))}
const horizontal=()=>keys.has("ArrowLeft")||keys.has("ArrowRight")?Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft")):axis('Right','KeyD','Left','KeyA')
const vertical=()=>keys.has("ArrowUp")||keys.has("ArrowDown")?Number(keys.has("ArrowDown"))-Number(keys.has("ArrowUp")):axis('Down','KeyS','Up','KeyW')
let format=0,sets=[0,0],games=[0,0],turn=0
const isBreak=()=>!format||(games[0]===6&&games[1]===6)
function award(i){
 const j=1-i
 ++points[i]
 let limit=isBreak()?(format&&sets[0]===format-1&&sets[1]===format-1?10:7):4
 if(points[i]<limit||points[i]-points[j]<2)return false
 if(!format)return true
 ++turn;++games[i];points=[0,0]
 if(games[i]<6||games[i]-games[j]<2&&games[i]<7){result='Juego · '+(i?'IA':'Tú');return false}
 ++sets[i]
 result='Set · '+(i?'IA':'Tú')+' · '+games.join('–')
 if(sets[i]>=format)return true
 games=[0,0];return false
}
function scoreText(i){
 if(!format)return points[i]
 let label=isBreak()?points[i]:points[i]>=3&&points[1-i]>=3?(points[i]>points[1-i]?'AD':'40'):[0,15,30,40][points[i]]
 return sets[i]+'  '+games[i]+'  '+label
}
function message(){
 const next=second?'Segundo saque':'Saque'
 el('tip').textContent=paused?'P  ·  Continuar':mode==='ready'?(server===ai?next+' de la IA  ·  Espacio':next+'  ·  Espacio o J / K'):mode==='over'?((format?sets[0]>sets[1]:points[0]>points[1])?'¡Ganaste!':'Ganó la IA')+'  ·  Espacio para repetir':mode==='point'?result:''
 el('tip').hidden=!el('tip').textContent
 el('bars').setAttribute('d',paused?'M6 4l13 8-13 8z':'M6 5h4v14H6zM14 5h4v14h-4z')
 el('you').textContent=scoreText(0);el('bot').textContent=scoreText(1)
 el('format').textContent=['Tie-break','Partido a 3 sets','Partido a 5 sets'][format]+' [G]'
 el('scoreNote').textContent=format?'Sets · Juegos · Puntos':'Tie-break a 7 · Dif. de 2'
}
function ready(reset=false){
 if(reset){historyFrames=[];resetLearning()}
 if(reset){turn=0;sets=[0,0];games=[0,0];points=[0,0];paused=false;second=false;marks.forEach(m=>m.visible=false)}
 mode='ready';rally=0;charging=null;strike=null;approach=false;timer=0
 const n=points[0]+points[1]
 server=(turn+(isBreak()?Math.floor((n+1)/2):0))%2?ai:human
 serviceBox=(n%2?1:-1)*server.side
 for(let a of [human,ai]){
 a.p.set(a===server?-serviceBox*1.49:serviceBox*2.48,0,(a===server?12.22:12.69)*a.side)
 a.anim=null;a.vel.set(0,0,0);a.energy=reset?1:Math.min(1,a.energy+.28);a.phase=0;resetFeet(a)
 }
 p.set(server.p.x-.25*server.side,1.04,server.p.z-.30*server.side)
 v.set(0,0,0);omega.set(0,0,0)
 ring.visible=marker.visible=false
 el('info').textContent=server===human?'Saca en diagonal':'Prepárate para restar'
 message()
}
function toss(code){
 historyFrames=[];prevTime=-1;mode='toss';timer=0;serveTiming=null
 serveCode=server===ai?(second?'KeyJ':Math.random()<.58?'Space':'KeyK'):['KeyJ','KeyK'].includes(code)?code:'Space'
 message()
}
function aimBot(){
 const risk=Math.random(),net=human.p.z<5.85,style=styles[opponent]
 const lane=human.p.x+human.vel.x*.32
 botSide=Math.abs(lane)>.55?-Math.sign(lane):Math.random()<.5?-1:1
 if(Math.random()<.18)botSide*=-1
 botCode=net&&risk<style.lob?'KeyL':human.p.z>10.82&&risk<style.drop&&goal.z>-10?'KeyI':
 goal.z>-5||risk<style.attack?'Space':Math.random()<.31?'KeyK':'KeyJ'
}
function planReturn(pred){
 delay=styles[opponent].reaction+Math.random()*.087+Math.max(0,Math.abs(ai.vel.x)-2)*.024
 let best=Infinity
 botHit=100
 const pace=styles[opponent].pace*.94*ai.energy
 for(let {t,q,b} of pred.samples){
 if(q.z>-.58||q.z<-16.1||q.y>2.68||q.y<.18||t<delay||service&&!b)continue
 const z=clamp(q.z-.52,-15.85,-1.18)
 let x=q.x+Math.sign(ai.p.x-q.x||1)*.64
 let distance=Math.hypot(x-ai.p.x,z-ai.p.z)
 let slack=t-delay-distance/pace-.095
 let cost=Math.max(0,-slack)*13+Math.abs(q.y-1.03)*.36+Math.abs(z-ai.p.z)*.083+t*.31
 if(!b&&ai.p.z< -6)cost+=1.38
 if(!b&&q.y>2.15&&ai.p.z>-7)cost-=.4
 if(cost<best){
 best=cost;goal.set(x,0,z);botHit=t
 }
 }
 if(!isFinite(best))goal.set(0,0,-11.75)
 goal.x+=noise()*.58;goal.z+=noise()*.35
 botHit+=noise()*.036
 aimBot()
}
function prepare(a,code,wait){
 let q=p.clone(),u=v.clone(),w=omega.clone()
 for(let k=0;k<12;k++)if(advance(q,u,w,wait/12))bounce(u,w)
 let dx=(q.x-a.p.x-a.vel.x*wait*.48)*a.side
 a.anim={time:-wait,lead:wait,volley:!bounced,sw:dx<0?-1:1,high:q.y>1.98,code,target:V(clamp(dx,-1.22,1.22),clamp(q.y,.26,2.46),-.46)}
}
function shoot(a,code,serve=false){
 const cpu=a===ai,s=a.side,dx=(p.x-a.p.x)*s,depth=(a.p.z-p.z)*s
 const volley=!serve&&!bounced
 const timing=serve?0:depth-.51
 const stretch=serve?0:Math.max(0,Math.abs(dx)-.93)
 let error=serve?0:Math.abs(timing)*1.01+stretch*1.67+Math.max(0,.43-p.y)*1.25+Math.max(0,p.y-1.73)*((p.y>2.01 && (cpu || code==="Space")) ? .2 : .58)+a.vel.length()*.037+(1-a.energy)*.9
 if(cpu&&!serve&&error>.82)code='KeyJ'
 if(!serve&&p.y>2.14&&cpu)code='Space'
 const smash=!serve&&p.y>2.01&&code==="Space"
 // Probar la postura de contacto sin adelantar la pelota ni estirar el brazo.
 const before=a.anim
 a.anim={time:0,lead:before?.lead||.16,code,serve,volley,sw:serve?1:dx<0?-1:1,
   high:serve||p.y>1.98,target:V(dx,p.y,-depth),
   offX:serve?0:clamp(timing*.145+(dx<0?-1:1)*stretch*.082,-.147,.147),
   offY:serve?0:clamp((p.y-1.09)*.034+stretch*.207+timing*.065,-.178,.178),
   angle:serve?-.09*serviceBox*s:clamp(((cpu?botSide:horizontal())*3.3-p.x)*s*.032,-.22,.22)}
 pose(a,clock)
 const spot=stringsAt(a,p),ecc=Math.hypot(spot.x/.124,spot.y/.162)
 const rim=ecc>1&&ecc<1.19&&Math.abs(spot.z)<=R+.01
 if(!meetsStrings(a,p)&&!rim){
   a.anim=before
   if(serve){mode='ready';message()}
   return false
 }
 impactFrame=true
 shot=shots[code]
 let side=cpu?botSide:horizontal()
 let aim=serve?serviceBox*(2.08+(cpu?noise()*1.76:side*serviceBox*1.56)):
 cpu?side*(2.44+Math.random()*1.12):side?side*3.48:-p.x*.49
 let length=serve?(second?4.82:5.36):shot.depth
 if(!cpu)length-=vertical()*(serve?.67:1.21)
 if(volley&&code==='Space')length-=1.02
 if(cpu&&!serve&&code==='KeyK'&&human.p.z>10.4)length-=.74
 let risk=shot.risk*(cpu?.91:1)*(serve?(second?.48:.92):1)
 let deviation=risk*(.49+error*1.12)
 const attackServe=serve&&serveTiming!==null
 if(serve)deviation*=second?1.28:attackServe?.72+Math.abs(serveTiming)*7:2.24
 const profile=strikeProfile(p.y,code,volley,smash,v.length(),a.vel.length())
 let speed=serve?(second?34:code==='Space'?(attackServe?52:46):39):profile.speed
 if(!serve){
 const loaded=cpu?0:(strike?.power||0)
 const sweep=clamp((before?.lead||.155)/.16,0,1)
 speed*=(.921+.079*sweep+.138*loaded)*(1-.12*stretch-.045*error)
 deviation*=1+.21*loaded
 const loss=clamp(ecc**2*.26,0,.42)
 speed*=1-loss;deviation*=1+loss*2.8
 length-=loss*3.2
 if(code!=='KeyL'&&code!=='KeyI')length-=1.04*profile.low
 deviation*=1+.19*profile.low
 }
 // Acelerar con los pies plantados reduce el tiempo de reacción del rival.
 const drive=!serve&&!volley&&(code==='Space'||code==='KeyJ')&&
   (cpu?error<.36&&Math.abs(human.p.x)>1.8:keys.has('ShiftLeft')||keys.has('ShiftRight'))
 if(drive){
   speed*=1.19;deviation*=1.38;length+=.33
   a.energy=Math.max(.81,a.energy-.046)
 }
 let direction=V(aim-p.x,0,-s*length-p.z).normalize()
 let top=serve?(code==='KeyJ'?317:code==='KeyK'?69:99):shot.top
 omega.set(direction.z*top,serve?(code==='KeyK'?178:code==='KeyJ'?80:32)*s:shot.curve*Math.sign(dx||1)*s,-direction.x*top)
 let minTime=serve?.39:profile.arc
 if(drive)minTime*=.89
 
 // Las pelotas bajas y cercanas a la red requieren más arco.
 if(!serve&&p.y<1.3&&Math.abs(p.z)<5)minTime=Math.max(minTime,1.02+.23*(1.3-p.y))
 
 v.copy(launch(p,V(aim,R,-s*length),omega,speed,minTime))
 const spread=noise()*deviation+timing*Math.sign(dx)*.72
 v.x+=spread*Math.abs(v.z)/Math.max(6,Math.abs(p.z)+length)
 v.multiplyScalar(1+noise()*deviation*.041+timing*.033)
 if(attackServe)v.y+=clamp(serveTiming*4.6,-1.52,1.12)
 v.y+=noise()*deviation*(serve?1.62:.75)+timing*.43-stretch*.48
 if(rim){v.multiplyScalar(.67);v.x+=noise()*5.3;v.y+=noise()*3.2}
 receiver=cpu?human:ai;service=serve;letBall=false
 receiver.split=.23;a.expression=.34;mode='play';rally++;bounced=false;strike=null;flight=0
 ring.visible=false
 let pred=forecast(p,v,omega)
 if(cpu){
 approach=(!serve||opponent===3)&&ai.p.z>-styles[opponent].approach&&code!=='KeyL'
 marker.visible=!!pred.land
 if(pred.land)marker.position.set(pred.land.x,.016,pred.land.z)
 }else{
 marker.visible=false
 if(!serve&&pred.land){
 learned.shots++;learned[pred.land.x<0?'left':'right']++
 if(Math.abs(pred.land.z)<6.4)learned.short++
 }
 planReturn(pred)
 }
 let quality=serve?'':rim?' · Marco':ecc>.65?' · Descentrado':stretch>.27?' · Forzado':timing>.37?' · Pronto':timing<-.35?' · Tarde':' · Centrado'
 el('info').textContent=(cpu?'IA':'Tú')+' · '+(smash?'Remate':volley?'Volea · '+shot.name:shot.name)+quality
 sound('hit',p.x,p.z,clamp(v.length()/28,.52,1.42));message();return true
}
function finish(reason,fault=false,letServe=false){
 const repeat=letServe||fault&&service&&!second
 const win=fault?receiver===human:receiver===ai
 if(!repeat)(win?human:ai).expression=1.3

 result=letServe?'Let · Repite el saque':repeat?'Falta · '+reason:(win?'Punto para ti':'Punto de la IA')+' · '+(fault&&service?'Doble falta':reason)
 if(!letServe)second=repeat
 mode=!repeat&&award(win?0:1)?'over':'point'
 timer=repeat?1.18:1.96
 marker.visible=ring.visible=false;charging=null;strike=null;deadBounces=0
 el('info').textContent=result
 if(!repeat&&(rally>3||mode==='over'))sound('crowd',0,0,.86)
 message()
}
function arm(code,power=0){
 const contact=clamp(((human.p.z-p.z)-.51)/Math.max(1,v.z),.054,.224)
 strike={code,remaining:contact,power}
 prepare(human,code,contact)
}
function action(code){
 startSound()
 if(/^Digit[1-4]$/.test(code)){location.search='?pista='+code.at(-1);return}
 if(code==='KeyV'){replayToggle();return}
 if(replay)return
 if(code==='KeyC'){
 if(!tour)for(let a of [human,ai])pose(a,clock)
 tour=!tour;el('tip').hidden=tour
 if(!tour){resize();message();render(0)}
 return
 }
 if(tour){tour=false;resize();message()}
 if(code==='KeyG'&&(mode==='ready'||mode==='over'||paused)){format=({0:2,2:3,3:0})[format];ready(true);return}
 if(code==='KeyB'){
 opponent=(opponent+1)%4;el('style').textContent='IA · '+profileNames[opponent]+' [B]';return
 }
 window.stadiumSound?.(courtId,code==='KeyM'?!muted:muted)
 if(code==='KeyM'){
 muted=!muted;if(master)master.gain.value=muted?0:.75
 el('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 9q3 3 0 6M19 5q7 7 0 14')
 }else if(code==='KeyR')ready(true)
 else if(code==='KeyP'||code==='Escape'||(paused&&code==='Space')){paused=!paused;message()}
 else if(!paused&&shots[code]){
 if(mode==='over')ready(true)
 else if(mode==='ready')toss(code)
 else if(mode==='toss'&&server===human&&serveTiming===null)serveTiming=timer-.565
 else if(mode==='play'&&receiver===human&&(!human.anim||human.anim.time>.265)){
 if((human.p.z-p.z-.51)/Math.max(1,v.z)>.252&&keys.has(code))charging={code,time:clock}
 else arm(code)
 }
 }
}
onkeydown=e=>{
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code);if(!e.repeat)action(e.code)
}
onkeyup=e=>{
 keys.delete(e.code)
 if(charging?.code===e.code){
 if(mode==='play'&&receiver===human&&!paused&&!tour&&!replay)arm(e.code,clamp((clock-charging.time)/.63,0,1))
 charging=null
 }
}
onblur=()=>{charging=null;keys.clear();if(mode==='play'||mode==='toss'){paused=true;message()}}
el('pause').onclick=()=>action('KeyP')
el('sound').onclick=()=>action('KeyM')
el('tip').onclick=()=>action('Space')

function move(a,x,z,pace,dt){
 const speed=a.vel.length()
 let target=V(x,0,z).clampLength(0,1).multiplyScalar(pace*a.energy)
 const stop=target.lengthSq()<.001,reversing=target.dot(a.vel)<0
 const braking=stop||reversing||target.length()<speed||target.dot(a.vel)<.67*speed*target.length()
 const accel=venue.grip*(braking?(a===human?83:57):a===human?43:35)
 if(speed>6.4&&reversing&&a.slide<=0){
 a.slide=.38;sound('slide',a.p.x,a.p.z,.42);scuff(a.p,a.vel,6)
 }
 a.slide-=dt
 if(reversing)target.set(0,0,0)
 a.vel.add(target.sub(a.vel).clampLength(0,accel*dt))
 a.p.addScaledVector(a.vel,dt)
 window.barrier?.(a.p,a.vel,.31)
 a.p.x=clamp(a.p.x,-8.7,8.7);a.p.z=a.side*clamp(a.p.z*a.side,.68,16.28)
 if(Math.abs(a.p.x)>=8.7)a.vel.x=0
 if(Math.abs(a.p.z)<=.68||Math.abs(a.p.z)>=16.28)a.vel.z=0
 a.energy=clamp(a.energy+dt*(speed>5?-.025:.009),.81,1)
 footwork(a,dt)
}
function update(dt){
 clock+=dt
 for(let a of [ai,human])a.expression=Math.max(0,(a.expression||0)-dt)
 for(let a of [ai,human])if(a.anim&&(a.anim.time+=dt)>.51)a.anim=null
 if(mode==='ready')return
 if(mode==='point'||mode==='over'){
 move(ai,0,0,0,dt);move(human,0,0,0,dt)
 if(deadBounces<4){
 if(advance(p,v,omega,dt)){bounce(v,omega);v.multiplyScalar(.67);deadBounces++}
 window.barrier?.(p,v,R)
 if(Math.abs(p.z)>18.45||Math.abs(p.x)>10.5){v.multiplyScalar(-.26);p.z=clamp(p.z,-18.4,18.4);p.x=clamp(p.x,-10.45,10.45)}
 }
 if(mode==='point'&&(timer-=dt)<=0)ready()
 return
 }
 if(mode==='toss'){
 timer+=dt
 let t=clamp(timer/.72,0,1),s=server.side
 p.set(server.p.x+s*lerp(-.25,.245,t),1.04+1.60*t+2.543*t*(1-t),server.p.z-s*(.3+.09*t))
 if(t>=1)shoot(server,serveCode,true)
 return
 }
 flight+=dt
 let chase=receiver===ai
 const separate=keys.has('KeyA')||keys.has('KeyD')||keys.has('KeyW')||keys.has('KeyS')
 move(human,separate?Number(keys.has('KeyD'))-Number(keys.has('KeyA')):horizontal(),separate?Number(keys.has('KeyS'))-Number(keys.has('KeyW')):vertical(),7.86,dt)
 let bias=(learned.right-learned.left)/(learned.right+learned.left)
 let tx=chase?goal.x:human.p.x*.21+bias*(opponent===2?2:.79)
 let tz=chase?goal.z:approach?-3.67:-12.17+learned.short/(learned.shots+2)*3.3
 let ax=tx-ai.p.x,az=tz-ai.p.z,dist=Math.hypot(ax,az)
 let pace=chase?styles[opponent].pace:3.65
 if(chase&&flight<delay)pace=0
 move(ai,ax*2.4,az*2.4,Math.min(pace,Math.sqrt(47*dist)),dt)
 if(chase&&flight>=botHit-.19&&!ai.anim&&flight<botHit)prepare(ai,botCode,botHit-flight)
 let oldZ=p.z
 let ground=advance(p,v,omega,dt)
 if(oldZ*p.z<=0&&Math.abs(p.x)<=6.44&&p.y<=netHeight(p.x)+R){
 ripple=.77;impact=p.x;sound('net',p.x,0)
 if(p.y<netHeight(p.x)-.026){
 v.set(v.x*.15,-.86,-v.z*.057);omega.multiplyScalar(.16);finish('Red',true);return
 }
 p.y=netHeight(p.x)+R;v.z*=.61;v.y=Math.max(1.03,-v.y*.21);letBall=service
 if(chase){flight=0;ai.anim=null;planReturn(forecast(p,v,omega))}
 else marker.visible=false
 }
 if(ground){
 scuff(p,v,18);sound('bounce',p.x,p.z);bounce(v,omega)
 if(bounced){finish('Doble bote');return}
 let out=p.z*receiver.side<0||Math.abs(p.x)>4.13||Math.abs(p.z)>11.9
 if(service)out||=p.x*serviceBox<-.02||Math.abs(p.z)>6.415
 if(out){finish('Fuera',true);return}
 if(letBall){finish('',false,true);return}
 bounced=true;marker.visible=false
 }
 let depth=(receiver.p.z-p.z)*receiver.side,lateral=Math.abs(p.x-receiver.p.x)
 let possible=(!service||bounced)&&depth<1.28&&depth>-.27&&lateral<1.45&&p.y<2.68&&p.z*receiver.side>.16
 let time=(depth-.51)/Math.max(1,Math.abs(v.z))
 ring.visible=!chase&&!strike&&time>=.015&&time<.235&&Math.abs(p.x+v.x*time-human.p.x)<1.65
 if(chase&&possible&&flight>=botHit-.008&&flight<botHit+.089)shoot(ai,botCode)
 else if(strike){
 strike.remaining-=dt
 if(possible&&strike.remaining<=0)shoot(human,strike.code)
 if(strike&&strike.remaining<-.032){strike=null;el('info').textContent='Sin contacto'}
 }
 if(Math.abs(p.z)>17.85||Math.abs(p.x)>10.32)finish(bounced?'Sin devolución':'Fuera',!bounced)
}
let track=0,forward=0
function render(dt){
 for(let a of [human,ai])pose(a,clock)
 dustUpdate(dt);flutter(dt)
 let follow=1-Math.exp(-dt*3.45)
 track=lerp(track,human.p.x*.49+clamp(p.x,-6,6)*.17,follow)
 forward=lerp(forward,clamp((12.3-human.p.z)*.59,-3,6.4),follow)
 cam.position.set(track,9.42-forward*.25,24.44-forward)
 cam.lookAt(track*.57,.57,5.68-forward*.61)
 shade.position.set(p.x,.015,p.z)
 shade.material.opacity=clamp(1-p.y*.095,.27,1)
 let size=clamp(.053+cam.position.distanceTo(p)*.00137,.06,.105)
 let compression=impactFrame?.78:1
 ball.scale.set(size/Math.sqrt(compression),size/Math.sqrt(compression),size*compression)
 if(omega.lengthSq()>0)ball.rotateOnWorldAxis(omega.clone().normalize(),omega.length()*dt)
 if((mode==='play'||mode==='toss'||mode==='point'&&timer>1.48)&&(impactFrame||clock-prevTime>1/46)&&dt>0){
 historyFrames.push(snapshot());prevTime=clock
 if(historyFrames.length>360)historyFrames.shift()
 }
 cheer(clock,mode==='point'&&rally>3)
 renderer.render(scene,cam)
}
// Grabación local de poses y balón. No se vuelve a simular el punto.
const rigNodes=[ball,shade]
for(let a of [human,ai])a.g.traverse(o=>{if(o!==ring)rigNodes.push(o)})
let replay=null,historyFrames=[],tour=false,tourTime=0,prevTime=-1
function snapshot(){
 const buf=new Float32Array(10*rigNodes.length)
 rigNodes.forEach((o,i)=>{
 o.position.toArray(buf,10*i);o.quaternion.toArray(buf,10*i+3);o.scale.toArray(buf,10*i+7)
 })
 return {t:clock,buf}
}
function applyFrame(s){
 rigNodes.forEach((o,i)=>{
 o.position.fromArray(s.buf,10*i);o.quaternion.fromArray(s.buf,10*i+3);o.scale.fromArray(s.buf,10*i+7)
 })
}
function replayToggle(){
 if(replay){
 cam.fov=replay.fov;cam.updateProjectionMatrix();applyFrame(replay.restore)
 marker.visible=replay.marker;ring.visible=replay.ring
 cloud.visible=true
 el('info').textContent=replay.text;replay=null;message();render(0);return
 }
 if(historyFrames.length<4){el('info').textContent='Primero juega un punto';return}
 if(tour)resize();tour=false
 replay={fov:cam.fov,time:historyFrames[0].t,index:0,restore:snapshot(),text:el('info').textContent,marker:marker.visible,ring:ring.visible}
 el('tip').hidden=true;el('info').textContent='Repetición · V para salir'
 marker.visible=ring.visible=cloud.visible=false
}
function director(dt){
 if(replay){
 replay.time+=dt*.45
 while(replay.index+1<historyFrames.length&&historyFrames[replay.index+1].t<=replay.time)replay.index++
 applyFrame(historyFrames[replay.index])
 
 cam.position.set(7.4,4.65,p.z*.68+5.55)
 cam.lookAt(p.x*.68,Math.max(1,p.y*.68),p.z*.88)
 renderer.render(scene,cam)
 if(replay.time>historyFrames.at(-1).t+.23)replayToggle()
 return true
 }
 if(tour){
 tourTime+=dt
 let t=tourTime*.245+.6
 cam.fov=Math.max(68,2*Math.atan(.49/cam.aspect)*180/pi);cam.updateProjectionMatrix()
 cam.position.set(Math.sin(t)*13.6,10.6+Math.sin(t*1.3)*3.45,Math.cos(t)*21.3)
 cam.lookAt(0,4.86+Math.cos(t*1.4)*3.9,-1)
 cheer(tourTime,false)
 renderer.render(scene,cam);return true
 }
 return false
}
const learned={left:1,right:1,short:0,shots:0}
function resetLearning(){Object.assign(learned,{left:1,right:1,short:0,shots:0})}
const styles=[
 {reaction:.15,pace:7.18,attack:.55,lob:.45,drop:.13,approach:8.2},
 {reaction:.127,pace:7.56,attack:.18,lob:.72,drop:.064,approach:5.7},
 {reaction:.14,pace:7.32,attack:.37,lob:.76,drop:.22,approach:9.8},
 {reaction:.159,pace:7.19,attack:.51,lob:.47,drop:.08,approach:13.6}
]
function siteInit(){
 el('venues').innerHTML=venues.map((v,i)=>'<a href="?pista='+(i+1)+'" class="'+(i===courtId?'current':'')+'" title="'+v.name+'">'+(i+1)+' '+v.city+'</a>').join('')
 el('site').textContent=venue.name+' · '+venue.surface
 el('style').textContent='IA · '+profileNames[opponent]+' [B]'
 document.title=venue.tour+' · Set Club'
 document.body.dataset.site=courtId
 el('format').onclick=()=>action('KeyG')
 el('style').onclick=()=>action('KeyB')
 el('tour').onclick=()=>action('KeyC')
 el('replay').onclick=()=>action('KeyV')
}

siteInit()
ready(true)
let fpsTicks=0,fpsSeconds=0,last=performance.now(),carry=0
function frame(now){
 let elapsed=Math.min(.1,(now-last)/1000);last=now
 if(director(elapsed)){requestAnimationFrame(frame);return}
 let dt=paused?0:elapsed
 carry=Math.min(.12,carry+dt)
 // Presentar siempre el instante del impacto, incluso cuando hay varios pasos por cuadro.
 impactFrame=false
 while(!paused&&carry>=DT){update(DT);carry-=DT;if(impactFrame)break}
 if(!paused||!renderer.info.render.frame)render(dt)
 if(dt>0&&dt<.095&&!paused&&mode==='play'){
 fpsTicks++;fpsSeconds+=dt
 if(fpsTicks>=120){
 const measured=fpsTicks/fpsSeconds,pr=renderer.getPixelRatio()
 if(measured<46&&pr>.77)renderer.setPixelRatio(Math.max(.76,pr*.87))
 fpsTicks=fpsSeconds=0
 }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)






