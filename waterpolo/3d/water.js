// The pool water: a small ripple and foam simulation, and one full-screen pass that
// bends, tints and lights everything seen through the surface.
import * as T from './three.min.js';
const V3=T.Vector3;
export const PX=15,PZ=10.25; // half size of the water in metres
const N=256;
// a tileable height field, its slopes, and the caustics that light bent through it would draw
function surface(){
 const h=new Float32Array(N*N),waves=[];let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const k=2+Math.pow(R(),1.7)*15,a=R()*6.283,kx=Math.round(Math.cos(a)*k),ky=Math.round(Math.sin(a)*k),l=Math.hypot(kx,ky);if(l<1.5)continue;waves.push([kx,ky,R()*6.283,1/Math.pow(l,1.35)])}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const[a,b,p,m]of waves)v+=m*Math.sin((a*x+b*y)/N*6.2832+p);h[y*N+x]=v}
 const at=(x,y)=>h[((y+N)%N)*N+(x+N)%N],hf=T.DataUtils.toHalfFloat,d=new Uint16Array(N*N*4),c=new Float32Array(N*N),q=3,K=10.5;
 for(let y=0;y<N*q;y++)for(let x=0;x<N*q;x++){const u=x/q,v=y/q,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j,gx=(a,b)=>at(a+1,b)-at(a-1,b),gy=(a,b)=>at(a,b+1)-at(a,b-1),mix=f=>(f(i,j)*(1-fu)+f(i+1,j)*fu)*(1-fv)+(f(i,j+1)*(1-fu)+f(i+1,j+1)*fu)*fv;
  const X=u-mix(gx)*K*3,Y=v-mix(gy)*K*3,a=Math.floor(X),b=Math.floor(Y),r=X-a,t=Y-b;for(const[o,p,w]of[[0,0,(1-r)*(1-t)],[1,0,r*(1-t)],[0,1,(1-r)*t],[1,1,r*t]])c[((b+p)%N+N)%N*N+((a+o)%N+N)%N]+=w/(q*q)}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=hf((at(x+1,y)-at(x-1,y))*4);d[i+1]=hf((at(x,y+1)-at(x,y-1))*4);d[i+2]=hf(at(x,y)*.4);d[i+3]=hf(Math.min(6,c[y*N+x]))}
 const t=new T.DataTexture(d,N,N,T.RGBAFormat,T.HalfFloatType);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// cell noise for the bubbles in the foam
function bubbles(){const n=256,pts=[];let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(const[c,k]of[[13,1],[30,.8],[60,.6]])pts.push([c,k,[...Array(c*c)].map(()=>[R(),R()])]);
 const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4;pts.forEach(([c,k,p],j)=>{const u=x/n*c,v=y/n*c,i0=Math.floor(u),j0=Math.floor(v);let a=9,b=9;for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){const P=p[((j0+q+c)%c)*c+(i0+r+c)%c],e=Math.hypot(i0+r+P[0]-u,j0+q+P[1]-v);if(e<a){b=a;a=e}else if(e<b)b=e}d[o+j]=Math.min(255,(b-a)*330)});d[o+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
export const SKY=`
uniform vec3 sun;uniform float dusk,fld;
float FL=1.;
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.60,.86,1.12),vec3(.045,.22,.78),pow(clamp(y*1.3,0.,1.),.60));
 float s=max(dot(d,sun),0.);c+=vec3(1.,.82,.55)*(.30*pow(s,8.)+.9*pow(s,90.));if(dusk<.5)return c;
 // night: a dark sky with stars, and floodlights on four towers that shine on the water
 c=mix(vec3(.052,.080,.150),vec3(.006,.013,.045),pow(clamp(y*1.6,0.,1.),.5));vec3 g=floor(d*85.);float k=fract(sin(dot(g,vec3(12.99,78.23,37.72)))*43758.5);vec3 q=fract(d*85.)-.5;c+=vec3(.8,.88,1.)*step(.988,k)*smoothstep(.34,.0,length(q))*smoothstep(.08,.3,y);
 vec3 f=vec3(abs(d.x),d.y,abs(d.z)),l=normalize(vec3(29.,10.,8.)),l2=normalize(vec3(12.,12.,24.));float a=max(max(dot(f,l),0.),max(dot(f,l2),0.));c+=fld*FL*vec3(.92,.97,1.)*(6.*pow(a,1400.)+.35*pow(a,90.)+.05*pow(a,10.));return c;}`;
// soft white clouds, only worked out where the sky itself is seen
const CLOUD=`
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
vec3 clouds(vec3 c,vec3 d){if(d.y<.015)return c;vec2 p=d.xz/(d.y+.16)*1.25+vec2(time*.006,3.7);float a=0.,m=.5,b=0.;vec2 q=p;for(int i=0;i<5;i++){a+=m*ns(q);q=q*2.07+7.3;m*=.5;}
 b=ns((p+sun.xz*.35)*2.1)*.5+ns((p+sun.xz*.35)*4.3)*.25;float k=smoothstep(.47,.74,a)*smoothstep(.015,.14,d.y);vec3 w=mix(vec3(1.18,1.14,1.08),vec3(.62,.72,.86),smoothstep(.15,.62,b)*.8);w=mix(w,vec3(.030,.040,.075),dusk);return mix(c,w,k*mix(.92,.7,dusk));}`;
const V='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const SIM=`precision highp float;varying vec2 vUv;uniform sampler2D prev;uniform vec2 px;uniform float dt;uniform vec4 hit[28];uniform vec2 amt[28];uniform int cnt;
void main(){vec4 c=texture2D(prev,vUv);float s=texture2D(prev,vUv+vec2(px.x,0.)).r+texture2D(prev,vUv-vec2(px.x,0.)).r+texture2D(prev,vUv+vec2(0.,px.y)).r+texture2D(prev,vUv-vec2(0.,px.y)).r;
 float h=c.r+(c.r-c.g)*.988+.2*(s-4.*c.r);h*=.997;
 float f=c.b*.92+.02*(texture2D(prev,vUv+px*vec2(1.3,1.)).b+texture2D(prev,vUv-px*vec2(1.3,1.)).b+texture2D(prev,vUv+px*vec2(-1.,1.3)).b+texture2D(prev,vUv-px*vec2(-1.,1.3)).b);f*=exp(-dt*.75);f=max(0.,f-dt*.035);
 vec2 w=(vUv-.5)*vec2(30.,20.5);
 for(int i=0;i<28;i++){if(i>=cnt)break;vec2 d=w-hit[i].xy;float g=exp(-dot(d,d)/(hit[i].z*hit[i].z));h+=g*amt[i].x;f+=g*amt[i].y;}
 gl_FragColor=vec4(clamp(h,-.35,.35),c.r,min(f,1.5),1.);}`;
const FRAG=`precision highp float;varying vec2 vUv;
uniform sampler2D tCol,tDep,tSim,tWav,tBub;uniform mat4 ivp,vp;uniform vec3 eye;uniform float time,vig,ssr,fade,glow,near,lens;uniform vec3 dof,clr,wtr;uniform vec4 rim;uniform sampler2D tHalf,tBlur;uniform vec2 px0;
${SKY}
${CLOUD}
vec3 wpos(vec2 u,float d){vec4 p=ivp*vec4(u*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
vec2 su(vec2 p){return p/vec2(30.,20.5)+.5;}
vec4 wav(vec2 p){vec4 a=texture2D(tWav,p*.105+vec2(time*.013,time*.009)),b=texture2D(tWav,p.yx*.19+vec2(-time*.02,time*.012)),c=texture2D(tWav,p*.47+vec2(time*.03,-time*.041));
 return vec4(a.xy*.52+b.yx*.4+c.xy*.17,a.z*.62+b.z*.38,1.);}
float caus(vec2 p){float a=texture2D(tWav,p*.17+vec2(time*.021,time*.012)).a,b=texture2D(tWav,p.yx*.21-vec2(time*.017,-time*.02)).a;return min(a,b)*1.55;}
// at night lamps in the pool walls light the water from inside
float lamps(vec3 P){vec3 a=vec3(mod(P.x+3.,6.)-3.,P.y+1.0,10.2-abs(P.z)),b=vec3(14.9-abs(P.x),P.y+1.0,mod(P.z+2.5,5.)-2.5);return 1./(1.+dot(a,a)*.55)+1./(1.+dot(b,b)*.55);}
vec3 under(vec3 col,vec3 P,float len){float dep=max(0.,-P.y);vec2 q=P.xz+sun.xz/sun.y*dep*.75;
 float body=near*smoothstep(-1.75,-1.45,P.y);len*=1.+.9*body;col*=1.-.30*body*smoothstep(.02,.4,dep);
 col*=mix(1.,mix(.46,.62,dusk)+mix(.92,.42,dusk)*caus(q),smoothstep(0.,.35,dep)*exp(-dep*.12));
 vec3 tr=exp(-vec3(.62,.13,.07)*len);vec3 fog=vec3(.004,.205,.315)*wtr*(1.-exp(-len*.42))*mix(1.,.30,dusk);if(dusk>.5){float g=lamps(P);col*=.62+g*1.9;fog+=vec3(.05,.44,.56)*g*(1.-exp(-len*.9))*.75;}return col*tr+fog;}
void main(){
 float d=texture2D(tDep,vUv).x;vec3 P=wpos(vUv,d),F=wpos(vUv,1.),rd=normalize(F-eye);vec3 col=texture2D(tCol,vUv).rgb;
 float far0=length(P-eye);bool wet=false;if(d>.99999){FL=0.;col=clouds(skyCol(rd),rd);FL=1.;}else{vec2 o=max(abs(P.xz)-vec2(13.5,9.6),0.);col*=mix(1.,.30+.70*exp(-length(o)*.30),dusk);}
 if(rd.y<-.001){
  float t=-eye.y/rd.y;vec3 W=eye+rd*t;vec2 e=vec2(15.,10.25);
  if(abs(W.x)<e.x&&abs(W.z)<e.y){
   vec4 s=texture2D(tSim,su(W.xz));vec4 w=wav(W.xz);float h=w.z*.052+s.r*.85;t=(h-eye.y)/rd.y;W=eye+rd*t;
   if(t<length(P-eye)||d>.99999){
    vec2 px=vec2(1./512.,1./352.),u=su(W.xz);float hx=texture2D(tSim,u+vec2(px.x,0.)).r-texture2D(tSim,u-vec2(px.x,0.)).r,hz=texture2D(tSim,u+vec2(0.,px.y)).r-texture2D(tSim,u-vec2(0.,px.y)).r;
    float far=1./(1.+t*.05);vec3 n=normalize(vec3(-w.x*.30*far-hx*5.5,1.,-w.y*.30*far-hz*5.5));
    float len=length(P-W);vec2 off=n.xz*vec2(1.,-.7)*min(len,1.2)*.42/max(t,.8);
    vec2 uv2=clamp(vUv+off,.001,.999);float d2=texture2D(tDep,uv2).x;vec3 P2=wpos(uv2,d2);if(P2.y>h+.01){uv2=vUv;P2=P;}
    vec3 bed=texture2D(tCol,uv2).rgb;bed=under(bed,P2,length(P2-W));
    vec3 r=reflect(rd,n);r.y=abs(r.y);float fr=min(.02+.98*pow(1.-max(dot(-rd,n),0.),5.),.60);
    vec3 env=skyCol(normalize(r+vec3(0.,.06,0.)));float st=smoothstep(.30,.12,r.y);float cr=texture2D(tBub,vec2(atan(r.x,r.z)*1.7,r.y*2.2)).g;env=mix(env,mix(mix(vec3(.10,.17,.24),vec3(.40,.44,.48),cr),rim.rgb*(.7+.7*cr),rim.a)*mix(1.,.30,dusk),st*.80);
    if(ssr>.5&&t<26.){vec3 q=W;float stp=.22;for(int i=0;i<11;i++){q+=r*stp;stp*=1.32;vec4 c=vp*vec4(q,1.);vec2 c2=c.xy/c.w*.5+.5;if(c2.x<0.||c2.x>1.||c2.y>1.||c2.y<0.)break;float sd=texture2D(tDep,c2).x;vec3 sp=wpos(c2,sd);float a=distance(sp,eye),b=distance(q,eye);if(a<b&&b-a<stp*1.6+.15&&sp.y>.02&&abs(sp.x)<14.8&&abs(sp.z)<9.4){env=texture2D(tCol,c2).rgb;break;}}}
    vec3 hv=normalize(sun-rd);float sp=pow(max(dot(n,hv),0.),900.)*26.+pow(max(dot(n,hv),0.),120.)*.5;
    vec3 wc=mix(bed,env,fr)+vec3(1.,.92,.78)*sp*mix(1.,.5,dusk);
    // light seen through the tops of the ripples
    wc+=vec3(.01,.10,.11)*max(0.,h*3.+w.x*.3)*mix(1.,.4,dusk);
    // foam: bubbles that thin out as it fades
    vec3 b=texture2D(tBub,W.xz*.55+n.xz*.12).rgb,b2=texture2D(tBub,W.zx*.23+vec2(time*.01,0.)).rgb;float cell=b.r*.45+b.g*.35+b2.r*.30,fo=s.b;
    float fm=smoothstep(.02,.55,fo-(cell*.62)*(1.-smoothstep(.75,1.4,fo)*.6));
    // close up the foam is a lace of bubbles, never a solid sheet
    if(near>.5){vec3 b3=texture2D(tBub,W.xz*1.7+n.xz*.2+vec2(0.,time*.02)).rgb;float c3=cell*.55+b3.r*.30+b3.g*.25;fm=smoothstep(.0,.50,min(fo,.62+.10*b2.r)-c3*.78)*.88;cell=mix(cell,c3,.6);}float lit=.62+.38*max(dot(n,sun),0.)+.25*(1.-cell);
    wc=mix(wc,vec3(.86,.94,.96)*lit*mix(1.0,.55,dusk),fm*.94);
    // a soft white line where the water meets a body
    float edge=1.-smoothstep(0.,.045,max(0.,h-P.y)+max(0.,length(P-W)-.12));wc+=vec3(.5,.56,.58)*edge*(.10+.45*b.g)*.5*mix(1.,.5,dusk)*step(d,.9999);
    col=wc;wet=true;
   }}}

 // replays: what is far behind the player goes soft, as through a long lens
 if(dof.z>0.&&!wet){float k=dof.z*smoothstep(dof.x,dof.y,d>.99999?200.:far0);if(k>.02&&lens<.5)col=mix(col,texture2D(tBlur,vUv).rgb*(d>.99999?1.:mix(1.,.6,dusk)),smoothstep(.02,.4,k));else if(k>.02){
  // gathers light over a disc, leaving out anything nearer that is in focus, so nothing sharp shows through or bleeds round the player
  vec2 R=vec2(px0.y/px0.x,1.)*.0165*k;float a0=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;vec3 g=vec3(0.);float m=0.;
  for(int i=0;i<20;i++){float f=float(i)+.5,a=a0+f*2.39996;vec2 q=vUv+vec2(cos(a),sin(a))*sqrt(f/20.)*R;vec3 c=min(texture2D(tHalf,q).rgb,vec3(3.));float z=length(wpos(q,texture2D(tDep,q).x)-eye),w=smoothstep(dof.x-1.,dof.x+2.,z)*(1.+dot(c,vec3(.35)));g+=c*w;m+=w;}
  if(m>.5)col=mix(col,g/m*(d>.99999?1.:mix(1.,.6,dusk)),smoothstep(.02,.22,k));}}
 if(glow>0.){vec3 g=texture2D(tBlur,vUv).rgb;col+=max(g-vec3(.95),0.)*glow;}
 if(near>.5){float l=dot(col,vec3(.25,.65,.10));col=max(vec3(0.),mix(vec3(l),col,1.10));col*=mix(.90,1.06,smoothstep(.02,.45,l));}
 float v=length((vUv-.5)*vec2(1.,.9));col*=1.-smoothstep(.35,.95,v)*(.22+vig*.75);
 gl_FragColor=vec4(col*fade,1.);
 #include <tonemapping_fragment>
 {vec3 c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(.97,1.,1.035),vec3(1.025,1.005,.965),smoothstep(.1,.8,l));gl_FragColor.rgb=clamp(c,0.,1.);}
 #include <colorspace_fragment>
}`;
// small soft copies of the picture, for glow and for the soft background in replays
const DOWN='precision highp float;varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,vUv+o*px).rgb,vec3(9.));}gl_FragColor=vec4(c*.25,1.);}';
const BLUR='precision highp float;varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+px*1.385).rgb+texture2D(t,vUv-px*1.385).rgb)*.316;c+=(texture2D(t,vUv+px*3.231).rgb+texture2D(t,vUv-px*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}';
export function makeWater(r,sun){
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;scene.add(quad);
 const o={type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
 let a=new T.WebGLRenderTarget(512,352,o),b=new T.WebGLRenderTarget(512,352,o);
 const hit=[...Array(28)].map(()=>new T.Vector4()),amt=[...Array(28)].map(()=>new T.Vector2());
 const sim=new T.ShaderMaterial({vertexShader:V,fragmentShader:SIM,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{prev:{value:null},px:{value:new T.Vector2(1/512,1/352)},dt:{value:0},hit:{value:hit},amt:{value:amt},cnt:{value:0}}});
 const mat=new T.ShaderMaterial({vertexShader:V,fragmentShader:FRAG,depthTest:false,depthWrite:false,uniforms:{tCol:{value:null},tDep:{value:null},tSim:{value:null},tWav:{value:surface()},tBub:{value:bubbles()},ivp:{value:new T.Matrix4()},vp:{value:new T.Matrix4()},eye:{value:new T.Vector3()},time:{value:0},vig:{value:0},ssr:{value:1},near:{value:0},lens:{value:1},px0:{value:new T.Vector2(1,1)},fade:{value:1},dusk:{value:0},fld:{value:1},wtr:{value:new V3(1,1,1)},rim:{value:new T.Vector4()},sun:{value:sun},glow:{value:0},dof:{value:new V3()},clr:{value:new T.Color()},tHalf:{value:null},tBlur:{value:null}}});
 const small=(w,h)=>new T.WebGLRenderTarget(w,h,o),post=f=>new T.ShaderMaterial({vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:null},px:{value:new T.Vector2()}}}),down=post(DOWN),blur=post(BLUR);let h1=null,b1,b2;
 const u=mat.uniforms;let q=[];
 return{u,waves:u.tWav.value,
  hit(x,z,rad,h,foam){if(q.length<28&&isFinite(x+z+rad+h+foam))q.push([x,z,rad,h,foam])},
  step(dt,n){for(let k=0;k<n;k++){q.forEach((h,i)=>{hit[i].set(h[0],h[1],h[2],0);amt[i].set(h[3],h[4])});const v=sim.uniforms;v.cnt.value=k?0:q.length;v.prev.value=a.texture;v.dt.value=dt/n;quad.material=sim;r.setRenderTarget(b);r.render(scene,cam);[a,b]=[b,a]}q=[]},
  // three small passes: a quarter-size copy, then an eighth-size blur across and down
  soften(rt){const w=Math.max(8,rt.width>>2),h=Math.max(8,rt.height>>2);if(!h1||h1.width!==w||h1.height!==h){h1?.dispose();b1?.dispose();b2?.dispose();h1=small(w,h);b1=small(w>>1,h>>1);b2=small(w>>1,h>>1)}
   const go=(m,t,to,x,y)=>{m.uniforms.t.value=t;m.uniforms.px.value.set(x,y);quad.material=m;r.setRenderTarget(to);r.render(scene,cam)};go(down,rt.texture,h1,1/rt.width,1/rt.height);go(down,h1.texture,b2,1/w,1/h);go(blur,b2.texture,b1,2/w,0);go(blur,b1.texture,b2,0,2/h);u.tHalf.value=h1.texture;u.tBlur.value=b2.texture},
  draw(rt,c){u.px0.value.set(rt.width,rt.height);u.tCol.value=rt.texture;u.tDep.value=rt.depthTexture;u.tSim.value=a.texture;u.vp.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);u.ivp.value.copy(u.vp.value).invert();u.eye.value.copy(c.position);quad.material=mat;r.setRenderTarget(null);r.render(scene,cam)}}}
