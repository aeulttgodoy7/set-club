global.location={search:'?pista='+process.argv[2]};global.onresize=global.onkeydown=global.onkeyup=global.onblur=null
const fs=require('fs')
global.THREE={...require('three')};global.SimplexNoise=require('../build/simplex-noise.js')
THREE.WebGLRenderer=class{shadowMap={};capabilities={getMaxAnisotropy:()=>1};setSize(){}setPixelRatio(){}render(){}}
global.window=global;global.innerWidth=1280;global.innerHeight=800;global.devicePixelRatio=1
global.document={body:{dataset:{},append(){}},getElementById(){return{setAttribute(){}}},createElement(){return{getContext(){return new Proxy({getImageData(){return {data:[]}},measureText(){return{width:640}},translate(){},scale(){},createImageData(){return {data:[]}},createRadialGradient(){return {addColorStop(){}}}}, {get:(o,k)=>o[k]||(()=>{})})}}}}
global.requestAnimationFrame=()=>{}
eval(['build/pasos','cancha','jugadores','fisica','efectos','tenis'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
const check=(cond,msg)=>{if(!cond)throw Error(msg)}
ready(true)
for(let n=0;n<7;n++){
 check(server===[human,ai,ai,human,human,ai,ai][n],'server')
 receiver=ai;service=false;finish('ok');if(n<6)ready()
}
check(mode==='over','7-0')
ready(true);points=[6,6];receiver=ai;service=false;finish('ok');check(mode==='point','7-6')
ready();receiver=ai;service=false;finish('ok');check(mode==='over','8-6')
ready(true);receiver=ai;service=true;finish('red',true)
check(second&&points[1]===0,'second')
ready();receiver=ai;service=true;finish('',false,true);check(second&&points[1]===0,'let second')
ready();receiver=ai;service=true;finish('fuera',true);check(!second&&points[1]===1,'double fault')
ready(true);action('Space');for(let j=0;j<102;j++)update(DT)
action('Space');while(mode==='toss')update(DT)
check(v.length()>48,'power serve')
console.log('OK: turnos, 7-0, 7-6, 8-6, falta, let, doble falta, saque potente')
for(let i=0;i<120;i++){
 ready(true);human.p.z=12;human.p.x=0;p.set(.72,.97,11.49);bounced=true
 keys.clear();keys.add('ShiftLeft');keys.add('KeyA')
 shoot(human,Object.keys(shots)[i%5])
 for(let j=0;j<720&&mode==='play';j++){
 update(DT)
 if(!(j%25))render(.02)
 check(Number.isFinite(p.length()+ai.p.length()+human.racket.position.length()),'nan')
 }
}
console.log('OK: simulación y articulaciones')

ready(true);action('KeyJ')
for(let i=0;i<284;i++){update(DT);if(i%5===0)render(.027)}
let saved=p.clone()
replayToggle();director(.03);replayToggle()
check(saved.distanceTo(p)<.0001,'restauración')
let u=V(2,-8,23),w=V()
bounce(u,w)
console.log(venue.name,'bote',u.y,'velocidad',u.z)
for(let f of [2,3]){
 format=f;ready(true);points=[3,3];award(0)
 check(scoreText(0).endsWith('AD'),'advantage')
 award(1);check(scoreText(0).endsWith('40'),'deuce')
 for(let k=0;k<2;k++)award(0)
 check(games[0]===1,'juego')
 sets=[f-1,f-1];games=[6,6]
 for(let k=0;k<9;k++)check(!award(1),'final incompleto')
 check(award(1),'final')
 ready(true);for(let k=0;k<f*24;k++)award(0)
 check(sets[0]===f,'victoria')
}
format=0;ready(true);console.log('OK: ventaja, sets y desempate final')
let stats={},total=0,bot=0,me=0
for(let i=0;i<100;i++){
 keys.clear();ready(true);points[0]=i%2;ready();action(['Space','KeyJ','KeyK'][i%3])
 let last=0,hit,tgt,wait
 for(let j=0;j<6600&&mode!=='point';j++){
 keys.clear()
 if(mode==='play'&&receiver===human){
 if(last!==rally){
 let pr=forecast(p,v,omega)
 let intercept=pr.samples.filter(o=>o.b&&o.q.y>.23&&o.q.y<2.26&&o.q.z<15.4).sort((a,b)=>Math.abs(a.q.z-11.8)-Math.abs(b.q.z-11.8))[0]
 if(!intercept)intercept=pr.samples.at(-1)
 last=rally
 if(!intercept)break
 tgt=intercept.q;wait=intercept.t
 }
 if(flight>.15){
 let dx=tgt.x-human.p.x-.12*human.vel.x,dz=tgt.z+.56-human.p.z-.12*human.vel.z
 if(Math.abs(dx)>.44)keys.add(dx>0?'KeyD':'KeyA')
 if(Math.abs(dz)>.36)keys.add(dz>0?'KeyS':'KeyW')
 }
 if(flight>wait-.135&&flight<wait+.03){
 keys.clear();keys.add(ai.p.x>0?'KeyA':'KeyD')
 if(!strike)action(['Space','KeyJ','KeyK','Space','KeyJ','KeyI'][Math.floor(Math.random()*6)])
 }
 }
 update(DT)
 }
 let k=mode==='play'?'long':result
 stats[k]=(stats[k]||0)+1;total+=rally
}
console.log(stats,total/100)
`)
