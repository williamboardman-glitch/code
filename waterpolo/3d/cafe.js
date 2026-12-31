// The poolside restaurant where orders are served. It shares the match's renderer and swimmers.
// Metres, y up, the floor at 0. You sit at the near side of the table; the waiter works on the far side.
import * as T from './three.min.js';
import {Rig,geo,image} from './swimmer.js';
import {makeFood,HOT} from './food.js';
const V3=T.Vector3,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>(t=cl(t,0,1),t*t*(3-2*t)),lp=(a,b,t)=>a+(b-a)*t;
const TOP=.76,DISH=new V3(0,TOP+.012,.02),K=.92,HIP=1.12*K,WX=.02,WZ=-.80,LIDY=.021;
export async function create({r,kit}){
 const[D,W]=await Promise.all([fetch(new URL('./swimmers.json',import.meta.url)).then(x=>x.json()),fetch(new URL('./waiter.json',import.meta.url)).then(x=>x.json())]);
 const[suitT,hairT,shoesT,browT,eyeT,skinT]=await Promise.all([image(W.suitT,'webp'),image(W.hairT,'webp'),image(W.shoesT,'jpeg'),image(D.brow2,'webp'),image(D.eye,'webp'),image(D.skin_mw,'jpeg')]);
 const{Swimmer,POSES,copy,mixTo}=kit;let seed=5;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const S=new T.Scene();S.background=new T.Color('#120b08');
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.6,...o}),add=(g,m,p,sh=1,par=S)=>{const o=new T.Mesh(g,m);o.position.set(...p);o.castShadow=o.receiveShadow=!!sh;par.add(o);return o};
 const cv=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
 const lathe=(p,m,at,sh=1,n=64)=>add(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n),m,at,sh),glow=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)});
 /* ---------- room ---------- */
 const wood=(a,b)=>(c,w,h)=>{const n=8;for(let i=0;i<n;i++){c.fillStyle=R()<.5?a:b;c.fillRect(i*w/n,0,w/n,h);for(let k=0;k<70;k++){c.fillStyle=`rgba(${R()<.6?'20,8,2':'255,190,120'},${R()*.10})`;c.fillRect(i*w/n+R()*w/n,R()*h*.4,1+R()*2,h*(.3+R()*.7))}c.fillStyle='rgba(0,0,0,.5)';c.fillRect(i*w/n,0,2,h)}};
 const fl=add(new T.PlaneGeometry(16,12),M('#fff',{map:cv(1024,1024,wood('#6a4327','#5b3820'),[4,3]),roughness:.38}),[0,0,-3]);fl.rotation.x=-Math.PI/2;
 const BZ=-6.2,wallM=M('#fff',{map:cv(1024,512,wood('#4a2d1c','#402616'),[3,1]),roughness:.55});
 // the back wall has wide windows over the pool at dusk
 add(new T.BoxGeometry(16,.9,.2),wallM,[0,.45,BZ]);add(new T.BoxGeometry(16,.8,.2),wallM,[0,3.3,BZ]);for(const x of[-6.6,-3.3,0,3.3,6.6])add(new T.BoxGeometry(.32,2.2,.26),wallM,[x,1.95,BZ]);
 const view=add(new T.PlaneGeometry(18,4.2),new T.MeshBasicMaterial({map:cv(2048,512,(c,w,h)=>{const s=c.createLinearGradient(0,0,0,h*.52);s.addColorStop(0,'#1a2f5c');s.addColorStop(.55,'#8a5a78');s.addColorStop(1,'#f0a060');c.fillStyle=s;c.fillRect(0,0,w,h);for(let i=0;i<40;i++){const x=R()*w;c.fillStyle='#231a2b';c.beginPath();c.ellipse(x,h*.52,30+R()*70,14+R()*44,0,Math.PI,0);c.fill()}const p=c.createLinearGradient(0,h*.52,0,h);p.addColorStop(0,'#5f8fa0');p.addColorStop(1,'#1d5566');c.fillStyle=p;c.fillRect(0,h*.55,w,h);for(let i=0;i<500;i++){c.fillStyle=`rgba(${R()<.4?'255,200,140':'170,240,250'},${R()*.35})`;c.fillRect(R()*w,h*(.56+R()*.44),20+R()*70,1.5+R()*2)}for(let i=0;i<34;i++){const x=i/34*w+R()*20,y=h*(.40+.035*Math.sin(i*.9));c.fillStyle='#ffe2a6';c.beginPath();c.arc(x,y,4,0,7);c.fill()}})}),[0,2,BZ-1.4],0);view.material.color.setScalar(1.15);
 for(const x of[-7.6,7.6]){const m=add(new T.BoxGeometry(12,3.7,.2),wallM,[x,1.85,-1.5]);m.rotation.y=Math.PI/2}add(new T.PlaneGeometry(16,12),M('#2a1a12',{roughness:.9}),[0,3.7,-3],0).rotation.x=Math.PI/2;
 // behind you: only seen in the silver
 add(new T.PlaneGeometry(16,3.7),M('#5a3a26'),[0,1.85,3],0).rotation.y=Math.PI;for(const x of[-3,0,3])add(new T.PlaneGeometry(1.1,1.5),glow('#ffd9a0',3.2),[x,2.1,2.95],0).rotation.y=Math.PI;
 // hanging lamps
 const shade=M('#1d2a2c',{roughness:.35,metalness:.6,side:T.DoubleSide}),bulb=glow('#ffc37a',9);for(const[x,y,z]of[[-2.9,2.35,-3.1],[2.9,2.35,-3.1],[-1.3,2.5,-5],[1.5,2.5,-5],[-4.8,2.4,-4.7],[4.9,2.4,-4.6]]){lathe([[.03,.24],[.06,.2],[.2,.02],[.21,0]],shade,[x,y,z],0,32);add(new T.SphereGeometry(.055,14,10),bulb,[x,y+.02,z],0);add(new T.CylinderGeometry(.006,.006,1.4,5),shade,[x,y+.92,z],0)}
 // plants by the windows
 {const lf=M('#2f5a2c',{roughness:.55,side:T.DoubleSide}),g=new T.PlaneGeometry(.12,.75,2,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+.375)/.75;p.setXYZ(i,p.getX(i)*Math.sin(Math.PI*(t*.9+.08)),t*.7-t*t*.18,t*t*.42)}g.computeVertexNormals();for(const[x,z]of[[-5.2,-5.6],[1.9,-5.7],[5.4,-5.5]]){lathe([[0,0],[.18,0],[.25,.42],[.22,.44],[0,.4]],M('#c8c2b4'),[x,0,z]);const m=new T.InstancedMesh(g,lf,34),o=new T.Object3D();for(let i=0;i<34;i++){o.position.set(x,.42+R()*.45,z);o.rotation.set(-.2+R()*.7,R()*6.3,0,'YXZ');o.scale.setScalar(.7+R()*.7);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.frustumCulled=false;S.add(m)}}
 /* ---------- tables ---------- */
 const linen=M('#f3efe6',{roughness:.92,side:T.DoubleSide}),flame=glow('#ffb35a',7);
 function cloth(x,z,rad,fine){const g=new T.PlaneGeometry(1,1,fine?220:72,fine?44:14),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=(p.getX(i)+.5)*6.2832,t=p.getY(i)+.5,out=.30;let q=t*(rad+.62),y=TOP,rr=q;if(q>rad){const d=q-rad;const w=Math.min(1,d/.3);y=TOP-d+.012*Math.min(1,d/.03);rr=rad+.012+w*(.05+.045*Math.sin(a*11+Math.sin(a*3)*1.3)+.02*Math.sin(a*23))}p.setXYZ(i,Math.cos(a)*rr,Math.max(.02,y),-Math.sin(a)*rr)}g.computeVertexNormals();return add(g,linen,[x,0,z])}
 function candle(x,z,y=TOP){lathe([[0,0],[.036,0],[.042,.01],[.044,.075],[.040,.075],[.037,.012],[0,.012]],new T.MeshPhysicalMaterial({color:'#ffd9b0',roughness:.05,transparent:true,opacity:.35,side:T.DoubleSide}),[x,y,z],0,28);add(new T.CylinderGeometry(.03,.03,.035,20),M('#fff3dc',{emissive:'#ff9a3c',emissiveIntensity:.8}),[x,y+.03,z],0);const f=add(new T.SphereGeometry(.0075,10,10),flame,[x,y+.066,z],0);f.scale.set(1,2.3,1);return f}
 cloth(0,0,.62,true);const flames=[candle(-.40,-.24)];
 const steel=M('#e9edf0',{metalness:1,roughness:.34}),chinaM=new T.MeshPhysicalMaterial({color:'#f6f4ee',roughness:.14,clearcoat:1}),glass=new T.MeshPhysicalMaterial({color:'#eef8fa',roughness:.02,transparent:true,opacity:.18,clearcoat:1,side:T.DoubleSide,depthWrite:false});
 lathe([[0,.004],[.032,.003],[.033,.006],[.004,.012],[.0035,.085],[.02,.10],[.036,.13],[.037,.165],[.030,.21]],glass,[.44,TOP,-.10],0,40);lathe([[0,.103],[.018,.103],[.034,.13],[.035,.155],[0,.155]],new T.MeshPhysicalMaterial({color:'#bfe3ea',roughness:.02,transparent:true,opacity:.16,depthWrite:false}),[.44,TOP,-.10],0,36);
 // fork, knife and a folded napkin
 const flat=(pts,d,m,x,z,ry=0,y=TOP)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:2});g.rotateX(-Math.PI/2);const o=add(g,m,[x,y+.001,z]);o.rotation.y=ry;return o};
 flat([[-.004,-.1],[.004,-.1],[.003,0],[.009,.02],[.011,.1],[.002,.11],[-.004,.02]],.0018,steel,.235,.08);
 {const f=[[-.004,-.1],[.004,-.1],[.003,.02],[.011,.04],[.011,.095],[.008,.095],[.007,.05],[.004,.05],[.0035,.095],[.0005,.095],[0,.05],[-.003,.05],[-.0035,.095],[-.0065,.095],[-.007,.05],[-.009,.05],[-.0095,.095],[-.012,.095],[-.011,.04],[-.003,.02]];flat([[-.045,-.11],[.045,-.11],[.045,.10],[-.045,.10]],.004,M('#b8392c',{roughness:.95}),-.255,.08,.03);flat(f,.0018,steel,-.255,.08,.03,TOP+.006)}
 // other tables and the people at them, softly out of focus
 const guests=[],shirts=['#7d2f2a','#2f4460','#d9d2c2','#44594a','#8a6a3f','#5b3a56'],tones=['#dba882','#7d4b31','#f1cdb4','#a86d49','#e8bd9f','#58331f'],hairs=['#1b130e','#120e0c','#6b4a2b','#120e0c','#3a2617','#1b130e'];
 [[-2.9,-3.1],[2.9,-3.1],[.5,-5]].forEach(([x,z],k)=>{cloth(x,z,.45);flames.push(candle(x,z));for(const d of[-1,1]){const i=guests.length,m=new Swimmer();m.dress({v:[0,3,1,4,2,3][i],tone:tones[i],deep:[.05,.9,0,.55,0,1][i],col:shirts[i],ink:hairs[i],num:'',civ:1,legs:'#23262d'});m.g.scale.setScalar(K);m.g.position.set(x+d*.78,.50,z+.05);m.g.rotation.y=-d*Math.PI/2+d*.25;S.add(m.g);const o={...copy(POSES.BASE),hy:0,p:.05,b:.12,R:[-.02,-.30,.38],L:[.02,-.30,.38]};mixTo(m.rig.cur,o,1);m.feet={L:[.13,-.5,.5,0],R:[-.13,-.5,.5,0]};guests.push({m,o,x})}});
 /* ---------- light ---------- */
 const key=new T.SpotLight('#ffe9cf',40,9,.62,.75,2);key.position.set(-1.0,2.95,.75);key.target.position.set(0,.85,-.35);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.012;key.shadow.radius=4;key.shadow.camera.near=.8;key.shadow.camera.far=6;S.add(key,key.target);
 const rim=new T.SpotLight('#ffb070',30,8,.8,.9,2);rim.position.set(1.9,2.7,-2.6);rim.target.position.set(0,1.1,-.6);S.add(rim,rim.target);const fill=new T.PointLight('#fff0e0',2.7,6,2);fill.position.set(.9,1.7,1.7);S.add(fill);const cand=new T.PointLight('#ff9a45',.55,1.8,2);cand.position.set(-.40,TOP+.12,-.24);S.add(cand);for(const x of[-2.9,2.9]){const l=new T.PointLight('#ffb878',7,4,2);l.position.set(x,2.2,-3.1);S.add(l)}
 // soft white panels that only the reflections see, as a photographer would set them round the silver
 {const p=new T.PMREMGenerator(r),pan=[[2.4,1.5,-2.2,2.3,1.6,3.2],[1.6,2.2,2.6,1.9,1.2,2.2],[3.2,1.6,0,3.3,.2,2.6],[5,1.2,0,.35,2.6,.5]].map(([w,h,x,y,z,k])=>{const m=add(new T.PlaneGeometry(w,h),glow('#fff1de',k),[x,y,z],0);m.material.side=T.DoubleSide;m.lookAt(0,1,0);return m});for(const q of pan)q.updateMatrixWorld();S.environment=p.fromScene(S,.0,.05,30,{position:new V3(0,1.05,.1),size:256}).texture;S.environmentIntensity=.62;p.dispose();for(const q of pan)q.removeFromParent()}
 /* ---------- waiter ---------- */
 const par=D.par,bones=D.bones;
 class Waiter{constructor(){this.g=new T.Group();this.g.scale.setScalar(K);this.rig=new Rig({bones,par,v:[W]});const rig=this.rig;this.sk=new T.Skeleton(bones.map(()=>new T.Bone()),bones.map(()=>new T.Matrix4()));this.sk.update=function(){this.boneMatrices.set(rig.m);if(this.boneTexture)this.boneTexture.needsUpdate=true};
   const skin=(k,m)=>{const b=new T.SkinnedMesh(geo(W[k]),m);b.bindMode='detached';b.bind(this.sk,new T.Matrix4());b.castShadow=b.receiveShadow=true;b.frustumCulled=false;this.g.add(b);return b};
   skin('body',new T.MeshPhysicalMaterial({map:skinT,roughness:.5,color:'#f3dccd',sheen:.35,sheenColor:'#c4553a',sheenRoughness:.5}));skin('suit',M('#fff',{map:suitT,roughness:.86,alphaTest:.4,side:T.DoubleSide}));skin('shoes',M('#30282a',{map:shoesT,roughness:.28}));
   this.headG=new T.Group();this.headG.matrixAutoUpdate=false;const h=(k,m)=>{const o=new T.Mesh(geo(W[k]),m);o.castShadow=k==='hair';this.headG.add(o)};h('hair',M('#6b5140',{map:hairT,alphaTest:.35,side:T.DoubleSide,roughness:.7}));h('eyes',M('#fff',{map:eyeT,roughness:.06}));h('brow',M('#20140d',{map:browT,alphaTest:.35,side:T.DoubleSide}));this.g.add(this.headG);this.feet={L:[0,0,0,0],R:[0,0,0,0]};this.leg=0;this.kick=0;S.add(this.g)}
  apply(t,rate,dt,rr,rl){mixTo(this.rig.cur,t,1-Math.exp(-rate*dt));this.rig.solve(this.rig.cur,this,rr,rl);this.headG.matrix.copy(this.rig.head);this.headG.matrixWorldNeedsUpdate=true}}
 const wt=new Waiter(),star=new Swimmer();star.rig.fine=true;star.g.scale.setScalar(K);star.feet={L:[0,0,0,0],R:[0,0,0,0]};S.add(star.g);star.g.visible=false;
 // walking: each foot is planted for half a cycle and swings through for the other half, driven by the ground covered
 const STEP=.33;function walk(m,cyc,amp,sole){for(const[s,e,o]of[['L',1,0],['R',-1,.5]]){const f=m.feet[s],u=cyc+o-Math.floor(cyc+o);let z,y=0,pt=0;if(u<.5){z=STEP*(1-u*4);pt=u>.36?(u-.36)/.14*.45:u<.08?-.25*(1-u/.08):0;y=u>.36?(u-.36)/.14*.05:0}else{const k=(u-.5)*2;z=-STEP+2*STEP*ease(k);y=.05*(1-k)+.09*Math.sin(k*Math.PI);pt=.45-.7*ease(k)}f[0]=e*.115;f[1]=-sole+y*amp;f[2]=.04+z*amp;f[3]=pt*amp}}
 const local=(m,v,o)=>o.copy(v).applyMatrix4(MI.copy(m.g.matrixWorld).invert()),MI=new T.Matrix4();
 /* ---------- plate and silver lid ---------- */
 const tray=new T.Group();S.add(tray);{const o=lathe([[0,.004],[.09,.004],[.095,0],[.10,.004],[.155,.016],[.158,.018],[.155,.020],[.105,.011],[.10,.010],[0,.010]],chinaM,[0,0,0],1,96);tray.add(o);const g=lathe([[.150,.0182],[.1535,.0196],[.1545,.0197]],M('#c9a14a',{metalness:1,roughness:.25,side:T.DoubleSide}),[0,.0004,0],0,96);tray.add(g)}
 const lid=new T.Group();S.add(lid);const silver=new T.MeshStandardMaterial({color:'#f1f2f2',metalness:1,roughness:.07,side:T.DoubleSide});{const pts=[[.146,0],[.149,.003],[.146,.008],[.140,.010]];for(let i=0;i<=26;i++){const a=i/26*Math.PI/2;pts.push([.139*Math.cos(a)**.92,.012+.142*Math.sin(a)])}const o=lathe(pts,silver,[0,0,0],1,120);lid.add(o);const h=lathe([[0,.153],[.016,.153],[.012,.158],[.006,.163],[.007,.170],[.015,.176],[.017,.184],[.012,.192],[0,.195]],silver,[0,0,0],1,40);lid.add(h)}
 let food=null;const plateTop=.0105;
 function setFood(id,svg){if(food){tray.remove(food);food.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){m.map?.dispose();m.dispose()}})}let logo=null;
  if(svg){const c=document.createElement('canvas');c.width=c.height=512;logo=new T.CanvasTexture(c);logo.colorSpace=T.SRGBColorSpace;logo.anisotropy=8;const i=new Image(),t=logo;i.onload=()=>{c.getContext('2d').drawImage(i,0,0,512,512);t.needsUpdate=true};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" ').replace('viewBox="0 0 40 40"','viewBox="2 2 36 36"'))}
  food=makeFood(id,logo);food.scale.setScalar(svg?.0108:.012);food.position.y=plateTop;tray.add(food)}
 /* ---------- steam and sparkle ---------- */
 const NP=260,pa=new Float32Array(NP*4),pcx=new Float32Array(NP*4),pv=[...Array(NP)].map(()=>({l:0}));let pi=0;const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(NP*3),3));pg.setAttribute('a',new T.BufferAttribute(pa,4));pg.setAttribute('c',new T.BufferAttribute(pcx,4));
 const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{k:{value:1},fd:{value:1}},vertexShader:'attribute vec4 a,c;uniform float k;varying vec4 v;varying float s;void main(){v=c;s=a.w;gl_Position=projectionMatrix*viewMatrix*vec4(a.xyz,1.);gl_PointSize=c.a<=0.?0.:max(1.5,a.w*k/gl_Position.w);}',fragmentShader:'uniform float fd;varying vec4 v;varying float s;void main(){float d=length(gl_PointCoord*2.-1.);if(d>1.)discard;gl_FragColor=vec4(v.rgb,fd*v.a*(s>.02?pow(1.-d,1.6):1.-d*d));}'}),pts=new T.Points(pg,pm);pts.frustumCulled=false;const PS=new T.Scene();PS.add(pts);
 const puff=(x,y,z,vx,vy,vz,l,s,g,col,a)=>{const i=pi++%NP;pv[i]={l,m:l,vx,vy,vz,s,g,a};pa.set([x,y,z,s],i*4);pcx.set([...col,0],i*4)};
 function puffs(dt){for(let i=0;i<NP;i++){const p=pv[i],o=i*4;if(p.l<=0){pcx[o+3]=0;continue}p.l-=dt;const u=1-Math.max(0,p.l)/p.m;p.vy-=p.g*dt;pa[o]+=(p.vx+(p.g?0:Math.sin(t*2+i)*.012))*dt;pa[o+1]+=p.vy*dt;pa[o+2]+=p.vz*dt;if(p.g&&pa[o+1]<TOP+.004){pa[o+1]=TOP+.004;p.vy*=-.35;p.vx*=.6;p.vz*=.6}pa[o+3]=p.g?p.s:p.s*(1+u*2.4);pcx[o+3]=p.a*(p.g?Math.min(1,(1-u)*3)*(.55+.45*Math.sin(t*26+i*9)):Math.sin(Math.min(1,u*1.15)*Math.PI))}pg.attributes.a.needsUpdate=pg.attributes.c.needsUpdate=true}
 /* ---------- picture: background blur, glow and a filmic finish ---------- */
 const cam=new T.PerspectiveCamera(30,1,.05,40),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);let rt=null,b1=null,b2=null,W2=1,H2=1,ratio=1,view2={x:0,y:0,w:1,h:1};
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',DZ='uniform float n,f,foc;float dist(float d){float z=d*2.-1.;return 2.*n*f/(f+n-z*(f-n));}float coc(float d){return smoothstep(foc+.42,foc+2.6,dist(d));}';
 const uni={n:{value:cam.near},f:{value:cam.far},foc:{value:1.6}},down=new T.ShaderMaterial({uniforms:{...uni,t:{value:null},d:{value:null},px:{value:new T.Vector2()}},vertexShader:vs,fragmentShader:`uniform sampler2D t,d;uniform vec2 px;varying vec2 u;${DZ}void main(){vec4 s=vec4(0.);for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 q=u+(vec2(i,j)-.5)*px*2.;vec3 c=min(texture2D(t,q).rgb,vec3(14.));float k=coc(texture2D(d,q).x);s+=vec4(c*(k+.002),k+.002);}gl_FragColor=s*.25;}`});
 const blur=new T.ShaderMaterial({uniforms:{t:{value:null},dir:{value:new T.Vector2()}},vertexShader:vs,fragmentShader:`uniform sampler2D t;uniform vec2 dir;varying vec2 u;void main(){vec4 s=vec4(0.);float w=0.;for(int i=0;i<40;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/40.);vec4 c=texture2D(t,u+dir*r*vec2(cos(a),sin(a)));float k=1.+min(3.,dot(c.rgb,vec3(.33))/max(c.a,.002)*.35);s+=c*k;w+=k;}gl_FragColor=s/w;}`});
 const fin=new T.ShaderMaterial({uniforms:{...uni,t:{value:null},d:{value:null},b:{value:null},gl:{value:null},fade:{value:1},asp:{value:1},tm:{value:0}},vertexShader:vs,fragmentShader:`uniform sampler2D t,d,b,gl;uniform float fade,asp,tm;varying vec2 u;${DZ}void main(){vec3 c=texture2D(t,u).rgb;vec4 q=texture2D(b,u);float k=coc(texture2D(d,u).x);c=mix(c,q.rgb/max(q.a,.002),k*step(.004,q.a));vec4 g=texture2D(gl,u);c+=max(vec3(0.),g.rgb)*.05;vec2 v=(u-.5)*vec2(min(asp,1.4),1.);c*=1.08*(1.-.42*dot(v,v));c*=fade;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+tm)*43758.5453)-.5)*.012;}`});
 for(const m of[down,blur,fin])m.depthTest=m.depthWrite=false;
 function resize(w,h,rat=ratio){W2=w;H2=h;ratio=rat;place(view2)}
 // the part of the page, in page pixels, that the order panel leaves free
 function place(v){const ch=!rt||Math.abs(v.w*ratio-rt.width)>1||Math.abs(v.h*ratio-rt.height)>1;view2=v;if(!ch)return;const w=Math.max(8,Math.floor(v.w*ratio)),h=Math.max(8,Math.floor(v.h*ratio)),o={type:T.HalfFloatType,depthBuffer:false};rt?.depthTexture.dispose();rt?.dispose();b1?.dispose();b2?.dispose();rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});b1=new T.WebGLRenderTarget(w>>1,h>>1,o);b2=new T.WebGLRenderTarget(w>>1,h>>1,o);cam.aspect=w/h}
 const pass=(m,to)=>{quad.material=m;r.setRenderTarget(to);r.render(qs,qc)};
 /* ---------- the service ---------- */
 let t=0,st='idle',T0=0,calm=false,cues=null,cyc=0,scyc=0,starOn=false,fade=1,snap=true,icon=0,goat=false,hot=false,lastX=0,lastSX=0,placed=false;
 const eye=new V3(0,1.35,1.55),look=new V3(0,1.1,-.5),wantE=new V3(),wantL=new V3(),A=new V3(),B=new V3(),rr={p:new V3(),w:0},rl={p:new V3(),w:0},P=copy(POSES.BASE),Q=copy(POSES.BASE);
 const STAND={hy:0,p:.02,r:0,lr:0,tw:0,b:.03,np:.02,ny:0,R:[-.10,-.50,.05],L:[.10,-.50,.05],Re:[-.7,0,-.8],Le:[.7,0,-.8],Rp:[.9,0,-.2],Lp:[-.9,0,-.2],Rf:.35,Lf:.35,k:0,kk:.3},set=(o,p)=>{for(const k in p)if(Array.isArray(p[k]))for(let i=0;i<3;i++)o[k][i]=p[k][i];else o[k]=p[k];return o};
 const CLASP={R:[.16,-.30,.30],L:[-.05,-.31,.32],Rp:[.5,-.6,-.5],Lp:[-.3,.2,-.9],Re:[-.9,-.5,-.8],Le:[.9,-.5,-.8]},go=(s,c)=>{st=s;T0=t;cues=c||null},once=(k,at,e)=>{if(cues&&!cues['_'+k]&&e>=at){cues['_'+k]=1;cues[k]?.()}};
 const TV={bring:{walk:1.75,put:2.35,end:3.1},lift:{grab:.55,off:.8,up:1.9,star:2.0,show:3.3}};
 function sim(dt){t+=dt;const e=calm?99:t-T0;let x=WX,yaw=0,amp=0,carry=0,hy=0;set(P,STAND);rr.w=rl.w=0;P.hy=0;P.np=.02+.01*Math.sin(t*.7);P.b=.03+.008*Math.sin(t*1.6);
  let trayV=false,lidOn=true,fd=1;
  const breath=Math.sin(t*1.6)*.006;
  if(st==='offer'){P.R=set({R:P.R},{R:[.16,-.30,.30]}).R;P.L=set({L:P.L},{L:[-.05,-.31,.32]}).L;P.Rp[0]=.5;P.Rp[1]=-.6;P.Rp[2]=-.5;P.Lp[0]=-.3;P.Lp[1]=.2;P.Lp[2]=-.9;P.Re[0]=-.9;P.Le[0]=.9;P.Re[1]=P.Le[1]=-.5;P.p=.05;P.np=.08;fd=ease(e/.5);x=WX}
  else if(st==='out'){const k=e/1.1;x=WX+Math.max(0,e-.15)**1.5*1.7;yaw=Math.PI/2*ease(e/.4);amp=ease(e/.35);fd=1-ease((e-.6)/.45)}
  else if(st==='bring'){const v=TV.bring,k=cl(e/v.walk,0,1),s=k<.75?k:(.75+(k-.75)-(k-.75)**2*2);x=lp(-2.3,WX,cl(s/.875,0,1));yaw=Math.PI/2*(1-ease((e-v.walk*.80)/.5));amp=1-ease((e-v.walk*.88)/.25);carry=1-ease((e-v.walk-.05)/(v.put-v.walk));trayV=true;fd=ease(e/.35);const dn=ease((e-v.walk-.05)/(v.put-v.walk));P.p=.04+.40*Math.sin(Math.min(1,dn)*Math.PI/2)*(1-ease((e-v.put-.1)/.6));P.b=.05+.1*dn*(1-ease((e-v.put-.1)/.6));P.np=.12;const hold=1-ease((e-v.put)/.35);rr.w=rl.w=hold;if(e>v.put){set(P,CLASP)}once('placed',v.put,e);once('ready',v.end-.35,e)}
  
  else if(st==='lift'||st==='shown'){const v=TV.lift,q=st==='shown'?99:e;trayV=true;const g=ease(q/v.grab),u=ease((q-v.off)/(v.up-v.off));P.p=.05+.30*g*(1-u*.75);P.b=.05+.08*g*(1-u);P.np=.16*(1-ease((q-1.5)/.6));P.ny=.55*ease((q-2)/.6);set(P,{L:[.05,-.36,-.16],Le:[.9,0,-.5],Lp:[0,-.2,-1],Rp:[.1,-.95,.2],R:[-.1,-.1,.5],Re:[-.9,-.1,-.2]});P.Rf=.75;rr.w=g;x=WX-.36*ease((q-1.3)/.9);amp=.5*Math.sin(cl((q-1.3)/.9,0,1)*Math.PI);lidOn=u<=0;
   // the lid tips up from the side nearest you, lets the steam out, then swings away
   const l=DISH;lid.position.set(l.x-.50*ease((u-.25)/.75)-.16*u,l.y+LIDY+.36*Math.sin(cl(u*1.2,0,1)*Math.PI/2)-.10*ease((u-.7)/.3),l.z-.10*Math.sin(cl(u*2,0,1)*Math.PI/2)-.36*ease((u-.3)/.7));lid.rotation.set(-.55*Math.sin(cl(u*1.6,0,1)*Math.PI)*(1-u*.3)-.12*u,0,.38*ease((u-.4)/.6));
   once('off',v.off,q);once('star',v.star,q);once('show',v.show,q);if(q>v.star&&!starOn)enter()}
  else if(st==='away'){trayV=true;lidOn=false;fd=1-ease(e/.4);x=WX-.36;P.ny=.4;rr.w=1;set(P,{L:[.05,-.36,-.16],Le:[.9,0,-.5]});P.Rf=.75}
  // the waiter
  const g=wt.g;const px=wt.g.position.x,mv=Math.abs(x-px);if(mv<.5)cyc+=mv/K/(4*STEP);hy=-.022*amp*(1+Math.cos(cyc*4*Math.PI))-.02;P.hy=hy+breath*.3;const sw=Math.sin(cyc*2*Math.PI)*.22*amp;if(!rr.w&&st==='out'){P.R[2]+=sw;P.L[2]-=sw}P.tw=.10*sw;g.position.set(x,HIP,WZ);g.rotation.y=yaw;g.visible=!(st==='bring'&&e<.02);g.updateMatrixWorld();walk(wt,cyc,amp,1.045);
  // the dish: in his hands, then on the table
  tray.visible=lid.visible=trayV;if(st==='bring'){A.set(0,.20+Math.sin(cyc*4*Math.PI)*.004,.47).applyMatrix4(g.matrixWorld);tray.position.lerpVectors(DISH,A,carry);if(carry>0&&carry<1)tray.position.y+=.05*Math.sin(carry*Math.PI)}else tray.position.copy(DISH);
  if(food)food.visible=!lidOn;if(lidOn){lid.position.copy(tray.position);lid.position.y+=LIDY;lid.rotation.set(0,0,0)}
  if(st==='bring'){const hs=(s,o)=>{A.set(s*.150,-.012,-.035).applyAxisAngle(UP,g.rotation.y).add(tray.position);local(wt,A,o.p);o.p.x+=s*.035;o.p.z-=.085};hs(-1,rr);hs(1,rl);if(e<TV.bring.put+.1){set(P,{Rp:[.45,.85,.1],Lp:[-.45,.85,.1],Re:[-.8,-.7,-.3],Le:[.8,-.7,-.3],Rf:.25,Lf:.25})}}
  if(st==='lift'||st==='shown'||st==='away'){A.set(0,.200,0).applyEuler(lid.rotation).add(lid.position);local(wt,A,rr.p);const wr=wt.rig;GR.lerp(B.copy(wr.palm.R).sub(wr.x[wr.I['wrist.R']]),.5);rr.p.sub(GR);rr.p.y+=.02}
  wt.apply(P,snap?999:11,dt||1e-3,rr,rl);
  if(starOn)drivestar(dt);for(const q of guests){q.o.np=.05+.08*Math.sin(t*.8+q.x*3);q.o.ny=.2*Math.sin(t*.5+q.x);q.o.R[1]=-.30+.05*Math.max(0,Math.sin(t*.6+q.x*5));q.m.apply(q.o,6,dt||1)}
  fade=fd;
  if(trayV&&!lidOn&&hot&&st!=='away'){const n=st==='lift'&&e<TV.lift.up+.3?46:13;if(Math.random()<dt*n)puff(DISH.x+(Math.random()-.5)*.13,DISH.y+.06,DISH.z+(Math.random()-.5)*.11,(Math.random()-.5)*.03,.13+Math.random()*.09,(Math.random()-.5)*.02,1.7+Math.random(),.045,0,[1,.97,.92],.085)}
  puffs(dt);flames.forEach((f,i)=>{const k=1+.12*Math.sin(t*11+i*2)+.08*Math.sin(t*23+i);f.scale.set(1,2.3*k,1);if(!i)cand.intensity=.55*k})}
 const UP=new V3(0,1,0),GR=new V3(0,-.02,.1);
 function sparkle(){const n=goat?240:icon===1?110:icon===0?46:0,c=icon===1?[1,.80,.34]:[.66,.95,1];for(let i=0;i<n;i++){const a=Math.random()*6.28,v=.25+Math.random()*.55;puff(DISH.x+Math.cos(a)*.1,DISH.y+.08,DISH.z+Math.sin(a)*.1,Math.cos(a)*v,.9+Math.random()*1.3,Math.sin(a)*v*.7,1.3+Math.random()*.9,.004+Math.random()*.005,2.6,goat?[[1,.45,.7],[1,.82,.3],[.4,1,.8],[.75,.5,1]][i%4]:c,1)}}
 let S0=0;const SX=.40,SZ=-.74;function enter(){starOn=true;S0=t;star.g.visible=true;star.g.position.set(calm?SX:2.1,HIP,SZ);mixTo(star.rig.cur,STAND,1);scyc=0}
 function drivestar(dt){const e=calm?99:t-S0,k=cl(e/1.35,0,1),x=lp(2.1,SX,1-(1-k)**1.6),m=star,mv=Math.abs(x-m.g.position.x);scyc+=mv/K/(4*STEP);const amp=1-ease((e-1.0)/.4),yaw=-Math.PI/2*(1-ease((e-.95)/.45))-.10;m.g.position.set(x,HIP,SZ);m.g.rotation.y=yaw;walk(m,scyc,amp,1.05);set(Q,STAND);const sw=Math.sin(scyc*2*Math.PI)*.24*amp;Q.R[2]+=sw;Q.L[2]-=sw;Q.hy=-.022*amp*(1+Math.cos(scyc*4*Math.PI))-.03;Q.R[0]=-.16;Q.L[0]=.16;Q.b=.03+.012*Math.sin(t*1.7);
  // a legend throws both arms up, everyone else waves, and then they rest their hands on their hips
  const c=ease((e-1.3)/.35),d=ease((e-(icon===1?3.6:3.0))/.6),mix=(k,v,w)=>{for(let i=0;i<3;i++)Q[k][i]=lp(Q[k][i],v[i],w)};if(icon===1){mix('R',[-.20,.38,.16],c*(1-d));mix('L',[.20,.38,.16],c*(1-d));mix('Rp',[.2,.2,1],c);mix('Lp',[-.2,.2,1],c);Q.Rf=Q.Lf=lp(.35,.95,c*(1-d));Q.np=-.10*c*(1-d)}else if(icon===0){mix('R',[-.22+.07*Math.sin(t*9),.24,.24],c*(1-d));mix('Rp',[0,.15,1],c);mix('Re',[-.6,-.9,0],c);Q.Rf=lp(.35,.03,c*(1-d))}else{Q.np=.16*c;Q.b+=.08*c}
  if(icon!==2){mix('R',[-.17,-.43,.06],d);mix('L',[.17,-.43,.06],d)}m.apply(Q,snap?999:10,dt||1e-3);m.sun(A.set(-.35,.75,.55).normalize().transformDirection(cam.matrixWorldInverse))}
 function camera(dt){const e=calm?99:t-T0,asp=cam.aspect,narrow=cl((1.5-asp)/.9,0,1);let f=32,sp=2.6;
  if(st==='offer'||st==='out'){wantE.set(.10,1.50,1.70);wantL.set(0,1.40,-.75)}
  else if(st==='bring'){const k=ease((e-1.0)/1.4);wantE.set(lp(.45,.16,k),lp(1.45,1.42,k),lp(1.9,1.75,k));wantL.set(lp(-.12,0,k),lp(1.30,1.22,k),lp(-.7,-.35,k));f=lp(32,37,k)}
  
  else if(st==='lift'&&e<TV.lift.star+.35){const k=ease(e/1.5);wantE.set(lp(.14,.10,k),lp(1.42,1.29,k),lp(1.75,.80,k));wantL.set(0,lp(1.22,.83,k),lp(-.35,-.02,k));f=lp(37,30,k);sp=4.5}
  else{wantE.set(.04+.03*Math.sin(t*.35),1.50,1.90);wantL.set(.03,1.265,-.45);f=37;sp=2.2}
  // narrow screens stand further back so that both people fit
  const back=narrow*(st==='lift'&&e<TV.lift.star+.35?.12:.66);A.copy(wantE).sub(wantL);wantE.addScaledVector(A,back);;const k=snap?1:1-Math.exp(-sp*dt);eye.lerp(wantE,k);look.lerp(wantL,k);cam.fov=snap?f:cam.fov+(f-cam.fov)*k;if(API.over){const o=API.over;eye.set(o[0],o[1],o[2]);look.set(o[3],o[4],o[5]);cam.fov=o[6]}cam.position.copy(eye);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();uni.foc.value=eye.distanceTo(A.set(0,1.1,WZ))+.0}
 const API={resize,place,
  // what the restaurant does next. Cues are called as the moment comes: placed, ready, off, show
  offer(){go('offer');starOn=false;star.g.visible=false;snap=true;eye.set(.2,1.45,1.8)},
  out(){go('out')},
  bring(p,c){icon=p.icon;goat=!!p.goat;hot=HOT.has(p.food);setFood(p.food,p.logo);star.dress({kit:p.kit,v:p.body,tone:p.tone,deep:p.deep,col:p.cap,ink:p.ink,num:p.num,blue:p.blue,legs:'#1c222c',face:p.face,hair:p.hair});star.body.material.userData.u.civ.value=1;{const c=star.body.material.userData.u.tone.value;c.r*=1.32;c.g*=1.14;c.b*=1.04};starOn=false;star.g.visible=false;for(const q of pv)q.l=0;go('bring',c);snap=true;wt.g.position.x=-2.3},
  lift(c){go('lift',{...c,off(){sparkle();c.off?.()}})},
  away(){go('away')},
  night(n){view.material.color.setRGB(...(n?[.20,.24,.42]:[1.15,1.15,1.15]))},
  frame(o){calm=o.calm;const dt=Math.min(.25,o.dt);sim(dt);camera(dt);snap=false;fin.uniforms.fade.value=fade;if(API.dry)return;const x=view2.x*ratio,y=(H2-view2.y-view2.h)*ratio;
   pm.uniforms.k.value=rt.height/Math.tan(cam.fov*Math.PI/360)*.5;r.setRenderTarget(rt);r.render(S,cam);down.uniforms.t.value=rt.texture;down.uniforms.d.value=rt.depthTexture;down.uniforms.px.value.set(1/rt.width,1/rt.height);pass(down,b1);const as=rt.width/rt.height;blur.uniforms.t.value=b1.texture;blur.uniforms.dir.value.set(.020/as,.020);pass(blur,b2);
   fin.uniforms.t.value=rt.texture;fin.uniforms.d.value=rt.depthTexture;fin.uniforms.b.value=b2.texture;fin.uniforms.gl.value=b2.texture;fin.uniforms.asp.value=as;fin.uniforms.tm.value=t%7;quad.material=fin;r.setRenderTarget(null);r.setViewport(view2.x,H2-view2.y-view2.h,view2.w,view2.h);r.render(qs,qc);pm.uniforms.fd.value=fade;r.autoClear=false;r.render(PS,cam);r.autoClear=true;r.setViewport(0,0,W2,H2)},
  get state(){return st},over:null,dry:false,cam};
 resize(innerWidth,innerHeight,r.getPixelRatio());return API}
