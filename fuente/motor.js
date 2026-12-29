import * as THREE from 'three'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import RAPIER from '@dimforge/rapier3d-compat'
import {Howl,Howler} from 'howler'
window.THREE=THREE
function binary(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer}
window.architecture=async(scene,id)=>{
 const decoder=new DRACOLoader().setWorkerLimit(2)
 decoder._loadLibrary=url=>Promise.resolve(url.endsWith('.wasm')?binary(WASM):DECODER)
 const loader=new GLTFLoader().setDRACOLoader(decoder)
 try{
 const gltf=await loader.parseAsync(binary(VENUES[id]),'')
 gltf.scene.traverse(o=>{
 if(o.isMesh){o.material.side=THREE.DoubleSide;o.receiveShadow=true}
 })
 scene.add(gltf.scene)
 document.body.dataset.model='ready'
 }catch(e){console.error(e);document.body.dataset.model='error'}
 finally{decoder.dispose()}
}
window.environment=(scene,renderer,night)=>{
 const pm=new THREE.PMREMGenerator(renderer)
 const s=new THREE.Scene()
 s.background=new THREE.Color(night?0x263a61:0xb3cce0)
 const paint=new THREE.MeshBasicMaterial({side:THREE.BackSide})
 const dome=new THREE.Mesh(new THREE.SphereGeometry(90,32,16),paint)
 s.add(dome);paint.color.set(night?0x42567b:0xb1bcd0)
 for(let a=0;a<4;a++){
 let light=new THREE.Mesh(new THREE.PlaneGeometry(13,3),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:new THREE.Color(4,4,4)}))
 light.position.set(Math.cos(a*1.57)*16,10,Math.sin(a*1.57)*16);light.lookAt(0,0,0);s.add(light)
 }
 scene.environment=pm.fromScene(s,.09,.1,100).texture;scene.environmentIntensity=night?.24:.175
 s.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
 pm.dispose()
}
window.obstacles=[]
RAPIER.init().then(()=>{
 const world=new RAPIER.World({x:0,y:-9.81,z:0})
 function block(x,z,w,d){
 let collider=world.createCollider(RAPIER.ColliderDesc.cuboid(w/2,1.35,d/2).setTranslation(x,1.35,z))
 window.obstacles.push(collider)
 }
 for(let side of [-1,1]){
 block(11*side,0,.22,38);block(0,18.9*side,22,.22)
 block(6.4*side,0,.13,.13)
 for(let z of [-5.4,5.4])block(8.78*side,z,1.23,4.07)
 }
 block(-7.96,0,1.35,1.5)
 world.step()
 document.body.dataset.physics='ready'
})
window.barrier=(p,v,radius)=>{
 let point={x:p.x,y:Math.max(.1,p.y),z:p.z}
 if(Math.abs(p.x)<6.12&&Math.abs(p.z)<18.5)return
 for(let obstacle of window.obstacles){
 let {point:q,isInside}=obstacle.projectPoint(point,false)
 let dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)
 if(!d||(!isInside&&d>=radius))continue
 let sign=(isInside?-1:1)/d
 dx*=sign;dz*=sign
 p.x=q.x+dx*radius;p.z=q.z+dz*radius
 let dot=dx*v.x+dz*v.z
 if(dot<0){v.x-=1.33*dx*dot;v.z-=1.33*dz*dot}
 }
}
let bed
window.stadiumSound=(id,muted)=>{
 Howler.mute(muted)
 if(bed)return
 // Fondo de público filtrado generado localmente, sin música.
 const n=22050*7,buf=new ArrayBuffer(44+n*2),dv=new DataView(buf)
 const str=(o,s)=>[...s].forEach((c,i)=>dv.setUint8(o+i,c.charCodeAt(0)))
 str(0,'RIFF');dv.setUint32(4,36+2*n,true);str(8,'WAVEfmt ');dv.setUint32(16,16,true)
 for(let [o,v] of [[20,1],[22,1],[32,2],[34,16]])dv.setUint16(o,v,true)
 dv.setUint32(24,22050,true);dv.setUint32(28,44100,true);str(36,'data');dv.setUint32(40,2*n,true)
 let lo=0,hi=0
 for(let j=0;j<n;j++){
 let r=Math.random()*2-1
 lo+=.195*(r-lo);hi+=.052*(lo-hi)
 dv.setInt16(44+2*j,(lo-hi)*8400*(1+.28*Math.cos(4*Math.PI*j/n)),true)
 }
 bed=new Howl({src:[URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))],format:['wav'],volume:[.093,.072,.049,.128][id],loop:true})
 bed.play()
}

