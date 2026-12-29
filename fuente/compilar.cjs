const fs=require('node:fs'),esbuild=require('esbuild')
const assets=[0,1,2,3].map(id=>fs.readFileSync('fuente/estadios/'+id+'.glb').toString('base64'))
const path='node_modules/three/examples/jsm/libs/draco/gltf/'
const decoder=fs.readFileSync(path+'draco_wasm_wrapper.js','utf8')
const wasm=fs.readFileSync(path+'draco_decoder.wasm').toString('base64')
esbuild.buildSync({entryPoints:['fuente/motor.js'],bundle:true,format:'iife',target:'es2022',minify:true,outfile:'build/motor.js',legalComments:'eof',define:{VENUES:JSON.stringify(assets),DECODER:JSON.stringify(decoder),WASM:JSON.stringify(wasm)}})

