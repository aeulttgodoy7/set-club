// Unidades SI. Giro en rad/s. Integración de segundo orden a paso fijo.
const R=.0335, DT=1/180,wind=V(.64,0,-.21)
const shots={
 Space:{name:'Plano',speed:30,top:105,curve:13,depth:10.38,risk:1.09},
 KeyJ:{name:'Topspin',speed:26,top:309,curve:54,depth:9.6,risk:.72},
 KeyK:{name:'Cortado',speed:22,top:-193,curve:-94,depth:8.38,risk:.86},
 KeyL:{name:'Globo',speed:13.8,top:133,curve:22,depth:10.65,risk:1.12},
 KeyI:{name:'Dejada',speed:14.8,top:-205,curve:-125,depth:3.24,risk:1.14}
}
function integrate(q,u,w,dt){
 const x=u.x-wind.x,y=u.y,z=u.z-wind.z
 const speed=Math.sqrt(x*x+y*y+z*z)
 const drag=.0192*venue.air*speed,mag=.00162*speed/(speed+R*w.length()*.56+1)
 const ax=-drag*x+mag*(w.y*z-w.z*y)
 const ay=-9.81-drag*y+mag*(w.z*x-w.x*z)
 const az=-drag*z+mag*(w.x*y-w.y*x)
 q.x+=(u.x+ax*dt*.5)*dt;q.y+=(u.y+ay*dt*.5)*dt;q.z+=(u.z+az*dt*.5)*dt
 u.x+=ax*dt;u.y+=ay*dt;u.z+=az*dt
 w.multiplyScalar(1-.045*dt)
}
function bounce(u,w){
 // Impulso tangencial opuesto al deslizamiento, acotado por la fricción.
 let sx=u.x+R*w.z,sz=u.z-R*w.x
 let e=clamp(venue.restitution+.0029*u.y,.62,.84)
 let friction=Math.min(grass?.273:clayCourt?.355:.322,venue.friction*(1+e)*Math.abs(u.y)/Math.max(.001,Math.hypot(sx,sz)))
 let dx=-sx*friction,dz=-sz*friction
 u.x+=dx;u.z+=dz;u.y*=-e
 w.x-=1.81*dz/R;w.z+=1.81*dx/R;w.y*=.84
}
function advance(q,u,w,dt){
 let old=q.y
 integrate(q,u,w,dt)
 if(q.y>R||u.y>=0)return false
 let fraction=clamp((old-R)/(old-q.y),0,1)
 q.addScaledVector(u,-dt*(1-fraction));q.y=R
 return true
}
// Resolver el lanzamiento ideal antes de aplicar errores de contacto.
// El vuelo no recibe ninguna corrección posterior.
function launch(origin,dest,spin,speed,minTime){
 let delta=dest.clone().sub(origin)
 let d=Math.hypot(delta.x,delta.z)
 let t=Math.max(minTime,(Math.exp(d*.0192)-1)/(.0192*speed))
 let velocity=delta.clone().multiplyScalar(1/t)
 velocity.y+=4.905*t
 let n=Math.ceil(t*54)
 for(let i=0;i<5;i++){
 let q=origin.clone(),u=velocity.clone(),w=spin.clone()
 for(let j=0;j<n;j++)integrate(q,u,w,t/n)
 velocity.addScaledVector(dest.clone().sub(q),(1+d*.015)/t)
 }
 return velocity
}
function forecast(origin,velocity,spin){
 let q=origin.clone(),u=velocity.clone(),w=spin.clone(),samples=[],land=null,b=0
 for(let j=1;j<=246;j++){
 if(advance(q,u,w,1/60)){
 if(b++)break
 land=q.clone();bounce(u,w)
 }
 if(Math.abs(q.z)>18||Math.abs(q.x)>10)break
 samples.push({q:q.clone(),t:j/60,b})
 }
 return {land,samples}
}


// Curvas de rendimiento por altura de impacto (m), interpoladas sin saltos.
// Son parámetros de juego: un golpe alto de fondo y un remate no son iguales.
function strikeProfile(height,code,volley,smash,incoming,motion){
 const low=1-ease((height-.16)/.91),high=ease((height-1.29)/.72)
 const soft=code==='KeyI'||code==='KeyL'
 const slice=code==='KeyK'
 const pace=clamp((incoming-12)*.0036,-.032,.064)
 const balance=clamp(motion/8,0,1)
 let factor=1-low*(slice?.187:.326)-high*(slice?.122:.196)
 if(soft)factor=lerp(factor,1,.6)
 if(volley&&!soft)factor*=.72+.197*ease((height-.52)/.91)
 if(smash)factor=1.03+.265*ease((height-2.0)/.46)
 factor*=1+(smash||soft?0:pace)-.077*balance*balance
 let speed=shots[code].speed*factor
 let arc=code==='KeyL'?2.04:code==='KeyI'?1.36:smash?.365:
   (code==='KeyJ'?.834:.716)+.296*low-.113*ease((height-.98)/.51)
 return {speed,arc,low,high}
}



