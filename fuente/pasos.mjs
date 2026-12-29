import fs from 'node:fs'
import {BVHLoader} from 'three/addons/loaders/BVHLoader.js'
import {AnimationMixer, Vector3} from 'three'
let seq=new BVHLoader().parse(fs.readFileSync('fuente/09_01.bvh','utf8'))
const root=seq.skeleton.bones[0],mixer=new AnimationMixer(root)
mixer.clipAction(seq.clip).play()
let rows=[]
for(let i=2;i<148;i++){
 mixer.setTime(i*.0083333)
 root.updateMatrixWorld(true)
 const pos=k=>root.getObjectByName(k).getWorldPosition(new Vector3()).sub(root.position)
 rows.push([root.position.y,pos('LeftFoot').y,pos('RightFoot').y,pos('LeftHand').y,pos('RightHand').y,pos('LeftArm').z-pos('RightArm').z])
}
const peaks=rows.map((r,i)=>i).filter(i=>i>0&&i<rows.length-1&&rows[i][1]>rows[i-1][1]&&rows[i][1]>rows[i+1][1])
console.log(peaks,rows[52])
let stride=rows.slice(peaks[0],peaks[1])
const norms=stride.map(r=>r.map((n,k)=>{
 const v=stride.map(e=>e[k]);return +((n-Math.min(...v))/(Math.max(...v)-Math.min(...v))).toFixed(4)
}))
fs.writeFileSync('build/pasos.js','// CMU 09_01. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. BVH by Bruce Hahne.\nconst gait='+JSON.stringify(norms)+';\n')

