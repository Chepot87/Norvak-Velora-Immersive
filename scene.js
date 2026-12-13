import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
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
 // Original generated material maps: no third-party downloads or licenses.
 const noiseCanvas=document.createElement('canvas');noiseCanvas.width=noiseCanvas.height=256;const nc=noiseCanvas.getContext('2d');const pixels=nc.createImageData(256,256);let seed=7263;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};for(let y=0;y<256;y++)for(let x=0;x<256;x++){let i=(y*256+x)*4;let v=Math.round(225+rand()*22+6*Math.sin(x*.13+y*.08));pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}nc.putImageData(pixels,0,0);const limestone=new THREE.CanvasTexture(noiseCanvas);limestone.colorSpace=THREE.SRGBColorSpace;limestone.wrapS=limestone.wrapT=THREE.RepeatWrapping;limestone.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());stone.map=limestone;stone.roughness=.83;white.map=limestone;
 const envCanvas=document.createElement('canvas');envCanvas.width=512;envCanvas.height=256;const ec=envCanvas.getContext('2d');const gr=ec.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#54778f');gr.addColorStop(.43,'#c7dbe0');gr.addColorStop(.5,'#f5e6cd');gr.addColorStop(.56,'#648b8a');gr.addColorStop(1,'#263b3b');ec.fillStyle=gr;ec.fillRect(0,0,512,256);const glow=ec.createRadialGradient(100,108,0,100,108,55);glow.addColorStop(0,'#fff8dc');glow.addColorStop(1,'#fff8dc00');ec.fillStyle=glow;ec.fillRect(0,0,512,256);const env=new THREE.CanvasTexture(envCanvas);env.colorSpace=THREE.SRGBColorSpace;env.mapping=THREE.EquirectangularReflectionMapping;const pmrem=new THREE.PMREMGenerator(renderer);const envTarget=pmrem.fromEquirectangular(env);scene.environment=envTarget.texture;env.dispose();pmrem.dispose();glass.roughness=.13;glass.metalness=.65;glass.envMapIntensity=1.15;glass2.roughness=.23;glass2.metalness=.6;glass2.envMapIntensity=.9;
 const boxGeo=new THREE.BoxGeometry(1,1,1),roundedGeo=new RoundedBoxGeometry(1,1,1,1,.035),groups=new Map();const floorTargets=[];const towerInfo={A:{x:-3.5,z:-2.4,w:7.3,d:6.5,n:15},B:{x:5.8,z:-4.2,w:5.9,d:5.4,n:11}};const teak=mat(0x8c6e50,.77),bronze=mat(0x95816a,.35,.68),recess=mat(0x2d3e39,.85);let selectedFloor=null,selectedTower='A',blueprintMode=false;
 function box(m,x,y,z,w,h,d,rot=0){if(!groups.has(m))groups.set(m,[]);groups.get(m).push([x,y,z,w,h,d,rot]);}
 const water=new THREE.Mesh(new THREE.PlaneGeometry(450,450),new THREE.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:'varying vec2 vPos;void main(){vPos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vPos;uniform float uTime;void main(){float a=sin(vPos.x*.63+vPos.y*.45+uTime*.65);float b=sin(vPos.y*2.1-vPos.x*.35-uTime*.4);float c=sin(vPos.x*2.7+vPos.y*.8+uTime*.21);float wave=.5+.18*a+.12*b+.05*c;vec3 color=mix(vec3(.11,.26,.27),vec3(.40,.61,.58),wave);gl_FragColor=vec4(color,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));water.rotation.x=-Math.PI/2;water.position.y=-.65;scene.add(water);
 // Island, limestone seawall, promenade and raised gardens.
 box(sand,0,-.36,0,31,.7,26);box(stone,0,-.03,0,30.4,.45,25.4);box(ground,0,.22,0,28.8,.18,23.8);
 box(asphalt,-10,.33,2,3.2,.08,22);box(white,-10,.39,2,.05,.018,21);
 box(stone,0,.33,10,27,.18,3);box(wood,8,.39,5.2,11,.15,9);
 function tower(x,z,w,d,floors,id){const floorH=1.12,H=floors*floorH;
 box(dark,x,.79,z,w+1.1,.9,d+1.1);box(glass2,x,1.4+H*.5,z,w,H,d);
 for(let i=0;i<floors;i++){let y=1.4+i*floorH;let setback=i>floors-4?.6:0;let width=w+1.15-setback,depth=d+1.2-setback;
 box(stone,x,y,z,width,.16,depth);box(recess,x,y-.105,z,width-.11,.07,depth-.11);box(teak,x,y-.06,z+depth/2-.42,width-.35,.045,.72);box(glass,x,y+.43,z+depth/2-.1,width-.2,.66,.07);box(bronze,x,y+.78,z+depth/2-.1,width-.14,.045,.075);box(bronze,x+width/2-.1,y+.78,z,.075,.045,depth-.15);for(let k=1;k<4;k++){box(bronze,x-width/2+k*width/4,y+.44,z+depth/2-.08,.045,.67,.07);}const hit=new THREE.Mesh(boxGeo,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));hit.position.set(x,y+.53,z);hit.scale.set(width,1.04,depth);hit.userData={tower:id,floor:i+1};hit.updateMatrixWorld(true);floorTargets.push(hit);box(glass,x+width/2-.1,y+.43,z,.07,.66,depth-.2);
 box(glass2,x,y+.43,z-depth/2+.1,width-.2,.66,.07);box(glass2,x-width/2+.1,y+.43,z,.07,.66,depth-.2);
 for(let j=0;j<5;j++){let xx=x-w/2+.25+j*(w-.5)/4;box(white,xx,y+.47,z+d/2+.015,.065,.9,.07);box(white,xx,y+.47,z-d/2-.015,.065,.9,.07);}
 for(let j=0;j<4;j++){let zz=z-d/2+.25+j*(d-.5)/3;box(white,x+w/2+.02,y+.47,zz,.07,.9,.06);box(white,x-w/2-.02,y+.47,zz,.07,.9,.06);}
 box(dark,x-w*.28,y+.65,z+d/2+.018,.12,.88,.055);box(dark,x+w*.28,y+.65,z+d/2+.018,.12,.88,.055);
 }box(stone,x,1.4+H,z,w+1.1,.34,d+1.1);box(ground,x,1.65+H,z,w-.3,.15,d-.3);box(white,x-.8,2.1+H,z-.6,w*.48,.9,d*.42);
 box(stone,x-w/2-.05,H*.5+1.2,z,.25,H+.4,.4);box(stone,x+w/2+.05,H*.5+1.2,z,.25,H+.4,.4);
 }
 tower(-3.5,-2.4,7.3,6.5,15,'A');tower(5.8,-4.2,5.9,5.4,11,'B');
 // Pool with infinity edge, pergola and lounges.
 box(poolEdge,7.2,.52,5.9,9.6,.26,5.3);box(poolWater,7.2,.68,5.9,9.05,.04,4.75);
 for(let i=0;i<8;i++){box(white,3.6+i*.95,.51,9.2,.63,.16,1.55);box(white,3.6+i*.95,.75,8.73,.63,.56,.15,.0);}
 for(let i=0;i<4;i++){box(stone,10.2,.98,2+i*1.3,.18,1.3,.18);box(stone,12.3,.98,2+i*1.3,.18,1.3,.18);box(wood,11.25,1.65,2+i*1.3,2.5,.12,.18);}
 box(wood,11.25,1.67,3.95,2.55,.12,4.25);box(stone,-3.8,.47,5.5,5.5,.2,2.7);box(shadow,-3.8,.57,5.5,4.8,.07,2.2);
 for(let i=0;i<12;i++){box(hedge,-13.6,.64,-9+i*1.5,.8,.65,1.25);box(hedge,13.5,.62,-9+i*1.5,.8,.6,1.3);}
 // Palm trees: tapering trunks, curved leaf silhouettes.
 const cyl=new THREE.CylinderGeometry(.08,.15,2.9,7),leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.38,.08,.65,.26,.18,1.15,0,.22,1.5,-.26,.18,1.15,-.38,.08,.65,0,.2,.68],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();const palmMat=leaf.clone();palmMat.side=THREE.DoubleSide;
 const palmStems=[],palmLeaves=[];function palm(x,z,scale,angle){const tree=new THREE.Group();tree.position.set(x,.4,z);tree.scale.setScalar(scale);tree.rotation.y=angle;const stem=new THREE.Mesh(cyl,trunk);stem.position.y=1.45;stem.rotation.z=.07;tree.add(stem);for(let j=0;j<7;j++){const l=new THREE.Mesh(leafGeo,palmMat);l.position.set(-.1,2.8,0);l.rotation.y=j*2*Math.PI/7;l.rotation.x=.38+(j%2)*.18;tree.add(l);}tree.updateMatrixWorld(true);palmStems.push(stem.matrixWorld.clone());for(const child of tree.children.slice(1))palmLeaves.push(child.matrixWorld.clone());}
 [[-12,8,1.1,.4],[-8,8,.9,1.1],[-4,9.5,1.15,2],[.8,9.5,1,.3],[12,9.5,1.1,2],[13,-1,1.2,.8],[-12,-7,1.1,1],[-13,-2,.9,0],[-1,-10,.8,1],[9,-10,1.2,1.2]].forEach(a=>palm(...a));for(const [geo,material,matrices] of [[cyl,trunk,palmStems],[leafGeo,palmMat,palmLeaves]]){const inst=new THREE.InstancedMesh(geo,material,matrices.length);matrices.forEach((m,i)=>inst.setMatrixAt(i,m));scene.add(inst);}
 const dummy=new THREE.Object3D();for(const [m,items] of groups){const mesh=new THREE.InstancedMesh(m===stone?roundedGeo:boxGeo,m,items.length);items.forEach(([x,y,z,w,h,d,r],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,r,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});scene.add(mesh);}
 const cameras=[
 {p:[42,26,39],t:[-4,6,0]},
 {p:[22,13,25],t:[-4,8,-1]},
 {p:[16,29,12],t:[-1,4,-1]},
 {p:[15,3.6,15],t:[4.5,1.7,3.7]},
 {p:[-34,18,36],t:[-1,6,0]}];
 const pCurve=new THREE.CatmullRomCurve3(cameras.map(k=>new THREE.Vector3(...k.p)),false,'centripetal'),tCurve=new THREE.CatmullRomCurve3(cameras.map(k=>new THREE.Vector3(...k.t)),false,'centripetal');
 const blueprintScene=new THREE.Scene();blueprintScene.background=new THREE.Color(0x0b233d);const edgeGeometry=new THREE.EdgesGeometry(boxGeo),lineMaterial=new THREE.LineBasicMaterial({color:0x83c9ea,transparent:true,opacity:.72});for(const target of floorTargets){const line=new THREE.LineSegments(edgeGeometry,lineMaterial);line.position.copy(target.position);line.scale.copy(target.scale);blueprintScene.add(line);}const grid=new THREE.GridHelper(52,26,0x427fa2,0x244a6c);blueprintScene.add(grid);const blueprintHighlight=new THREE.LineSegments(edgeGeometry,new THREE.LineBasicMaterial({color:0xffdc99}));blueprintHighlight.visible=false;blueprintScene.add(blueprintHighlight);addEventListener('velora:blueprint',e=>{blueprintMode=Boolean(e.detail);schedule();});const highlight=new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo),new THREE.LineBasicMaterial({color:0xffdd9d,depthTest:true,transparent:true,opacity:1}));highlight.visible=false;scene.add(highlight);
 function showFloor(tower,floor){const info=towerInfo[tower];if(!info||!Number.isInteger(floor)||floor<1||floor>info.n){selectedFloor=null;highlight.visible=false;schedule();return;}selectedTower=tower;selectedFloor=floor;const y=1.4+(floor-1)*1.12;highlight.position.set(info.x,y+.49,info.z);highlight.scale.set(info.w+1.26,1.03,info.d+1.31);highlight.visible=true;blueprintHighlight.position.copy(highlight.position);blueprintHighlight.scale.copy(highlight.scale);blueprintHighlight.visible=true;world.dataset.selectedFloor=tower+'-'+floor;schedule();}
 addEventListener('velora:floor',e=>showFloor(e.detail.tower,e.detail.floor));
 const ray=new THREE.Raycaster();let down=null;
 document.addEventListener('pointerdown',e=>{if(!e.isPrimary&&e.pointerType)return;if(e.button!==0||e.target.closest('button,a,select,input,.copy,.tower-panel'))return;down={id:e.pointerId,x:e.clientX,y:e.clientY,scroll:scrollY,time:performance.now()};});
 document.addEventListener('pointercancel',()=>{down=null;});
 document.addEventListener('pointerup',e=>{const start=down;down=null;if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>9||Math.abs(scrollY-start.scroll)>5||performance.now()-start.time>650||currentChapter!==1||e.target.closest('button,a,select,input,.copy,.tower-panel'))return;ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);const hit=ray.intersectObjects(floorTargets,false)[0];if(hit){showFloor(hit.object.userData.tower,hit.object.userData.floor);dispatchEvent(new CustomEvent('velora:pick',{detail:hit.object.userData}));}});

 addEventListener('velora:light',e=>{const sunset=e.detail==='sunset';sun.color.set(sunset?0xffad68:0xffdfb6);sun.intensity=sunset?2.6:3.1;sun.position.set(sunset?-38:-28,sunset?12:36,18);fill.intensity=sunset?.5:.72;sky.material.uniforms.top.value.set(sunset?'#554c78':'#6b98a4');sky.material.uniforms.horizon.value.set(sunset?'#ffb482':'#e9d5ad');sky.material.uniforms.sun.value.set(-.62,sunset?.11:.38,-.66).normalize();glass2.emissive.set(sunset?0x8e5728:0x000000);glass2.emissiveIntensity=sunset?.25:0;world.dataset.light=sunset?'sunset':'day';schedule();});
 // Cross-dissolve both real-time views only during the transition; steady frames render once.
 const transitionA=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,type:THREE.HalfFloatType}),transitionB=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,type:THREE.HalfFloatType});
 const composite=new THREE.Scene(),screenCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const blendMaterial=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:true,uniforms:{a:{value:transitionA.texture},b:{value:transitionB.texture},mixValue:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;uniform sampler2D a,b;uniform float mixValue;void main(){gl_FragColor=mix(texture2D(a,vUv),texture2D(b,vUv),mixValue);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 composite.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),blendMaterial));
 let introStart=performance.now(),lastWidth=0,lastHeight=0,lastTime=0,visualProgress=null,blend=0,blendElapsed=0,blendFrom=0,blendGoal=0,focusWeight=0,focusPosition=null;
 const smooth=(a,b,t)=>a+(b-a)*t;

 renderFrame=(now)=>{const w=innerWidth,h=innerHeight;if(w!==lastWidth||h!==lastHeight){lastWidth=w;lastHeight=h;camera.aspect=w/h;camera.fov=mobile.matches?57:44;camera.updateProjectionMatrix();renderer.setSize(w,h,false);const pixelRatio=Math.min(renderer.getPixelRatio(),1,1280/w,900/h);transitionA.setSize(Math.max(1,Math.round(w*pixelRatio)),Math.max(1,Math.round(h*pixelRatio)));transitionB.setSize(transitionA.width,transitionA.height);}
 const motionOff=reduced.matches;const dt=lastTime?Math.min(.05,Math.max(.001,(now-lastTime)/1000)):.016;lastTime=now;
 const goal=motionOff?currentChapter/4:progress/4;if(visualProgress===null||motionOff||Math.abs(goal-visualProgress)>.65)visualProgress=goal;else visualProgress=smooth(visualProgress,goal,1-Math.exp(-dt*12));if(Math.abs(goal-visualProgress)<.0005)visualProgress=goal;const p=visualProgress;const pos=pCurve.getPoint(p),target=tCurve.getPoint(p);if(mobile.matches){target.y+=2.8;target.x+=1.5;pos.multiplyScalar(1.04);}
 let intro=motionOff||progress>.03?1:Math.min(1,(now-introStart)/1550);let ease=1-Math.pow(1-intro,3);pos.lerpVectors(pos.clone().multiplyScalar(1.13),pos,ease);const wantFocus=selectedFloor!==null&&currentChapter===1?.42:0;focusWeight=motionOff?wantFocus:smooth(focusWeight,wantFocus,1-Math.exp(-dt*10));if(Math.abs(focusWeight-wantFocus)<.001)focusWeight=wantFocus;
 if(selectedFloor!==null){const info=towerInfo[selectedTower],focus=new THREE.Vector3(info.x,1.4+(selectedFloor-.5)*1.12,info.z);if(!focusPosition||motionOff)focusPosition=focus;else focusPosition.lerp(focus,1-Math.exp(-dt*12));if(focusPosition.distanceTo(focus)<.01)focusPosition.copy(focus);target.lerp(focusPosition,focusWeight);}
 camera.position.copy(pos);camera.lookAt(target);camera.updateMatrixWorld(true);water.material.uniforms.uTime.value=motionOff?0:p*16+(1-intro)*2;
 const wanted=blueprintMode&&currentChapter===1?1:0;if(wanted!==blendGoal){blendElapsed=0;blendFrom=blend;blendGoal=wanted;}blendElapsed+=dt;const phase=motionOff?1:Math.min(1,blendElapsed/.52);blend=smooth(blendFrom,blendGoal,phase*phase*(3-2*phase));let calls=0;
 if(blend>0&&blend<1){renderer.setRenderTarget(transitionA);renderer.render(scene,camera);calls+=renderer.info.render.calls;renderer.setRenderTarget(transitionB);renderer.render(blueprintScene,camera);calls+=renderer.info.render.calls;renderer.setRenderTarget(null);blendMaterial.uniforms.mixValue.value=blend;renderer.render(composite,screenCamera);calls+=renderer.info.render.calls;}else{renderer.setRenderTarget(null);renderer.render(blend===1?blueprintScene:scene,camera);calls=renderer.info.render.calls;}
 world.dataset.blueprint=String(blend===1);world.dataset.blend=blend.toFixed(3);world.dataset.calls=String(calls);world.dataset.ready='true';world.dataset.chapter=String(currentChapter);world.dataset.camera=pos.toArray().map(n=>n.toFixed(2)).join(',');if(intro<1||visualProgress!==goal||blend!==blendGoal||focusWeight!==wantFocus||(focusPosition&&selectedFloor!==null&&focusPosition.distanceTo(new THREE.Vector3(towerInfo[selectedTower].x,1.4+(selectedFloor-.5)*1.12,towerInfo[selectedTower].z))>=.01))schedule();};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();world.dataset.ready='false';renderFrame=()=>{}});schedule();
}catch(e){world.dataset.ready='false';world.dataset.fallback='true';console.warn('VELORA: WebGL unavailable; original illustration fallback active.');}
