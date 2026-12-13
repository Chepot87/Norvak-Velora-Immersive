import * as THREE from 'three';
const canvas=document.querySelector('#world'), world=document.querySelector('.world');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), mobile=matchMedia('(max-width: 750px)');
const sections=[...document.querySelectorAll('main>section')], dots=[...document.querySelectorAll('.progress nav a')];
let renderer,scene,camera,renderFrame=()=>{},progress=0,currentChapter=0,frame=0;
function updateProgress(){
 const mid=scrollY+innerHeight*.5, centers=sections.map(s=>s.offsetTop+s.offsetHeight*.5);
 let p=0;for(let i=0;i<centers.length-1;i++){if(mid>=centers[i])p=i+Math.min(1,(mid-centers[i])/(centers[i+1]-centers[i]));}
 progress=Math.max(0,Math.min(4,p));currentChapter=Math.round(progress);
 document.querySelector('#chapter-number').textContent=String(currentChapter+1).padStart(2,'0')+' / 05';
 document.querySelector('#progress-bar').style.height=(progress/4*100)+'%';
 dots.forEach((d,i)=>i===currentChapter?d.setAttribute('aria-current','location'):d.removeAttribute('aria-current'));
}
function schedule(){if(!frame)frame=requestAnimationFrame(t=>{frame=0;updateProgress();renderFrame(t)})}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',schedule);schedule();
try{
 renderer=new THREE.WebGLRenderer({canvas,antialias:!mobile.matches,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile.matches?1.35:1.65));
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0xbcc6b3,.008);
 camera=new THREE.PerspectiveCamera(44,1,.1,500);
 scene.add(new THREE.HemisphereLight(0xe4eee9,0x7a6a49,2.25));const sun=new THREE.DirectionalLight(0xffdfb6,3.1);sun.position.set(-28,36,18);scene.add(sun);
 const fill=new THREE.DirectionalLight(0x9dc8e6,.72);fill.position.set(20,15,-28);scene.add(fill);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(240,28,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color('#6b98a4')},horizon:{value:new THREE.Color('#e9d5ad')},sun:{value:new THREE.Vector3(-.62,.38,-.66).normalize()}},vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vDir;uniform vec3 top,horizon,sun;void main(){vec3 d=normalize(vDir);float h=smoothstep(-.04,.8,d.y);float s=max(dot(d,sun),0.);vec3 c=mix(horizon,top,h)+vec3(1.,.65,.3)*pow(s,36.)*.22+vec3(1.,.86,.61)*pow(s,500.)*2.;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));scene.add(sky);
 const mat=(color,roughness=.72,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const stone=mat(0xd7c5a9),dark=mat(0x756858),glass=mat(0x668b90,.23,.42),glass2=mat(0x3e686d,.32,.35),white=mat(0xe6dbc5),ground=mat(0x82916b),hedge=mat(0x385d40),trunk=mat(0x75654d),leaf=mat(0x577850),sand=mat(0xc2aa87),asphalt=mat(0x737c72),poolEdge=mat(0xf0e6d1),poolWater=mat(0x4a9e9e,.2,.3),wood=mat(0x9b7654),shadow=mat(0x4b574e);
 const boxGeo=new THREE.BoxGeometry(1,1,1),groups=new Map();
 function box(m,x,y,z,w,h,d,rot=0){if(!groups.has(m))groups.set(m,[]);groups.get(m).push([x,y,z,w,h,d,rot]);}
 const water=new THREE.Mesh(new THREE.PlaneGeometry(450,450),new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:'varying vec2 vPos;void main(){vPos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vPos;uniform float uTime;void main(){float a=sin(vPos.x*.63+vPos.y*.45+uTime*.65);float b=sin(vPos.y*2.1-vPos.x*.35-uTime*.4);float c=sin(vPos.x*2.7+vPos.y*.8+uTime*.21);float wave=.5+.18*a+.12*b+.05*c;vec3 color=mix(vec3(.11,.26,.27),vec3(.40,.61,.58),wave);gl_FragColor=vec4(color,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));water.rotation.x=-Math.PI/2;water.position.y=-.65;scene.add(water);
 // Island, limestone seawall, promenade and raised gardens.
 box(sand,0,-.36,0,31,.7,26);box(stone,0,-.03,0,30.4,.45,25.4);box(ground,0,.22,0,28.8,.18,23.8);
 box(asphalt,-10,.33,2,3.2,.08,22);box(white,-10,.39,2,.05,.018,21);
 box(stone,0,.33,10,27,.18,3);box(wood,8,.39,5.2,11,.15,9);
 function tower(x,z,w,d,floors){const floorH=1.12,H=floors*floorH;
 box(dark,x,.79,z,w+1.1,.9,d+1.1);box(glass2,x,1.4+H*.5,z,w,H,d);
 for(let i=0;i<floors;i++){let y=1.4+i*floorH;let setback=i>floors-4?.6:0;let width=w+1.15-setback,depth=d+1.2-setback;
 box(stone,x,y,z,width,.16,depth);box(glass,x,y+.43,z+depth/2-.1,width-.2,.66,.07);box(glass,x+width/2-.1,y+.43,z,.07,.66,depth-.2);
 box(glass2,x,y+.43,z-depth/2+.1,width-.2,.66,.07);box(glass2,x-width/2+.1,y+.43,z,.07,.66,depth-.2);
 for(let j=0;j<5;j++){let xx=x-w/2+.25+j*(w-.5)/4;box(white,xx,y+.47,z+d/2+.015,.065,.9,.07);box(white,xx,y+.47,z-d/2-.015,.065,.9,.07);}
 for(let j=0;j<4;j++){let zz=z-d/2+.25+j*(d-.5)/3;box(white,x+w/2+.02,y+.47,zz,.07,.9,.06);box(white,x-w/2-.02,y+.47,zz,.07,.9,.06);}
 box(dark,x-w*.28,y+.65,z+d/2+.018,.12,.88,.055);box(dark,x+w*.28,y+.65,z+d/2+.018,.12,.88,.055);
 }box(stone,x,1.4+H,z,w+1.1,.34,d+1.1);box(ground,x,1.65+H,z,w-.3,.15,d-.3);box(white,x-.8,2.1+H,z-.6,w*.48,.9,d*.42);
 box(stone,x-w/2-.05,H*.5+1.2,z,.25,H+.4,.4);box(stone,x+w/2+.05,H*.5+1.2,z,.25,H+.4,.4);
 }
 tower(-3.5,-2.4,7.3,6.5,15);tower(5.8,-4.2,5.9,5.4,11);
 // Pool with infinity edge, pergola and lounges.
 box(poolEdge,7.2,.52,5.9,9.6,.26,5.3);box(poolWater,7.2,.68,5.9,9.05,.04,4.75);
 for(let i=0;i<8;i++){box(white,3.6+i*.95,.51,9.2,.63,.16,1.55);box(white,3.6+i*.95,.75,8.73,.63,.56,.15,.0);}
 for(let i=0;i<4;i++){box(stone,10.2,.98,2+i*1.3,.18,1.3,.18);box(stone,12.3,.98,2+i*1.3,.18,1.3,.18);box(wood,11.25,1.65,2+i*1.3,2.5,.12,.18);}
 box(wood,11.25,1.67,3.95,2.55,.12,4.25);box(stone,-3.8,.47,5.5,5.5,.2,2.7);box(shadow,-3.8,.57,5.5,4.8,.07,2.2);
 for(let i=0;i<12;i++){box(hedge,-13.6,.64,-9+i*1.5,.8,.65,1.25);box(hedge,13.5,.62,-9+i*1.5,.8,.6,1.3);}
 // Palm trees: tapering trunks, curved leaf silhouettes.
 const cyl=new THREE.CylinderGeometry(.08,.15,2.9,7),leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.38,.08,.65,.26,.18,1.15,0,.22,1.5,-.26,.18,1.15,-.38,.08,.65,0,.2,.68],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();const palmMat=leaf.clone();palmMat.side=THREE.DoubleSide;
 function palm(x,z,scale,angle){const tree=new THREE.Group();tree.position.set(x,.4,z);tree.scale.setScalar(scale);tree.rotation.y=angle;const stem=new THREE.Mesh(cyl,trunk);stem.position.y=1.45;stem.rotation.z=.07;tree.add(stem);for(let j=0;j<7;j++){const l=new THREE.Mesh(leafGeo,palmMat);l.position.set(-.1,2.8,0);l.rotation.y=j*2*Math.PI/7;l.rotation.x=.38+(j%2)*.18;tree.add(l);}scene.add(tree);}
 [[-12,8,1.1,.4],[-8,8,.9,1.1],[-4,9.5,1.15,2],[.8,9.5,1,.3],[12,9.5,1.1,2],[13,-1,1.2,.8],[-12,-7,1.1,1],[-13,-2,.9,0],[-1,-10,.8,1],[9,-10,1.2,1.2]].forEach(a=>palm(...a));
 const dummy=new THREE.Object3D();for(const [m,items] of groups){const mesh=new THREE.InstancedMesh(boxGeo,m,items.length);items.forEach(([x,y,z,w,h,d,r],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,r,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});scene.add(mesh);}
 const cameras=[
 {p:[42,26,39],t:[-4,6,0]},
 {p:[22,13,25],t:[-4,8,-1]},
 {p:[16,29,12],t:[-1,4,-1]},
 {p:[15,3.6,15],t:[4.5,1.7,3.7]},
 {p:[-34,18,36],t:[-1,6,0]}];
 const pCurve=new THREE.CatmullRomCurve3(cameras.map(k=>new THREE.Vector3(...k.p)),false,'centripetal'),tCurve=new THREE.CatmullRomCurve3(cameras.map(k=>new THREE.Vector3(...k.t)),false,'centripetal');
 let introStart=performance.now(),lastWidth=0,lastHeight=0;
 renderFrame=(now)=>{const w=innerWidth,h=innerHeight;if(w!==lastWidth||h!==lastHeight){lastWidth=w;lastHeight=h;camera.aspect=w/h;camera.fov=mobile.matches?57:44;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
 const motionOff=reduced.matches;const p=motionOff?currentChapter/4:progress/4;const pos=pCurve.getPoint(p),target=tCurve.getPoint(p);if(mobile.matches){target.y+=2.8;target.x+=1.5;pos.multiplyScalar(1.04);}
 let intro=motionOff||progress>.03?1:Math.min(1,(now-introStart)/1550);let ease=1-Math.pow(1-intro,3);pos.lerpVectors(pos.clone().multiplyScalar(1.13),pos,ease);camera.position.copy(pos);camera.lookAt(target);water.material.uniforms.uTime.value=motionOff?0:progress*4+(1-intro)*2;renderer.render(scene,camera);world.dataset.ready='true';world.dataset.chapter=String(currentChapter);world.dataset.camera=pos.toArray().map(n=>n.toFixed(2)).join(',');if(intro<1)schedule();};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();world.dataset.ready='false';renderFrame=()=>{}});schedule();
}catch(e){world.dataset.ready='false';world.dataset.fallback='true';console.warn('VELORA: WebGL unavailable; original illustration fallback active.');}
