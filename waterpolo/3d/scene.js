// Draws a match in 3D. It only reads the match state, so the rules and controls are the same as in the simple look.
// Match axes: x along the pool, y across it, z up. Here they become x, z and y.
import * as T from './three.min.js';
import {makeWater,PX,PZ,SKY} from './water.js';
import {loadKit,SC} from './swimmer.js';
const V3=T.Vector3,BR=.165,BALL=.8,FPS=1.32,BACK=.75;
export async function create({canvas,HX,HY,GW,GH,boards,crowd=true}){
 const D=await(await fetch(new URL('./swimmers.json',import.meta.url))).json();
 const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.92;r.info.autoReset=false;
 let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,cl=(v,a,b)=>v<a?a:v>b?b:v;
 const S=new T.Scene(),sunDir=new V3(-.42,.80,.43).normalize(),W3=makeWater(r,sunDir),kit=await loadKit(D,W3.waves,sunDir),{Swimmer,at,hero,crawl,LEN,POSES,mixTo,copy}=kit;
 const envs=[];
 // light: a bright sky that everything reflects, and the sun
 {const sky=new T.Scene();sky.add(new T.Mesh(new T.SphereGeometry(10,32,20),new T.ShaderMaterial({side:T.BackSide,toneMapped:false,uniforms:{sun:{value:sunDir},dusk:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;${SKY}void main(){vec3 n=normalize(d);gl_FragColor=vec4(n.y>0.?skyCol(n):mix(vec3(.45,.55,.58),vec3(.10,.42,.50),smoothstep(0.,-.35,n.y)),1.);}`})));const p=new T.PMREMGenerator(r),u=sky.children[0].material.uniforms;envs.push(p.fromScene(sky,.02).texture);u.dusk.value=1;envs.push(p.fromScene(sky,.02).texture);S.environment=envs[0];S.environmentIntensity=.62}
 const sun=new T.DirectionalLight('#fff0d8',3.0);sun.castShadow=true;sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;S.add(sun,sun.target);
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,...o}),add=(g,m,p,cast=true,par=S)=>{const x=new T.Mesh(g,m);x.position.set(...p);x.castShadow=cast;x.receiveShadow=true;par.add(x);return x};
 const cv=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
 const tiles=(a,b,line,j=8)=>(c,w,h)=>{const n=8,s=w/n;c.fillStyle=line;c.fillRect(0,0,w,h);for(let y=0;y<n;y++)for(let x=0;x<n;x++){c.fillStyle=R()<.5?a:b;c.fillRect(x*s+1.5,y*s+1.5,s-3,s-3);c.fillStyle=`rgba(0,0,0,${R()*j/100})`;c.fillRect(x*s+1.5,y*s+1.5,s-3,s-3)}};
 // pool shell
 const bed=add(new T.PlaneGeometry(PX*2,PZ*2),M('#fff',{roughness:.9,map:cv(512,512,tiles('#8fd6e2','#9bdde7','#d9f3f5',10),[12,8])}),[0,-2.3,0],false);bed.rotation.x=-Math.PI/2;
 const wt=cv(512,512,tiles('#7fcbdc','#8bd3e2','#d2eff3',10),[12,1]);for(const[x,z,ry,w]of[[0,-PZ,0,PX*2],[0,PZ,Math.PI,PX*2],[-PX,0,Math.PI/2,PZ*2],[PX,0,-Math.PI/2,PZ*2]]){const m=add(new T.PlaneGeometry(w,2.7),M('#fff',{map:wt,roughness:.7}),[x,-1.05,z],false);m.rotation.y=ry}
 for(const z of[-7.5,-4.5,-1.5,1.5,4.5,7.5]){const m=add(new T.PlaneGeometry(PX*2-2,.28),M('#123c5e'),[0,-2.29,z],false);m.rotation.x=-Math.PI/2}
 for(const[x,c]of[[-HX+6,'#e8b400'],[HX-6,'#e8b400'],[-HX+2,'#c8241a'],[HX-2,'#c8241a'],[0,'#ffffff']]){const m=add(new T.PlaneGeometry(.22,HY*2),M(c),[x,-2.28,0],false);m.rotation.x=-Math.PI/2}
 // deck
 const deckT=tiles('#d9d3c6','#cfc9bb','#a9a396',12),deck=(x,z,w,d)=>add(new T.BoxGeometry(w,.5,d),M('#fff',{map:cv(512,512,deckT,[w/3,d/3]),roughness:.5}),[x,0,z],false);
 deck(0,-PZ-2,52,4);deck(0,PZ+3.5,52,7);deck(-PX-3,0,6,PZ*2);deck(PX+3,0,6,PZ*2);
 const lip=M('#f4f4f0',{roughness:.35});for(const z of[-PZ-.12,PZ+.12])add(new T.BoxGeometry(PX*2+.5,.1,.26),lip,[0,.27,z]);for(const x of[-PX-.12,PX+.12])add(new T.BoxGeometry(.26,.1,PZ*2),lip,[x,.27,0]);
 // side ropes with floats
 {const g=new T.CylinderGeometry(.1,.1,.27,10);g.rotateZ(Math.PI/2);const n=Math.floor(HX*2/.3)+1,m=new T.InstancedMesh(g,M('#fff',{roughness:.35}),n*2),o=new T.Object3D(),c=new T.Color();let k=0;for(const z of[-HY,HY])for(let i=0;i<n;i++){const x=-HX+i*.3,d=HX-Math.abs(x);o.position.set(x,.02+Math.sin(x*1.7+z)*.02,z);o.updateMatrix();m.setMatrixAt(k,o.matrix);m.setColorAt(k++,c.set(d<2?'#d8281a':d<6?'#f2c313':'#f4f6f6'))}m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;S.add(m)}
 // goals
 const white=M('#f7f9fa',{roughness:.3}),rod=(a,b,w,m=white)=>{const A=new V3(...a),B=new V3(...b),x=add(new T.CylinderGeometry(w,w,A.distanceTo(B),12),m,A.clone().add(B).multiplyScalar(.5).toArray());x.quaternion.setFromUnitVectors(new V3(0,1,0),B.sub(A).normalize());return x},nets=[];
 for(const d of[-1,1]){const x=d*HX,b=x+d*1.05,fr=(q,y)=>add(new T.BoxGeometry(.13,q?.13:y,q?GW*2+.26:.13),white,q?[x,y,0]:[x,y/2-.15,0]);fr(1,GH+.06);for(const e of[-1,1]){const m=fr(0,GH+.35);m.position.z=e*(GW+.065);rod([x,GH,e*(GW+.06)],[b,.4,e*(GW+.06)],.025);rod([b,.4,e*(GW+.06)],[b,-.1,e*(GW+.06)],.025);add(new T.BoxGeometry(1.2,.24,.32),M('#e9edf0'),[x+d*.55,.02,e*(GW+.1)])}rod([b,.4,-GW],[b,.4,GW],.025);add(new T.BoxGeometry(.24,.22,GW*2),M('#e9edf0'),[b,.02,0]);
  const P=[],n=26,L=(p,q)=>P.push(...p,...q);for(let i=0;i<=n;i++){const z=-GW+2*GW*i/n;for(let j=0;j<4;j++){const f=u=>[x+(b-x)*u,GH-(GH-.4)*u-Math.sin(u*Math.PI)*.07,z];L(f(j/4),f((j+1)/4))}L([b,.4,z],[b,0,z])}for(let i=1;i<=9;i++){const u=i/9,X=x+(b-x)*u,Y=GH-(GH-.4)*u-Math.sin(u*Math.PI)*.07;L([X,Y,-GW],[X,Y,GW]);for(const z of[-GW,GW]){L([X,Y,z],[X,0,z]);const y=GH*u;L([x,y,z],[y>.4?x+(b-x)*(GH-y)/(GH-.4):b,y,z])}}for(const y of[.13,.26])L([b,y,-GW],[b,y,GW]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:'#e8eef0',transparent:true,opacity:.6}));m.frustumCulled=false;S.add(m);nets.push({g,p0:Float32Array.from(P),d,b,k:0,z:0})}
 // advertising boards
 const names=['Eggbeater',...boards],brd=(t,i)=>cv(1024,112,(c,w,h)=>{const f=[['#c9281a','#fff'],['#10324a','#fff'],['#f2f2ec','#10324a'],['#e2a90c','#161616']][i%4];c.fillStyle=f[0];c.fillRect(0,0,w,h);c.fillStyle=f[1];c.font='800 72px Rubik,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,h/2+4)});
 for(let i=0;i<7;i++)add(new T.BoxGeometry(6.4,.75,.08),M('#fff',{map:brd(names[i%names.length],i),roughness:.45}),[-19.5+i*6.5,.65,-PZ-2.2]);
 for(const d of[-1,1])for(let i=0;i<4;i++){const m=add(new T.BoxGeometry(6.4,.75,.08),M('#fff',{map:brd(names[(i*2+1)%names.length],i+(d>0?1:2)),roughness:.45}),[d*(PX+3.2),.65,-9.7+i*6.5]);m.rotation.y=-d*Math.PI/2}
 // stands, and a crowd made from pictures of the same 3D people, dressed and seated
 const ROW=.92,UP=.52,NR=13,conc=[M('#8d949a',{roughness:.95}),M('#7f868c',{roughness:.95})];
 for(let k=0;k<NR;k++){const y=.25+k*UP;add(new T.BoxGeometry(60,y+.3,ROW),conc[k%2],[0,y/2,-PZ-3.4-k*ROW],false);for(const d of[-1,1])add(new T.BoxGeometry(ROW,y+.3,40),conc[k%2],[d*(PX+4.6+k*ROW),y/2,3],false)}
 let crowdM=null;
 if(crowd){const cols=8,cw=128,ch=192,rt=new T.WebGLRenderTarget(cols*cw,2*ch,{type:T.HalfFloatType,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),q=new T.Scene(),cam=new T.OrthographicCamera(-.62,.62,1.30,-.56,.1,10);cam.position.set(.5,1.3,5);cam.lookAt(0,.3,0);q.environment=S.environment;q.environmentIntensity=.75;const l=new T.DirectionalLight('#fff0d8',2.4);l.position.copy(sunDir);l.position.z=1;q.add(l);
  const m=new Swimmer();m.g.scale.setScalar(1);q.add(m.g);const shirt=['#a8483d','#e4e1d8','#2f4460','#c9a550','#5b7f70','#7c4a58','#7d93ab','#33363c'],leg=['#2b3444','#4b5563','#7b6a55','#1f2937'],hair=['#1b130e','#3a2617','#6b4a2b','#120e0c','#8a6a3f','#2a1c14'],tn=['#f0cdb2','#d9a27c','#b07750','#7a4a30','#4f2f20','#e6b896'];
  const sit={...copy(POSES.BASE),hy:0,p:-.06,b:.1,R:[.02,-.42,.26],L:[-.02,-.42,.26],k:0,kk:.3},stand={...sit,p:-.1,R:[-.12,.5,.1],L:[.16,.46,.1],Re:[-.9,0,0],Le:[.9,0,0],np:-.1,Rp:[0,0,1],Lp:[0,0,1]};
  r.setRenderTarget(rt);r.setClearColor(0,0);r.clear();r.autoClear=false;const tm=r.toneMapping;for(let j=0;j<2;j++)for(let i=0;i<cols;i++){m.dress({v:[0,3,1,4,2,3,0,4][i],tone:tn[(i*5+j)%6],deep:[0,.1,.5,1,1,0][(i*5+j)%6],col:shirt[(i+j*3)%8],ink:hair[(i*3+j)%6],num:'',civ:1,legs:leg[i%4]});mixTo(m.rig.cur,j?stand:sit,1);m.leg=i;m.kick=0;m.apply(j?stand:sit,99,1);m.sun(sunDir);m.g.rotation.y=(i%3-1)*.35;rt.viewport.set(i*cw,j*ch,cw,ch);rt.scissorTest=true;rt.scissor.set(i*cw,j*ch,cw,ch);r.setRenderTarget(rt);r.render(q,cam)}
  r.autoClear=true;rt.scissorTest=false;rt.viewport.set(0,0,cols*cw,2*ch);r.setRenderTarget(null);r.setClearColor(0,1);m.g.removeFromParent();
  const pos=[],inf=[],put=(x,y,z,a)=>{pos.push(x,y,z,a);inf.push(R()*8|0,R(),.72+R()*.5,R())};for(let k=0;k<NR;k++){for(let i=0;i<66;i++)if(R()>.12)put(-29+i*.88+(k%2)*.4+R()*.15,.55+k*UP,-PZ-3.3-k*ROW,0);for(const d of[-1,1])for(let i=0;i<34;i++)if(R()>.12)put(d*(PX+4.5+k*ROW),.55+k*UP,-13+i*.88+(k%2)*.4,-d*Math.PI/2)}
  const g=new T.InstancedBufferGeometry(),pl=new T.PlaneGeometry(1.24*1.12,1.86*1.12);pl.translate(0,.42,0);g.index=pl.index;g.attributes={...pl.attributes};g.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(pos),4));g.setAttribute('inf',new T.InstancedBufferAttribute(new Float32Array(inf),4));g.instanceCount=pos.length/4;
  crowdM=new T.Mesh(g,new T.ShaderMaterial({uniforms:{lum:{value:.8},map:{value:rt.texture},time:{value:0},cheer:{value:0}},side:T.DoubleSide,vertexShader:`attribute vec4 at,inf;uniform float time,cheer;varying vec2 vU;varying float vB;void main(){float up=step(1.-cheer*.75,fract(inf.y+floor(time*1.3+inf.w*5.)*.37))*step(.01,cheer);vec3 p=position;float j=up*abs(sin(time*7.+inf.y*6.3))*.22+sin(time*1.3+inf.w*6.)*.012;p.y+=j;float c=cos(at.w),s=sin(at.w);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+at.xyz;vU=vec2((inf.x+uv.x)/8.,(up+uv.y*.985+.007)*.5);vB=inf.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`uniform sampler2D map;uniform float lum;varying vec2 vU;varying float vB;void main(){vec4 c=texture2D(map,vU);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb/c.a*vB*lum,1.);}`}));crowdM.frustumCulled=false;S.add(crowdM)}
 // floodlight towers: two behind each end, two behind the far stand
 const lampM=new T.MeshBasicMaterial({color:'#aab4bb'}),halo=new T.MeshBasicMaterial({color:'#dfeeff',transparent:true,depthWrite:false,blending:2,opacity:.8,map:cv(128,128,(c,w)=>{const q=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.18,'rgba(255,255,255,.5)');q.addColorStop(.5,'rgba(255,255,255,.1)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,w,w)})}),halos=new T.Group(),pole=M('#5d666d',{metalness:.5});S.add(halos);
 for(const[x,z]of[[-33,-7.5],[-33,7.5],[33,-7.5],[33,7.5],[-13,-25],[13,-25]]){rod([x,0,z],[x,10.2,z],.16,pole);const h=new T.Group();h.position.set(x,10.6,z);S.add(h);h.lookAt(0,0,0);add(new T.BoxGeometry(3.4,1.9,.16),pole,[0,0,-.1],false,h);for(let i=0;i<4;i++)for(let j=0;j<2;j++)add(new T.PlaneGeometry(.66,.72),lampM,[-1.2+i*.8,-.42+j*.84,.02],false,h);const q=new T.Mesh(new T.PlaneGeometry(11,11),halo);q.position.copy(h.position).multiplyScalar(.985);q.lookAt(0,1,0);halos.add(q)}
 halos.visible=false;let night=false;
 function setNight(n){night=n;W3.u.dusk.value=n?1:0;S.environment=envs[n?1:0];S.environmentIntensity=n?1.1:.62;sun.color.set(n?'#e6f0ff':'#fff0d8');sun.intensity=n?1.45:3;if(crowdM)crowdM.material.uniforms.lum.value=n?.42:.8;pm.uniforms.lum.value=n?.62:1;lampM.color.set(n?'#ffffff':'#aab4bb').multiplyScalar(n?7:1);halos.visible=n}
 // ball
 const ball=add(new T.SphereGeometry(BR,32,20),M('#fff',{roughness:.55,map:cv(512,256,(c,w,h)=>{c.fillStyle='#f6cf1c';c.fillRect(0,0,w,h);c.fillStyle='#1f4fa3';for(let i=0;i<4;i++){c.beginPath();c.ellipse(i*128+64,h/2,26,74,0,0,7);c.fill()}c.fillStyle='#f6cf1c';for(let i=0;i<4;i++){c.beginPath();c.ellipse(i*128+64,h/2,19,64,0,0,7);c.fill()}c.strokeStyle='#6d5406';c.lineWidth=5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo(i*128,h);c.stroke()}for(let i=0;i<9000;i++){c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},.07)`;c.fillRect(R()*w,R()*h,3,2)}})}),[0,0,0]);
 // spray
 const NP=2200,pp=new Float32Array(NP*4),pc=new Float32Array(NP*4),pv=[...Array(NP)].map(()=>({l:0,m:1,vx:0,vy:0,vz:0,g:1,s:0}));let pi=0;
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(NP*3),3));pg.setAttribute('a',new T.BufferAttribute(pp,4).setUsage(T.DynamicDrawUsage));pg.setAttribute('c',new T.BufferAttribute(pc,4).setUsage(T.DynamicDrawUsage));
 const pm=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{tDep:{value:null},res:{value:new T.Vector2()},ivp:{value:null},eye:{value:null},k:{value:1},lum:{value:1}},vertexShader:'attribute vec4 a,c;uniform float k;varying vec4 vC;varying vec3 vW;varying float vS;void main(){vC=c;vS=a.w;vW=a.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz,1.);gl_PointSize=c.a<=0.?0.:clamp(a.w*k/gl_Position.w,1.,a.w>.12?190.:12.);}',
  fragmentShader:'precision highp float;uniform sampler2D tDep;uniform vec2 res;uniform mat4 ivp;uniform vec3 eye;uniform float lum;varying vec4 vC;varying vec3 vW;varying float vS;void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);if(d>1.)discard;vec2 u=gl_FragCoord.xy/res;vec4 p=ivp*vec4(u*2.-1.,texture2D(tDep,u).x*2.-1.,1.);if(distance(p.xyz/p.w,eye)<distance(vW,eye)-.02)discard;float soft=vS>.12?exp(-d*3.2)*(1.-d)*.8:1.-d*.55;gl_FragColor=vec4(lum*vC.rgb*(vS>.12?1.:.8+.35*(1.-smoothstep(0.,.5,length(q-vec2(-.3,-.35))))),vC.a*soft);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const spray=new T.Points(pg,pm);spray.frustumCulled=false;const sprayS=new T.Scene();sprayS.add(spray);
 const WHITE=[.95,1.02,1.06],emit=(x,y,z,vx,vy,vz,l,s,a=.85,col=WHITE,gr=1)=>{const i=pi++%NP,p=pv[i];p.l=p.m=l;p.vx=vx;p.vy=vy;p.vz=vz;p.g=gr;p.s=s;p.a=a;pp[i*4]=x;pp[i*4+1]=y;pp[i*4+2]=z;pc[i*4]=col[0];pc[i*4+1]=col[1];pc[i*4+2]=col[2]};
 const burst=(x,z,n,v,up,w=.25)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,q=.4+Math.random()*.6;emit(x+Math.cos(a)*w,.04,z+Math.sin(a)*w,Math.cos(a)*v*q,up*(.35+Math.random()*.75),Math.sin(a)*v*q,1.6,.008+Math.random()**4*.028)}for(let i=0;i<n/7;i++){const a=Math.random()*6.283;emit(x+Math.cos(a)*w,.15,z+Math.sin(a)*w,Math.cos(a)*v*.35,up*.28,Math.sin(a)*v*.35,.55,.42+Math.random()*.3,.16,WHITE,.35)}};
 function sprayStep(dt){for(let i=0;i<NP;i++){const p=pv[i];if(p.l<=0){pc[i*4+3]=0;continue}p.l-=dt;p.vy-=9.8*p.g*dt;const o=i*4;pp[o]+=p.vx*dt;pp[o+1]+=p.vy*dt;pp[o+2]+=p.vz*dt;if(pp[o+1]<0&&p.vy<0){if(p.s>.018&&p.s<.1&&Math.random()<.35)W3.hit(pp[o],pp[o+2],.09,-.012,.10);p.l=0}const u=Math.max(0,p.l/p.m);pp[o+3]=p.s*(p.a<.4?1.6-u*.6:.8);pc[o+3]=p.a*Math.min(1,u*(p.a<.4?1:5))}pg.attributes.a.needsUpdate=pg.attributes.c.needsUpdate=true}
 // markers on the water, drawn after it
 const men=[...Array(14)].map(()=>{const m=new Swimmer();S.add(m.g);return m});
 const cam=new T.PerspectiveCamera(30,1,.08,140),look=new V3(),eye=new V3(),want=new V3(),wl=new V3();let W=1,H=1,ratio=1,rt=null,match=null,time=0,snap=true,push=0,wasFp=false;const seen=new WeakSet();
 const q={level:2,ratio:Math.min(2,devicePixelRatio||1)};
 function resize(w,h){W=w;H=h;ratio=q.ratio;r.setPixelRatio(ratio);r.setSize(w,h,false);const pw=Math.floor(w*ratio),ph=Math.floor(h*ratio);rt?.depthTexture.dispose();rt?.dispose();const d=new T.DepthTexture(pw,ph,T.UnsignedIntType);rt=new T.WebGLRenderTarget(pw,ph,{type:T.HalfFloatType,samples:q.level>0?4:0,depthTexture:d});cam.aspect=w/h;cam.updateProjectionMatrix();sun.shadow.map?.dispose();sun.shadow.map=null;const n=[1024,1536,2048][q.level];sun.shadow.mapSize.set(n,n);W3.u.ssr.value=q.level>1?1:0}
 function quality(l,rat){q.level=l;q.ratio=rat;resize(W,H)}
 const A=new V3(),B=new V3(),pose0=copy(POSES.BASE),reachR={p:new V3(),w:0},reachL={p:new V3(),w:0},UPY=new V3(0,1,0);
 const hold=new V3(),rel={k:0,o:new V3()};let lastO=null,lastAge=0;
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function dressAll(G){match=G;snap=true;rel.k=0;G.ps.forEach((p,i)=>{const m=men[i],[c,k]=G.col[p.t];m.dress({v:p.body??[0,1,2][(p.i*2+p.t)%3],tone:p.skin,deep:p.deep??0,col:c,ink:k,num:p.i+1,blue:p.blue});m.move='';m.prev={}})}
 // pick the pose for one swimmer from what the match says they are doing
 function drive(p,m,c,dt){const G=c.G,b=G.ball,own=b.o===p,sp=Math.hypot(p.vx,p.vy),pr=m.prev,o=pose0,charging=own&&G.cur===p&&G.chg>=0&&(G.phase==='pen'||G.hold>=.18),pen=G.phase==='pen'&&p===G.shooter&&own;let rate=9;reachR.w=reachL.w=0;
  // notice the start of a move
  if((lastO===p||b.kind==='volley')&&!b.o&&b.last===p&&b.age<.2&&pr.age!==b.shotId){m.start(b.shot?(b.kind?b.kind:b.lob?'lob':'throw'):'pass');pr.age=b.shotId}
  if((p.fcd||0)>(pr.fcd||0)+1)m.start('fake');if((p.roll||0)>(pr.roll||0)+.2)m.start('roll');if((p.tk||0)>(pr.tk||0)+.4&&!own)m.start('steal');pr.fcd=p.fcd;pr.roll=p.roll;pr.tk=p.tk;
  if(m.move){m.t+=dt;if(m.t>LEN[m.move]||(p.stun>0&&m.move!=='fake')||(m.move==='fake'&&!own))m.move=''}
  // swim or tread: it takes a moment to change over, and small changes of speed do not flick between the two
  const go=sp>1.35||(!!m.crawling&&sp>.75);m.crawling=go;m.sw=snap?+go:(m.sw||0)+(+go-(m.sw||0))*(1-Math.exp(-7*dt));
  const fast=m.sw,hard=cl((sp-1)/3,0,1),st=p.ph*.72,u=st/6.28318+p.i*.137;m.leg+=dt*(5.6+3.2*m.rig.cur.kk);m.kick=u*3*6.28318;
  // treading: hands scull in and out just under the surface, the body rides up on every kick, and the head follows the ball
  mixTo(o,POSES.BASE,1);const sc=m.leg*.62,si=Math.sin(sc),co=Math.cos(sc),calmly=1-hard;for(const[S,e]of[['R',-1],['L',1]]){o[S][0]=e*(.30+.15*si);o[S][1]=-.23+.035*Math.sin(sc*2);o[S][2]=.36+.05*co;o[S+'p'][0]=-e*.62*co;o[S+'p'][1]=-1;o[S+'p'][2]=.15}
  const ride=(k=1)=>{o.hy+=(.020*Math.cos(m.leg*2)+.012*Math.sin(time*1.1+p.i*2))*k;o.lr+=.07*Math.sin(m.leg)*k;o.r+=.035*Math.cos(m.leg)*k;o.p+=.03*Math.sin(m.leg*2)*k},watch=()=>{if(!own)o.ny=-cl(wrap(Math.atan2(b.y-p.y,b.x-p.x)-m.yaw),-1.15,1.15)*.85};
  o.p+=cl(sp*.22,0,.3);ride();watch();m.bank=(m.bank||0)+(cl(wrap(p.f-m.yaw)*1.2,-.35,.35)-(m.bank||0))*(1-Math.exp(-6*dt));
  const swim=(k,ball)=>{mixTo(o,crawl(CR,u,ball,hard,m.bank),k);if(!ball&&k>.5&&p.i%2)o.np=-.02};
  let dy=0,turn=0;
  // through your own eyes the arm stays the size the first-person view was framed for
  m.g.scale.setScalar(c.fp&&p===G.shooter?FPS:SC);
  if(p.ex>0){o.hy=-.55}
  else if(m.move){mixTo(o,at(m.move,m.t),1);rate=m.move==='steal'?16:30;if(m.move==='back')turn=Math.PI*kit.ease((m.t-.12)/.42)}
  else if(G.phase==='goal'&&G.pt<2.6&&p.i!==undefined){const win=p.t!==G.next;mixTo(o,win?POSES.JOY:POSES.SAD,1);if(win){o.hy+=Math.abs(Math.sin(time*5+p.i))*.14;o.R[1]-=Math.max(0,Math.sin(time*10+p.i))*.16}rate=6}
  else if(G.spin&&G.spin.p===p){mixTo(o,POSES.SHIELD,1);o.hy+=G.spin.m*.12+Math.sin(time*13)*.03;o.r=Math.sin(time*9)*.16;o.tw+=Math.sin(time*7)*.2;rate=12}
  else if(G.spin&&G.spin.q===p){mixTo(o,POSES.GRAPPLE,1);o.r=-Math.sin(time*9)*.14;rate=12}
  else if(p.stun>0){mixTo(o,POSES.HURT,1);if(p.dizzy>0){o.r=Math.sin(time*6)*.35;o.np=-.2+Math.cos(time*6)*.3;o.ny=Math.sin(time*6)*.5}rate=11}
  else if(!p.i&&!own){const gx=p.t?HX:-HX,inc=b.shot&&!b.o&&b.last?.t!==p.t,near=b.x*Math.sign(gx)>2;
   if(p.rush>0&&sp>1){swim(1,false);o.hy+=.03;o.np=-.15}else{if(near||G.phase==='pen'){mixTo(o,POSES.READY,1);ride(1.2)}const w=Math.sin(time*5.2+p.t);o.R[1]+=w*.05;o.L[1]-=w*.05;o.hy+=Math.abs(w)*.03}
   if(inc||p.arm>.02&&!b.o||p.arm>.2){let ty=b.y,tz=b.z;const t=inc?(p.x-b.x)/(b.vx||1e-3):0;if(t>0&&t<1.2){ty=b.y+b.vy*t;tz=b.z+b.vz*t-4.9*t*t}else if(b.o===p){ty=p.y;tz=1}ty=cl(ty-p.y,-1.7,1.7);tz=cl(tz,.1,1.75);const lat=ty*(p.t?-1:1),side=-lat,go=t>.45?.35:1;// lat: + is the keeper's right
    const s=cl(Math.abs(lat)/1.1,0,1)*go;mixTo(o,POSES.SAVE,go);o.hy=-.40+(cl(tz-.35,0,1)*.42+cl(tz-.95,0,.5)*.36)*go+s*.05;o.r=cl(lat*.85,-1.0,1.0)*go;m.lunge=side*.50*go;
    if(go===1){A.set(p.x+Math.cos(p.f)*.35,tz,p.y+ty);for(const[re,k]of[[reachR,lat>-.25?1:.55],[reachL,lat<.25?1:.55]]){re.p.copy(A);re.w=k;re.world=1}}rate=15}
   else m.lunge=0}
  else if(p.arm>0&&!own){mixTo(o,POSES.BLOCK,1);o.R[0]-=.02;rate=14}
  else if(charging||pen){const k=c.kind,g=Math.max(0,G.chg);mixTo(o,k==='back'?POSES.BACKHOLD:k==='skip'?POSES.SIDE:POSES.COCK,1);o.hy+=g*.10;o.tw-=(k==='back'?-.2:.2)*g;o.hy+=Math.sin(time*8)*.012;if(c.fp){mixTo(o,POSES.EYES,1);fpCam();reachR.p.copy(FPV.h);reachR.p.x-=g*.16;reachR.p.y+=g*.05+Math.sin(time*1.7)*.008;reachR.p.z+=g*.05;reachR.w=1;reachR.world=1}rate=11}
  else if(own&&p.arm>0){mixTo(o,POSES.COCK,1);rate=14}
  else if(fast>.02){if(own)mixTo(o,POSES.HOLD,1);swim(fast,own);rate=26}
  else if(own){mixTo(o,POSES.HOLD,1);ride();o.R[0]+=.03*si;o.L[0]=.32+.13*si;o.Lp[0]=-.6*co}
  else if(b.o&&b.o.t!==p.t&&Math.hypot(b.o.x-p.x,b.o.y-p.y)<2.4){mixTo(o,POSES.MARK,1);ride();watch();o.R[1]+=.1+Math.sin(time*3+p.i)*.06;o.L[0]=.30+.12*si;o.Lp[0]=-.5*co}
  // strong legs lift a swimmer higher to shoot, block and save
  if((p.arm>0||charging||m.move==='throw'||m.move==='lob')&&!p.ex)o.hy+=((p.r?.[8]||3)-3)*.045;
  const rp=c.rep&&c.rep.p===p?c.rep:null,ht=rp?time-rp.shot:9,act=rp&&ht>-.8&&ht<(G.phase==='goal'?.75:1.1);
  if(act){mixTo(o,hero(rp.kind,ht),1);o.hy+=((p.r?.[8]||3)-3)*.03;rate=55;m.rt=55;if((pr.ht??-9)<-.2&&ht>=-.2)burst(p.x,p.y,40,1.5,2.6,.35);if(ht>-.35&&ht<.3&&dt>0)for(let i=0;i<dt*260+Math.random()-.5;i++){A.copy(m.rig.palm.R).applyMatrix4(m.g.matrixWorld);emit(A.x+(Math.random()-.5)*.2,A.y-Math.random()*.2,A.z+(Math.random()-.5)*.2,(Math.random()-.5)*.8,-.2,(Math.random()-.5)*.8,1.2,.008+Math.random()**4*.018)}}
  pr.ht=ht;
  // ease from one kind of movement into the next, then follow it closely
  m.rt=m.rt===undefined||rate>14&&rate!==26?rate:m.rt+(rate-m.rt)*(1-Math.exp(-5*dt));rate=m.rt;
  // where the body is and which way it faces
  const goal=act&&ht>-.6?rp.aim+(rp.kind==='back'?Math.PI*(1+kit.ease(cl((ht-.28)/.42,0,1))):0):p.f+turn,lim=act?14:m.move==='roll'||p.roll>0?40:m.move==='back'?26:10;m.yaw=snap?goal:m.yaw+cl(wrap(goal-m.yaw),-lim*dt,lim*dt);
  m.lg=(m.lg||0)+((m.lunge||0)-(m.lg||0))*(1-Math.exp(-12*dt));if(p.i)m.lg=0;const side=m.lg;
  m.bk=(m.bk||0)+((p.i||p.rush>0?fast*(m.move?0:1):0)*(act?0:.46)-(m.bk||0))*(1-Math.exp(-8*dt));m.g.position.set(p.x-Math.cos(m.yaw)*m.bk,0,p.y+side*(p.t?-1:1)-Math.sin(m.yaw)*m.bk);if(c.fp&&p===G.shooter){fpCam();m.g.position.set(FPV.e.x-.02,.50,FPV.e.z)}m.g.rotation.y=Math.PI/2-m.yaw;m.g.updateMatrixWorld();
  for(const re of[reachR,reachL])if(re.w&&re.world)m.g.worldToLocal(re.p);
  m.apply(o,snap?1e3:rate,Math.max(dt,1e-4),reachR,reachL);m.g.updateMatrixWorld();reachR.world=reachL.world=0;
  // wakes, foam and drips
  const fx=Math.cos(m.yaw),fz=Math.sin(m.yaw),sw=p.ex>0?0:Math.min(sp,5);
  if(dt>0){const on=Math.hypot(p.x,p.y)<99;if(on){const s=Math.sin(st),lead=.1*fast;W3.hit(p.x+fx*lead,p.y+fz*lead,.24,(.0035+.004*sw)*Math.sin(time*9+p.i*2),(.003+sw*.011)*(dt*60));if(fast>.6&&!m.move)for(const[S,d]of[['R',0],['L',.5]]){const v=u+d-Math.floor(u+d),k='v'+S;if(pr[k]>.8&&v<.3){A.copy(m.rig.palm[S]).applyMatrix4(m.g.matrixWorld);W3.hit(A.x,A.z,.17,-.022,.16);for(let i=0;i<5+hard*8;i++)emit(A.x,.03,A.z,(Math.random()-.5)*1.1+fx*.7,.6+Math.random()*1.3,(Math.random()-.5)*1.1+fz*.7,1,.008+Math.random()**4*.02)}
    if(v>.62&&v<.9&&Math.random()<dt*40){A.copy(m.rig.palm[S]).applyMatrix4(m.g.matrixWorld);emit(A.x,A.y,A.z,p.vx*.6,-.2,p.vy*.6,1,.008+Math.random()**4*.012)}pr[k]=v}
   if(fast>.4)W3.hit(p.x-fx*.86,p.y-fz*.86,.26,.004*Math.sin(time*17),.05*fast*dt*60);
   if(fast>.5&&Math.random()<dt*(20+45*hard))emit(p.x-fx*.93+(Math.random()-.5)*.3,.05,p.y-fz*.93+(Math.random()-.5)*.3,(Math.random()-.5)*1.2-fx*.4,1+Math.random()*1.9,(Math.random()-.5)*1.2-fz*.4,1,.008+Math.random()**4*.024)}
   const wet=m.move&&m.move!=='pass'&&m.move!=='steal',nR=wet?dt*({back:420,roll:380,lob:120,skip:260,throw:170,volley:260,screw:240,fake:70}[m.move]||0):0;for(let i=0;i<nR+Math.random()-.5;i++){m.rig.palm.R.toArray(TA);A.fromArray(TA).applyMatrix4(m.g.matrixWorld);const v=pr.h?B.copy(A).sub(pr.h).divideScalar(dt).clampLength(0,9):B.set(0,0,0);emit(A.x+(Math.random()-.5)*.2,A.y-Math.random()*.25,A.z+(Math.random()-.5)*.2,v.x*.55+(Math.random()-.5),v.y*.4+(Math.random()-.2),v.z*.55+(Math.random()-.5),1.4,.008+Math.random()**4*.026)}
   A.copy(m.rig.palm.R).applyMatrix4(m.g.matrixWorld);if(wet&&m.t<.7)W3.hit(p.x,p.y,.55,-.006,.035*dt*60);(pr.h||(pr.h=new V3())).copy(A)}
 }
 const CR=copy(POSES.BASE),TA=[0,0,0],FPV={e:new V3(),fov:46,h:new V3()};
 // first-person penalties: wide enough for the whole goal, with the throwing hand always inside the picture
 function fpCam(){const tall=H>W,t=Math.max(.42,.47*H/W);FPV.fov=Math.atan(t)*360/Math.PI;FPV.e.set(HX-5.5,1.22+Math.sin(time*1.7)*.02,Math.sin(time*.9)*.03);const d=1.12;FPV.h.set(FPV.e.x+d,FPV.e.y+(tall?-.56:-.37),FPV.e.z+Math.min(.60,t*W/H*d*.84))}
 /* ---------- one frame ---------- */
 const API={
  resize,quality,q,setNight,
  frame(c){const G=c.G;if(G!==match)dressAll(G);let dt=cl(G.time-time,0,.1);if(G.time<time||G.time-time>1)snap=true;if(API.cut){snap=true;API.cut=false}time=G.time;const real=c.dt,b=G.ball;
   if(!b.o&&(lastO||b.age<lastAge))b.shotId=(b.shotId||0)+1;
   // things that splash
   for(const f of G.fx)if(!seen.has(f)){seen.add(f);if(f.ring){if(f.crown===2)continue;const big=f.crown===1;W3.hit(f.x,f.y,big?.6:.34,big?-.16:-.05,big?.42:.16);burst(f.x,f.y,big?120:16,big?2.6:1.3,big?6.2:2.6,big?.35:.2)}else if(f.c){const k=new T.Color(f.c);emit(f.x,f.z,f.y,f.vx,f.vz,f.vy,2.2,.045,.95,[k.r*1.3,k.g*1.3,k.b*1.3],.35)}else for(let i=0;i<2;i++)emit(f.x+(Math.random()-.5)*.12,f.z,f.y+(Math.random()-.5)*.12,f.vx*(.8+Math.random()*.4),f.vz*(.7+Math.random()*.4),f.vy*(.8+Math.random()*.4),1.5,.008+Math.random()**4*.024)}
   G.ps.forEach((p,i)=>{const m=men[i],me=c.fp&&p===G.shooter;m.headG.visible=!me;m.body.material.userData.u.arm.value=me?1:0;m.g.visible=!(c.fp&&p.t===G.shooter?.t&&!me)&&!(me&&!b.o&&b.age>.55);drive(p,m,c,dt);m.sun(API.sv)});
   // the ball sits in the raised hand, then leaves from there
   const raised=b.o&&((G.cur===b.o&&G.chg>=0&&(G.phase==='pen'||G.hold>=.18))||b.o.arm>0||G.phase==='pen'||['fake','roll'].includes(men[G.ps.indexOf(b.o)].move));ball.scale.setScalar(c.fp?1:BALL);ball.position.set(b.x,b.z+(b.o?-.05:b.z<.05?.06:0),b.y);if(b.o&&!raised){const m=men[G.ps.indexOf(b.o)],k=(m.bk||0)*.35+.06;ball.position.x+=Math.cos(m.yaw)*k;ball.position.z+=Math.sin(m.yaw)*k}
   if(b.o){const m=men[G.ps.indexOf(b.o)];A.copy(m.rig.palm.R).addScaledVector(m.rig.pn.R,(BR*ball.scale.x+.02)/m.g.scale.x).applyMatrix4(m.g.matrixWorld);hold.lerp(ball.position,snap?1:0);rel.w=(rel.w||0)+((raised?1:0)-(rel.w||0))*(1-Math.exp(-18*dt));if(rel.who!==b.o){rel.who=b.o;rel.from=ball.position.clone();rel.k=1}ball.position.lerp(A,rel.w);rel.last=(rel.last||new V3()).copy(ball.position);if(!raised){ball.rotation.x+=(b.vy||0)*dt*3;ball.rotation.z-=(b.vx||0)*dt*3}rel.off=1}
   else{if(lastO&&rel.last){rel.o.copy(rel.last).sub(ball.position);rel.off=1}rel.off=(rel.off||0)*Math.exp(-11*dt);ball.position.addScaledVector(rel.o,rel.off||0);rel.who=null;rel.w=0;const v=Math.hypot(b.vx,b.vy);if(v>.2){A.set(b.vy/v,0,-b.vx/v);if(b.kind==='screw'&&b.shot)A.set(b.vx/v,0,b.vy/v);ball.rotateOnWorldAxis(A,b.kind==='screw'&&b.shot?26*dt:Math.min(v*1.6,b.kind==='back'?22:16)*dt)}
    if(b.shot&&b.kind==='screw'&&v>6)for(let i=0;i<3;i++){const a=time*34+i*2.1,e=Math.cos(a)*.24;emit(b.x-b.vy/v*e,Math.max(.03,b.z+Math.sin(a)*.24),b.y+b.vx/v*e,b.vx*.15,.5,b.vy*.15,.7,.018)}
    if(b.shot&&v>6&&Math.random()<dt*60)emit(ball.position.x,ball.position.y,ball.position.z,b.vx*.2,.3,b.vy*.2,.8,.02);if(b.z<.05)W3.hit(b.x,b.y,.16,.006*Math.sin(time*11),.004)}
   // replay: the ball stays on the scorer's palm until it is let go, then eases onto its real path
   if(c.rep){const r=c.rep,h=time-r.shot,m=men[G.ps.indexOf(r.p)];if(h<0&&h>-.8){A.copy(m.rig.palm.R).addScaledVector(m.rig.pn.R,(BR*ball.scale.x+.008)/m.g.scale.x).applyMatrix4(m.g.matrixWorld);const w=cl(r.kind==='volley'?(h+.58)/.42:(h+.8)/.2,0,1);ball.position.lerp(A,w*w*(3-2*w));r.last=(r.last||new V3()).copy(ball.position)}
    else if(h>=0&&h<1&&r.last){B.set(b.x,b.z,b.y);if(!r.off)r.off=r.last.clone().sub(B);ball.position.copy(B).addScaledVector(r.off,Math.exp(-8*h))}
    // anyone who comes between the camera and the scorer is left out
    if(API.over){const o=API.over,x=r.p.x-o[0],z=r.p.y-o[2],l=x*x+z*z||1;G.ps.forEach((p,i)=>{if(p===r.p||!p.i)return;const u=((p.x-o[0])*x+(p.y-o[2])*z)/l;if(u<.88&&u>-.3&&Math.hypot(p.x-o[0]-x*u,p.y-o[2]-z*u)<.75)r.hide.add(i);if(r.hide.has(i))men[i].g.visible=false})}}
   lastO=b.o;lastAge=b.age;
   // the net bulges where a goal goes in
   for(const n of nets){const hit=G.phase==='goal'&&Math.sign(b.x)===n.d;if(hit&&!n.on){n.k=1;n.z=b.y;n.t=0}n.on=hit;if(n.k>.002){n.t+=real;n.k*=Math.exp(-2.6*real);const w=n.k*Math.cos(n.t*17)*.42,a=n.g.attributes.position;for(let i=0;i<a.count;i++){const u=Math.abs(n.p0[i*3])-HX,z=n.p0[i*3+2]-n.z;a.setX(i,n.p0[i*3]+n.d*w*Math.exp(-z*z*1.5)*Math.sin(cl(u/1.05,0,1)*2.2))}a.needsUpdate=true}}
   if(crowdM){crowdM.material.uniforms.time.value=time;crowdM.material.uniforms.cheer.value=cl(G.cheer,0,1)}
   W3.step(Math.max(dt,1e-4),dt>0?(dt>.024?2:1):0);sprayStep(dt);
   /* camera */
   const tall=H>W,fp=c.fp,ps=G.penZ>0&&!fp&&!G.demo&&G.shooter;let k=1-Math.exp(-(fp?14:3.6)*real);if(snap||fp!==wasFp)k=1;wasFp=fp;
   if(fp){fpCam();cam.fov=FPV.fov;want.copy(FPV.e);wl.set(HX,tall?-.55:.62,0)}
   else{const star=men.find((m,i)=>['back','lob','skip','roll','throw','volley','screw'].includes(m.move)&&G.ps[i].t===0&&!G.demo&&(G.slow>0)),p=star&&G.ps[men.indexOf(star)];push+=((p&&!c.calm?1:0)-push)*(1-Math.exp(-(p?7:2.4)*real));
    cam.fov=tall?38:27;const view=(tall?13:cl(12*W/H,14,21.5))*(1-.36*push-(ps&&!c.calm?.25:0)),ta=Math.tan(cam.fov*Math.PI/360),dist=view/2/(ta*W/H),pitch=(tall?.98:.66)-push*.20;
    const lim=Math.max(0,HX+1.6-view/2),tx=ps?Math.sign(G.shooter.t?-1:1)*(HX-3):p?(p.x*.62+b.x*.38):b.x,x=cl(tx,-lim-push*2,lim+push*2),z=(ps?0:p?p.y*.7:cl(b.y,-HY,HY)*(tall?.12:.22));wl.set(x+(G.demo&&W>900?-view*.18:0),0,z+(tall?(G.demo?2.6:1.5):-.7)*(1-push*.7));want.set(wl.x,Math.sin(pitch)*dist,wl.z+Math.cos(pitch)*dist)}
   eye.lerp(want,k);look.lerp(wl,k);if(API.over){const o=API.over;eye.set(o[0],o[1],o[2]);look.set(o[3],o[4],o[5]);cam.fov=o[6]}cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();snap=false;API.sv=A.copy(sunDir).transformDirection(cam.matrixWorldInverse).clone();
   const half=fp?6:Math.min(17,tall?13:14),cx=fp?HX-2:cl(look.x,-9,9);sun.target.position.set(cx,0,fp?0:look.z*.5-1);sun.position.copy(sunDir).multiplyScalar(30).add(sun.target.position);const sc=sun.shadow.camera;if(sc.right!==half){sc.left=sc.bottom=-half;sc.right=sc.top=half;sc.near=5;sc.far=60;sc.updateProjectionMatrix()}
   const u=W3.u;u.time.value=time;u.vig.value=ps||fp?.45:0;u.fade.value=c.fade??1;
   if(API.dry)return;r.info.reset();r.setRenderTarget(rt);r.render(S,cam);W3.draw(rt,cam);pm.uniforms.tDep.value=rt.depthTexture;pm.uniforms.res.value.set(rt.width,rt.height);pm.uniforms.ivp.value=u.ivp.value;pm.uniforms.eye.value=cam.position;pm.uniforms.k.value=rt.height/Math.tan(cam.fov*Math.PI/360);r.autoClear=false;r.render(sprayS,cam);r.autoClear=true},
  sv:sunDir.clone(),
  // a place in the pool as [x, y, pixels per metre] on the screen; null when it is behind the camera
  project(x,y,z=0){B.set(x,z,y).applyMatrix4(cam.matrixWorldInverse);const d=-B.z;if(d<.1)return null;B.applyMatrix4(cam.projectionMatrix);return[(B.x+1)/2*W,(1-B.y)/2*H,H/2/Math.tan(cam.fov*Math.PI/360)/d]},
  ball:()=>API.project(ball.position.x,ball.position.z,ball.position.y),ballAt:()=>[ball.position.x,ball.position.z,ball.position.y],
  cafe:async()=>(await import('./cafe.js')).create({r,kit}),info:()=>({calls:r.info.render.calls,tris:r.info.render.triangles,ratio:q.ratio,level:q.level}),men,cam,over:null,dry:false};
 return API}
