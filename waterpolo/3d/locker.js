// The locker room, where you see a player without the cap. It shares the match's renderer and swimmers.
// Metres, y up, the floor at 0. The player stands in the middle; the lockers are along the back wall.
import * as T from './three.min.js';
import {geo,image} from './swimmer.js';
const V3=T.Vector3,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>(t=cl(t,0,1),t*t*(3-2*t)),lp=(a,b,t)=>a+(b-a)*t,K=.92,HIP=1.12*K;
export async function create({r,kit}){
 const {Swimmer,POSES,copy,mixTo}=kit;let seed=9;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const SZ=new T.Vector2(),GREY=new T.Color('#46616b'),S=new T.Scene();S.background=new T.Color('#20303a');
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...o}),add=(g,m,p,sh=1,par=S)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.castShadow=o.receiveShadow=!!sh;par.add(o);return o};
 const cv=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
 /* ---------- room ---------- */
 const tiles=(a,b,g,n)=>(c,w,h)=>{c.fillStyle=g;c.fillRect(0,0,w,h);const s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){c.fillStyle=R()<.8?a:b;c.fillRect(i*s+1.5,j*s+1.5,s-3,s-3);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(i*s+1.5,j*s+1.5,s-3,3)}};
 const fl=add(new T.PlaneGeometry(9,7),M('#fff',{map:cv(512,512,tiles('#8fa9b0','#87a2aa','#5f7a83',4),[4.5,3.5]),roughness:.22}),[0,0,.6]);fl.rotation.x=-Math.PI/2;
 const BZ=-1.75,wall=M('#fff',{map:cv(512,512,tiles('#e9f1f0','#e0ebea','#b6c8ca',8),[4.5,1.6]),roughness:.28});
 add(new T.PlaneGeometry(9,3.2),wall,[0,1.6,BZ]);for(const s of[-1,1]){const m=add(new T.PlaneGeometry(7,3.2),wall,[s*3.4,1.6,.6]);m.rotation.y=-s*Math.PI/2}
 add(new T.PlaneGeometry(9,7),M('#dfe6e6',{roughness:.95}),[0,3.05,.6],0).rotation.x=Math.PI/2;
 const strip=new T.MeshBasicMaterial({color:new T.Color('#f4fbff').multiplyScalar(3.2)});for(const x of[-1.7,0,1.7])add(new T.BoxGeometry(.16,.05,2.6),strip,[x,3.0,.1],0);
 // lockers in the team's colour, each with a number plate, vents and a handle
 const LW=.46,LN=11,doorM=[],door=(n)=>cv(256,1024,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);const q=c.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(0,0,0,.20)');q.addColorStop(.06,'rgba(255,255,255,.16)');q.addColorStop(.94,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.30)');c.fillStyle=q;c.fillRect(0,0,w,h);for(const y0 of[70,850])for(let i=0;i<5;i++){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(64,y0+i*20,128,8);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(64,y0+8+i*20,128,3)}c.fillStyle='#f4f7f7';c.fillRect(88,214,80,58);c.fillStyle='#12303a';c.font='800 46px Rubik,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,128,245)});
 const steel=M('#cfd6d8',{metalness:1,roughness:.3});for(let i=0;i<LN;i++){const x=(i-(LN-1)/2)*(LW+.012),m=M('#0b6f86',{map:door(i+1),roughness:.34,metalness:.15});doorM.push(m);add(new T.BoxGeometry(LW,1.86,.03),m,[x,1.05,BZ+.50]);add(new T.BoxGeometry(.018,.13,.02),steel,[x+.15,1.10,BZ+.525])}
 const shell=M('#26363c',{roughness:.5});add(new T.BoxGeometry(LN*(LW+.012)+.04,1.94,.48),shell,[0,1.05,BZ+.24]);add(new T.BoxGeometry(LN*(LW+.012)+.04,.09,.44),shell,[0,.045,BZ+.24]);
 // the club's name above the lockers
 const nameC=document.createElement('canvas');nameC.width=2048;nameC.height=256;const nameT=new T.CanvasTexture(nameC);nameT.colorSpace=T.SRGBColorSpace;nameT.anisotropy=8;add(new T.PlaneGeometry(4.6,.575),new T.MeshStandardMaterial({map:nameT,transparent:true,roughness:.5}),[0,2.42,BZ+.012],0);
 // a bench with a towel, the ball and the cap
 const wood=M('#fff',{map:cv(512,128,(c,w,h)=>{c.fillStyle='#b98754';c.fillRect(0,0,w,h);for(let i=0;i<160;i++){c.fillStyle=`rgba(${R()<.5?'80,45,15':'240,200,140'},${R()*.16})`;c.fillRect(0,R()*h,w,1+R()*2)}},[3,1]),roughness:.45}),BY=.46,BZZ=-.80;for(let i=0;i<3;i++)add(new T.BoxGeometry(3.3,.035,.105),wood,[0,BY,BZZ+(i-1)*.118]);for(const x of[-1.35,0,1.35]){add(new T.BoxGeometry(.05,BY,.05),steel,[x,BY/2-.01,BZZ-.10]);add(new T.BoxGeometry(.05,BY,.05),steel,[x,BY/2-.01,BZZ+.10])}
 const towel=[];for(let i=0;i<3;i++){const m=M(i===1?'#ffffff':'#d32a1e',{roughness:1});towel.push(m);const g=new T.CapsuleGeometry(.022,.24,4,10);g.rotateZ(Math.PI/2);g.scale(1,1,4.2);add(g,m,[1.05,BY+.042+i*.042,BZZ])}
 const ballT=cv(1024,512,(c,w,h)=>{c.fillStyle='#e9d51c';c.fillRect(0,0,w,h);c.strokeStyle='#1b3f9c';c.lineWidth=9;for(let i=0;i<4;i++){c.beginPath();c.ellipse((i+.5)*w/4,h/2,w/11,h*.36,0,0,7);c.stroke()}c.strokeStyle='#3a3510';c.lineWidth=4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*w/4,0);c.lineTo(i*w/4,h);c.stroke()}}),ball=add(new T.SphereGeometry(.108,40,28),M('#fff',{map:ballT,roughness:.5}),[-.62,BY+.126,BZZ]);ball.rotation.set(.5,.9,.2);const ballPics={0:ballT};
 /* ---------- light ---------- */
 S.add(new T.HemisphereLight('#eaf6fb','#6f8086',.55));const key=new T.SpotLight('#fff6ea',34,9,.62,.8,2);key.position.set(-1.2,2.9,2.2);key.target.position.set(0,1,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.camera.near=.8;key.shadow.camera.far=7;S.add(key,key.target);
 const rim=new T.SpotLight('#cfeaff',20,7,.8,.9,2);rim.position.set(1.7,2.7,-1.0);rim.target.position.set(0,1.3,0);S.add(rim,rim.target);const fill=new T.PointLight('#fff',4,7,2);fill.position.set(1.6,1.6,2.4);S.add(fill);for(const x of[-1.7,1.7]){const l=new T.PointLight('#f0f8ff',3.2,5,2);l.position.set(x,2.7,-.3);S.add(l)}
 {const p=new T.PMREMGenerator(r);S.environment=p.fromScene(S,.02,.05,30,{position:new V3(0,1.3,.9),size:256}).texture;S.environmentIntensity=.55;p.dispose()}
 /* ---------- the player ---------- */
 const man=new Swimmer();man.rig.fine=true;man.eyes.material.emissiveIntensity=.10;man.g.scale.setScalar(K);man.g.position.set(0,HIP,0);man.feet={L:[.115,-1.05,.05,0],R:[-.115,-1.05,.02,0]};man.leg=0;man.kick=0;S.add(man.g);man.g.visible=false;
 const cap=new T.Mesh(man.cap.geometry,man.cap.material);cap.castShadow=true;S.add(cap);
 const LAY=9,LIFT={short01:.009,short02:.007,short04:.006,ponytail01:.005,blunt:.006,braid01:.005,long01:.007};const tex={},geos={};const files={};async function hair(style,body){if(!LIFT[style])return null;let s;try{s=await(files[style]=files[style]||fetch(new URL(`./hair/${style}.json`,import.meta.url)).then(x=>{if(!x.ok)throw x.status;return x.json()}))}catch(e){files[style]=null;return null}const b=s.b[body];if(!b)return null;tex[style]=tex[style]||image(s.t,'webp',false);const k=style+body;if(!geos[k]){const q=geo({...s,...b}),g=new T.InstancedBufferGeometry();g.index=q.index;for(const n in q.attributes)g.setAttribute(n,q.attributes[n]);g.boundingSphere=q.boundingSphere;g.setAttribute('ly',new T.InstancedBufferAttribute(Float32Array.from({length:LAY},(_,i)=>i/(LAY-1)),1));g.instanceCount=LAY;geos[k]=g}return[geos[k],await tex[style]]}
 const STAND={...copy(POSES.BASE),hy:-.012,p:.02,b:.03,np:.02,R:[-.15,-.50,.05],L:[.15,-.50,.05],Re:[-.7,0,-.8],Le:[.7,0,-.8],Rp:[.9,0,-.2],Lp:[-.9,0,-.2],Rf:.35,Lf:.35,kk:.3};
 /* ---------- picture ---------- */
 const cam=new T.PerspectiveCamera(30,1,.05,30),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),fin=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},fade:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t;uniform float fade;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb;vec2 v=u-.5;gl_FragColor=vec4(c*(1.-.55*dot(v,v))*fade,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),quad=new T.Mesh(new T.PlaneGeometry(2,2),fin);quad.frustumCulled=false;qs.add(quad);
 let rt=null,H2=1,ratio=1,view={x:0,y:0,w:1,h:1},t=0,yaw=.35,turn=.35,near=0,want=0,sq=0,sqT=0,joy=0,fade=0,tick=0;const Q=copy(STAND),eye=new V3(),look=new V3(),A=new V3();
 function place(v,h,rat){const ch=!rt||rat!==ratio||Math.abs(v.w-view.w)>1||Math.abs(v.h-view.h)>1;view=v;H2=h;ratio=rat;if(!ch)return;const w=Math.max(8,Math.floor(v.w*rat)),q=Math.max(8,Math.floor(v.h*rat));rt?.dispose();rt=new T.WebGLRenderTarget(w,q,{type:T.HalfFloatType,samples:4});cam.aspect=w/q}
 const API={place,
  // p: the player's looks, club: name and colours
  setBall(i,draw,rough,metal){const m=ball.material;m.map=ballPics[i]??=cv(1024,512,draw);m.roughness=rough??.5;m.metalness=metal??0},
  async show(p,club){const my=++tick;man.dress({kit:club.kit,v:p.body,tone:p.tone,deep:p.deep,col:club.c,ink:club.k,num:p.num,blue:p.blue,legs:'#1c222c',face:p.face,hair:p.hair});const u=man.body.material.userData.u;u.civ.value=1;man.brow.material.emissive.set(p.hair).multiplyScalar(.55);u.tone.value.r*=1.16;u.tone.value.g*=1.06;
   const w=await hair(p.style,p.body);if(my!==tick)return;man.wig(w,p.style==='bald'?0:p.style==='buzz'?.85:1,LIFT[p.style]);man.g.visible=true;man.cap.visible=false;cap.geometry=man.cap.geometry;cap.geometry.computeBoundingBox();const b=cap.geometry.boundingBox;cap.position.set(.42-(b.min.x+b.max.x)/2,BY+.018-b.min.y-.075,BZZ-(b.min.z+b.max.z)/2);
   doorM.forEach((m,i)=>m.color.set(i%2?club.k:club.c).lerp(GREY,.12));towel.forEach((m,i)=>m.color.set(i===1?club.k:club.c));
   const c=nameC.getContext('2d');c.clearRect(0,0,2048,256);c.font='800 170px Rubik,Arial Black,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#12303a';c.fillText(club.n.toUpperCase(),1024,136,2000);nameT.needsUpdate=true;fade=0},
  spin(d){turn+=d},face(on){want=on?1:0;if(on===undefined)return want;turn=.35},squat(){sqT=1},cheer(){joy=2.2},
  frame(o){const dt=Math.min(.1,o.dt);t+=dt;fade=o.calm?1:Math.min(1,fade+dt*4);yaw+=(turn-yaw)*(1-Math.exp(-9*dt));near+=(want-near)*(o.calm?1:1-Math.exp(-6*dt));sqT=Math.max(0,sqT-dt*5.5);sq+=(ease(sqT)-sq)*(1-Math.exp(-22*dt));joy=Math.max(0,joy-dt);
   mixTo(Q,STAND,1);const br=Math.sin(t*1.6);Q.b=.03+.012*br;Q.np=.02+.015*Math.sin(t*.7);Q.ny=(1-near)*.18*Math.sin(t*.43);
   // now and then the hands go to the hips
   const h=ease((Math.sin(t*.32)-.25)*3),m=(k,v,w)=>{for(let i=0;i<3;i++)Q[k][i]=lp(Q[k][i],v[i],w)};m('R',[-.17,-.43,.06],h);m('L',[.17,-.43,.06],h);
   if(sq>.002){Q.hy-=.42*sq;Q.p+=.42*sq;m('R',[-.05,-.05,.52],sq);m('L',[.05,-.05,.52],sq);m('Rp',[0,-1,.2],sq);m('Lp',[0,-1,.2],sq)}
   const j=ease(joy*3)*ease((2.2-joy)*5);if(j>0){m('R',[-.20,.42,.14],j);m('L',[.20,.42,.14],j);m('Rp',[.3,.1,1],j);m('Lp',[-.3,.1,1],j);Q.Rf=Q.Lf=lp(.35,1,j)}
   man.g.rotation.y=yaw;man.apply(Q,14,dt||1);man.body.material.userData.u.smile.value=(man.v>2?.75:1.35)+.3*j-.6*sq;man.mood(Math.max(dt,1e-4),.45*j,.15*sq);man.g.updateMatrixWorld();
   // far enough back for the whole body in any shape of window, or close enough to see the face
   const a=cam.aspect,ta=Math.tan(15*Math.PI/180),far=Math.max(1.06/ta,.62/(ta*a)),cl2=Math.max(.27/ta,.22/(ta*a)),d=lp(far,cl2,near),y=lp(1.0,1.66*(man.v>2?.955:1),near);eye.set(.10*d,y+lp(.22,.02,near),d);look.set(0,y,0);cam.fov=30;cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();man.sun(A.set(-.4,.7,.6).normalize().transformDirection(cam.matrixWorldInverse));
   if(API.dry)return;fin.uniforms.fade.value=ease(fade);r.setRenderTarget(rt);r.render(S,cam);fin.uniforms.t.value=rt.texture;r.setRenderTarget(null);r.setViewport(view.x,H2-view.y-view.h,view.w,view.h);r.render(qs,qc);r.getSize(SZ);r.setViewport(0,0,SZ.x,SZ.y)},
  dry:false,man};
 return API}
