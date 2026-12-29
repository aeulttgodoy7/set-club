let audio,muted=false,whiteNoise,master
function startSound(){
 if(!window.AudioContext)return
 if(audio){if(audio.state==='suspended')audio.resume();return}
 audio=new AudioContext()
 master=audio.createGain();master.gain.value=.75;master.connect(audio.destination)
 whiteNoise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
 let a=whiteNoise.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1
}
function sound(type,x,z,strength=1){
 if(!audio||muted)return
 let t=audio.currentTime,volume=strength*(z<0?.58:1)
 let pan=audio.createStereoPanner();pan.pan.value=clamp(x/10,-.8,.8);pan.connect(master)
 function layer(f,d,g,noisy,offset=0){
 let start=t+offset,env=audio.createGain(),src
 if(noisy){
 src=audio.createBufferSource();src.buffer=whiteNoise
 let filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=.85
 src.connect(filter);filter.connect(env)
 }else{
 src=audio.createOscillator();src.frequency.setValueAtTime(f,start);src.frequency.exponentialRampToValueAtTime(f*.61,start+d)
 src.connect(env)
 }
 env.gain.setValueAtTime(0,start)
 env.gain.linearRampToValueAtTime(volume*g,start+.003)
 env.gain.exponentialRampToValueAtTime(.0001,start+d)
 env.connect(pan);src.start(start);src.stop(start+d+.01)
 }
 if(type==='hit'){
 let f=197+strength*44+Math.random()*38
 layer(f,.105,.29);layer(f*2.2,.092,.087);layer(2680,.067,.49,true);layer(900,.21,.15,true,.031);layer(f,.107,.04,false,.089)
 }else if(type==='bounce'){
 layer(grass?121:clayCourt?151:198,.083,grass?.09:.16);layer(1030,.082,.32,true);layer(3800,.125,.12,true)
 }else if(type==='net')layer(612,.29,.36,true)
 else if(type==='crowd'){
 for(let i=0;i<57;i++)layer(900+Math.random()*2500,.092,.063,true,Math.random()*1.24)
 layer(646,1.64,.14,true)
 }else if(type==='slide')layer(clayCourt?3230:1930,clayCourt?.44:.16,grass?.04:.26,true)
 else{layer(122,.084,.07);layer(1350,.143,.16,true)}
}
const dustGeo=new T.BufferGeometry(),particles=Array.from({length:140},()=>({q:V(),u:V(),life:0})),positions=new Float32Array(particles.length*3)
dustGeo.setAttribute('position',new T.BufferAttribute(positions,3))
let cloud=new T.Points(dustGeo,new T.PointsMaterial({color:0xffbd86,size:.036,transparent:true,opacity:.58,depthWrite:false}))
cloud.frustumCulled=false;scene.add(cloud)
let nextDust=0,nextMark=0
let marks=Array.from({length:84},()=>{
 let m=contact(scene,1,1);m.material.opacity=.38;m.visible=false;return m
})
function scuff(q,u,n){
 if(!clayCourt)return
 let m=marks[nextMark++%marks.length];m.visible=true
 m.position.set(q.x,.01,q.z);m.scale.set(n>10?.16:.23,n>10?.31:.64,1);m.rotation.z=Math.atan2(-u.x,-u.z)
 for(let j=0;j<n;j++){
 let a=particles[nextDust++%particles.length]
 a.q.set(q.x+rng()*.12-.06,.022,q.z+rng()*.13-.065)
 a.u.set((rng()-.5)*1.9+u.x*.077,.3+rng()*1.32,(rng()-.5)*1.9+u.z*.077);a.life=.22+rng()*.31
 }
}
function dustUpdate(dt){
 particles.forEach((a,i)=>{
 if((a.life-=dt)>0){a.q.addScaledVector(a.u,dt);a.u.y-=dt*6}
 else a.q.y=-1
 a.q.toArray(positions,i*3)
 })
 dustGeo.attributes.position.needsUpdate=true
}


