// Swimmers: one skeleton, a set of poses for every move, and the skin, cap and suit materials.
// Model space: +z is forward, +x is the swimmer's left, y is up, and the hips are at the origin.
import * as T from './three.min.js';
import HAND from './hand.js';
const V3=T.Vector3,Q=T.Quaternion,cl=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>(t=cl(t,0,1),t*t*(3-2*t));
export const SC=.98; // life size: the men come out about 2 m tall and the women about 1.85 m, in a pool 25 m long
const raw=(b,C)=>new C(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer);
export function geo(d){const g=new T.BufferGeometry(),p=raw(d.p,Uint16Array),v=new Float32Array(d.n*3);for(let i=0;i<d.n*3;i++)v[i]=d.lo[i%3]+(d.hi[i%3]-d.lo[i%3])*p[i]/65535;
 g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(raw(d.nn,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(raw(d.uv,Uint16Array),2,true));g.setIndex(new T.BufferAttribute(raw(d.i,Uint16Array),1));
 if(d.j){g.setAttribute('skinIndex',new T.BufferAttribute(raw(d.j,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(raw(d.w,Uint8Array),4,true))}g.boundingSphere=new T.Sphere(new V3(),1.7);return g}
export const image=(b,type,srgb=true)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=new T.Texture(i);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;ok(t)};i.onerror=no;i.src=`data:image/${type};base64,${b}`});
// average colour, so that a skin texture can be used as detail on top of any skin tone
function mean(t){const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(t.image,t.image.width*.3,t.image.height*.35,t.image.width*.4,t.image.height*.3,0,0,32,32);const d=g.getImageData(0,0,32,32).data,m=[0,0,0];for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++)m[k]+=d[i+k]/1024;return new T.Color().setRGB(m[0]/255,m[1]/255,m[2]/255,T.SRGBColorSpace)}

/* ---------- poses ----------
   hy hip height, p lean forward, r lean to the right, lr roll about the length of the body (+ right shoulder down), tw twist of the trunk (+ left), b bend of the back,
   np/ny nod and turn of the head, R/L hand places from the shoulder [left, up, forward], Re/Le where the elbow points,
   Rp/Lp where the palm faces, Rf/Lf how closed the hand is, and on top of that Ri/Li for the pointing finger alone,
   Rt/Lt for the thumb and Rs/Ls how far the fingers spread, k leg style: 0 eggbeater, 1 flutter kick,
   lx legs driven down straight, as at the top of a jump, ls left leg in front of the right, hw how far the hips have turned (part of tw)

   A real throw runs from the legs up. The kick lifts the body, the hips turn towards the goal, the trunk follows, the elbow leads at
   shoulder height with the forearm laid back, and only then does the forearm whip over and the wrist snap. At release the elbow
   is still a little bent and the trunk leans away from the throwing arm; afterwards the palm turns outwards and the arm crosses
   the body. The free hand presses on the water all the while, and pulls in to help the turn */
const BASE={hy:-.55,p:.16,r:0,lr:0,tw:0,b:.05,np:-.05,ny:0,R:[-.27,-.26,.33],L:[.27,-.26,.33],Re:[-.8,-.3,-.4],Le:[.8,-.3,-.4],Rp:[0,-1,.2],Lp:[0,-1,.2],Rf:.15,Lf:.15,Ri:0,Li:0,Rt:0,Lt:0,Rs:0,Ls:0,k:0,kk:1,lx:0,ls:0,hw:0};
const pose=o=>({...BASE,...o});
const COCK=pose({hy:-.24,p:-.14,r:-.04,tw:-.80,hw:-.42,b:-.06,ny:.70,R:[-.20,.30,-.26],Re:[-.75,-.45,-.45],Rp:[.1,.35,.95],Rf:.20,Rs:.5,L:[.30,-.32,.34],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.6,ls:.4});
const OVER=pose({hy:-.12,p:.08,r:-.16,tw:.12,hw:.14,ny:.05,R:[-.12,.47,.24],Re:[-.9,0,.3],Rp:[0,.1,1],Rf:.12,Rs:.3,L:[.36,-.38,.04],Le:[.7,.1,-.6],Lp:[0,-1,0],kk:1.5,lx:.9,ls:.3});
const THROUGH=pose({hy:-.24,p:.42,r:-.10,tw:.78,hw:.40,b:.18,ny:-.60,R:[.20,-.06,.52],Re:[-.8,.4,0],Rp:[-.4,-.9,.1],Rf:.22,L:[.34,-.34,-.16],Le:[.6,-.1,-.7],kk:1.4,lx:.35,ls:.1});
const LOBUP=pose({hy:-.08,p:-.08,r:-.12,tw:.02,hw:.05,b:-.08,np:-.32,R:[-.08,.51,.18],Re:[-.9,-.1,.25],Rp:[0,.62,.78],Rf:.12,Rs:.3,L:[.38,-.36,.14],Le:[.7,.1,-.6],kk:1.5,lx:.9,ls:.25});
const LOBHANG=pose({...LOBUP,hy:-.16,p:-.02,np:-.42,R:[-.05,.49,.28],Rp:[-.1,-.75,.65],Rf:.28,Rs:0,lx:.4});
const SIDE=pose({hy:-.28,p:-.06,r:.10,tw:-.84,hw:-.44,b:-.04,ny:.74,R:[-.28,.14,-.28],Re:[-.7,-.5,-.5],Rp:[.1,.2,1],Rf:.20,Rs:.5,L:[.30,-.32,.34],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.6,ls:.4});
const SKIPOUT=pose({hy:-.28,p:.56,r:-.02,tw:.72,hw:.40,b:.22,ny:-.55,np:-.12,R:[.14,-.16,.52],Re:[-.8,.35,0],Rp:[-.3,-.95,0],Rf:.22,L:[.36,-.34,-.14],Le:[.6,-.1,-.7],kk:1.4,lx:.3});
const BACKHOLD=pose({hy:-.32,p:.12,tw:.42,hw:.20,ny:-.80,R:[.08,-.02,.40],Re:[-.8,-.45,.25],Rp:[.25,.35,-.9],Rf:.28,Rs:.4,L:[.38,-.34,.16],Le:[.6,.1,-.6],Lp:[0,-1,0],kk:1.5});
const BACK1=pose({hy:-.10,p:-.06,r:-.08,tw:-.40,hw:-.34,ny:-.90,R:[-.42,.20,.24],Re:[-.5,-.5,.7],Rp:[-.3,0,-1],Rf:.15,L:[.40,-.36,.14],Le:[.5,.1,-.6],Lp:[0,-1,0],kk:1.5,lx:.7});
const BACK2=pose({hy:-.06,p:-.18,r:.04,tw:-1.10,hw:-.60,b:-.10,ny:-1.0,R:[-.32,.28,-.38],Re:[-.7,-.6,.2],Rp:[-.35,.15,-.95],Rf:0,Rs:.6,L:[.40,-.30,.26],Le:[.5,.1,-.7],Lp:[0,-1,0],kk:1.4,lx:.8});
const BACK3=pose({hy:-.10,p:.06,tw:-.50,ny:0,R:[-.56,.24,.06],Re:[-.4,-.7,0],Rp:[0,-.4,.8],Rf:.1,L:[.52,.10,.04],Le:[.4,-.7,-.2],kk:1.6});
const HOLD=pose({hy:-.58,p:.20,tw:.1,R:[-.02,-.16,.52],Re:[-.8,-.1,-.3],Rp:[0,-1,0],Rf:.25,L:[.36,-.20,.20]});
const SHIELD=pose({hy:-.40,p:.30,tw:.35,ny:1.0,R:[-.10,-.14,.58],Re:[-.8,0,-.3],Rp:[0,-1,0],Rf:.3,L:[.44,.02,-.20],Le:[.5,-.3,.6],Lp:[0,-.3,-1],kk:2});
const GRAPPLE=pose({hy:-.44,p:.42,R:[-.10,.0,.52],L:[.10,.06,.50],Re:[-.9,.1,0],Le:[.9,.1,0],Rp:[.6,-.2,.5],Lp:[-.6,-.2,.5],Rf:.4,Lf:.4,kk:1.8});
const TURN1=pose({hy:-.18,p:.05,r:-.38,tw:.55,ny:.6,R:[.06,.44,.36],Re:[-.8,.4,0],Rp:[.6,-.4,.4],L:[.48,.06,-.22],Le:[.5,-.3,-.7],kk:2});
const TURN2=pose({hy:-.24,p:.62,r:.20,tw:-.35,R:[.02,-.10,.60],Re:[-.8,.3,0],L:[.16,.42,.34],Le:[.8,.5,0],Lp:[0,-.6,.8],kk:2});
const BLOCK=pose({hy:-.30,p:.06,r:-.10,np:-.12,R:[-.04,.56,.14],Re:[-.9,0,-.1],Rp:[0,.1,1],Rf:0,L:[.34,-.12,.30],kk:1.6});
const STEAL=pose({hy:-.40,p:.72,r:.18,tw:.42,R:[.04,-.02,.62],Re:[-.8,.3,0],Rp:[.4,-.8,.2],Rf:.35,L:[.30,-.22,-.10],kk:1.8});
const MARK=pose({hy:-.50,p:.24,R:[-.22,-.06,.44],L:[.30,-.16,.36],Rp:[0,-.3,1],Lp:[0,-.6,.8]});
const READY=pose({hy:-.40,p:.30,b:.08,np:-.18,R:[-.46,-.10,.34],L:[.46,-.10,.34],Re:[-.7,.2,-.5],Le:[.7,.2,-.5],Rp:[0,-.55,.85],Lp:[0,-.55,.85],Rf:.05,Lf:.05,kk:1.6});
const SAVE=pose({hy:-.08,p:.10,np:-.05,R:[-.22,.52,.24],L:[.22,.52,.24],Re:[-.9,0,-.2],Le:[.9,0,-.2],Rp:[0,.1,1],Lp:[0,.1,1],Rf:0,Lf:0,kk:2});
const JOY=pose({hy:-.18,p:-.14,np:-.30,R:[-.16,.54,.08],L:[.30,.46,.06],Re:[-.9,0,.1],Le:[.9,0,.1],Rp:[.6,0,.6],Lp:[-.6,0,.6],Rf:1,Lf:1,kk:1.7});
const SAD=pose({hy:-.60,p:.22,np:.42,b:.12,R:[-.30,-.34,.22],L:[.30,-.34,.22]});
const HURT=pose({hy:-.62,p:-.30,r:.2,np:-.45,R:[-.46,.10,.16],L:[.44,.16,.10],Re:[-.5,-.7,0],Le:[.5,-.7,0],Rf:.4,Lf:.4,kk:2});
const EYES=pose({hy:-.22,p:-.02,tw:-.25,R:[-.17,.17,.36],Re:[-.8,-.6,0],Rp:[.25,.3,.9],Rf:.32,L:[.30,-.30,.30]});
// a screw shot is flicked up from under the ball; a volley meets it high
const SCREW1=pose({hy:-.34,p:.16,tw:-.46,hw:-.24,ny:.40,R:[-.20,-.04,.24],Re:[-.6,-.8,-.2],Rp:[.45,.35,.85],Rf:.28,Rs:.4,L:[.34,-.30,.30],Le:[.7,.1,-.5],Lp:[0,-1,0],kk:1.6});
const SCREW2=pose({hy:-.24,p:.32,r:-.06,tw:.46,hw:.28,b:.08,ny:-.36,R:[.04,.08,.55],Re:[-.8,-.4,0],Rp:[-.75,-.45,.5],Rf:.10,L:[.38,-.34,-.04],Le:[.6,0,-.6],Lp:[0,-1,0],kk:1.5,lx:.6});
const REACH=pose({hy:-.10,p:-.06,r:-.08,tw:-.36,hw:-.12,ny:.36,np:-.12,R:[-.20,.46,.10],Re:[-.9,-.2,.1],Rp:[0,.2,1],Rf:.05,Rs:.8,L:[.34,-.34,.24],Le:[.7,.1,-.5],Lp:[0,-1,0],kk:1.6,lx:.6});
// moves as [time, pose] keys; the swimmer passes through each one
const ELBOW=pose({...OVER,hy:-.16,p:-.06,r:-.12,tw:-.26,hw:.06,ny:.2,R:[-.24,.27,.02],Re:[-.8,0,.6],Rp:[0,.7,.7],lx:.8});
const MOVES={throw:[[0,COCK],[.035,ELBOW],[.08,OVER],[.17,THROUGH],[.34,THROUGH],[.64,BASE]],pass:[[0,COCK],[.09,OVER],[.22,pose({...THROUGH,hy:-.40,p:.28,tw:.4,hw:.2,lx:0})],[.46,BASE]],
 lob:[[0,COCK],[.13,LOBUP],[.24,LOBHANG],[.60,LOBHANG],[1.0,BASE]],skip:[[0,SIDE],[.04,pose({...ELBOW,R:[-.28,.17,.02],p:.08})],[.10,pose({...OVER,p:.34,R:[-.18,.28,.42],Rp:[0,-.4,.9]})],[.19,SKIPOUT],[.38,SKIPOUT],[.70,BASE]],
 back:[[0,BACKHOLD],[.09,BACK1],[.20,BACK2],[.38,BACK2],[.58,BACK3],[.88,BASE]],fake:[[0,COCK],[.11,pose({...COCK,hy:-.14,p:.02,tw:-.20,hw:-.05,ny:.2,R:[-.20,.40,.06],lx:.7})],[.24,COCK],[.36,pose({...COCK,hy:-.16,p:0,tw:-.26,hw:-.08,ny:.2,R:[-.20,.39,.04],lx:.6})],[.50,COCK]],
 roll:[[0,SHIELD],[.13,TURN1],[.27,TURN2],[.42,TURN1],[.66,TURN2],[.80,BASE]],screw:[[0,SCREW1],[.05,SCREW1],[.14,SCREW2],[.32,SCREW2],[.55,BASE]],volley:[[0,REACH],[.05,OVER],[.16,THROUGH],[.38,THROUGH],[.66,BASE]],steal:[[0,MARK],[.10,STEAL],[.26,STEAL],[.45,BASE]]};
/* replay only: fuller versions of each shot, timed from the moment the ball is let go (0), so the wind-up comes
   before it and the hand is on the ball the whole way */
const LIFT=pose({hy:-.36,p:.06,tw:-.40,hw:-.24,ny:.40,R:[-.20,.02,.26],Re:[-.8,-.6,-.1],Rp:[.1,.95,.2],Rf:.28,Rs:.5,L:[.30,-.30,.40],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.9,ls:.3});
const COIL=pose({hy:-.16,p:-.24,r:-.02,tw:-.98,hw:-.52,b:-.10,ny:.92,np:.02,R:[-.18,.30,-.29],Re:[-.70,-.50,-.50],Rp:[.1,.40,.92],Rf:.20,Rs:.55,L:[.26,-.34,.38],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.9,lx:.25,ls:.7});
const LEAD=pose({hy:-.05,p:-.10,r:-.14,tw:-.30,hw:.10,b:-.10,ny:.24,R:[-.25,.25,-.06],Re:[-.80,-.05,.60],Rp:[0,.80,.60],Rf:.18,Rs:.5,L:[.36,-.40,.18],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.6,lx:.95,ls:.55});
const LETGO=pose({hy:-.03,p:.12,r:-.22,tw:.26,hw:.30,b:.06,ny:-.18,R:[-.07,.46,.32],Re:[-.9,-.05,.35],Rp:[0,-.10,1],Rf:.10,Rs:.4,L:[.36,-.42,-.02],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.5,lx:1,ls:.35});
const WRIST=pose({hy:-.08,p:.30,r:-.18,tw:.62,hw:.42,b:.16,ny:-.48,R:[.05,.22,.54],Re:[-.85,.25,.1],Rp:[-.35,-.93,.15],Rf:.18,L:[.34,-.38,-.14],Le:[.6,0,-.7],Lp:[0,-1,0],Lf:.05,kk:1.4,lx:.8,ls:.15});
const FINISH=pose({hy:-.22,p:.50,r:-.06,tw:.98,hw:.54,b:.26,ny:-.80,R:[.30,-.26,.38],Re:[-.7,.45,.2],Rp:[-.55,-.80,-.25],Rf:.22,L:[.34,-.30,-.26],Le:[.6,-.1,-.8],Lp:[0,-1,0],Lf:.08,kk:1.4,lx:.25});
const BCOIL=pose({...BACKHOLD,hy:-.18,p:.20,r:-.04,tw:.82,hw:.44,ny:-1.0,R:[.16,.02,.36],Re:[-.6,-.6,.5],Rf:.28,kk:1.8,lx:.2}),BLIFT=pose({...BACK1,hy:-.05,p:0,tw:-.12,hw:-.30,ny:-1.0,R:[-.26,.20,.36],Re:[-.6,-.4,.7],Rp:[.1,.15,-1],Rf:.18,lx:.8}),BGO=pose({...BACK2,hy:-.03,tw:-1.05,hw:-.62,R:[-.35,.30,-.34],lx:1}),BEND=pose({...BACK2,hy:-.10,p:-.24,tw:-1.30,hw:-.78,R:[-.18,.22,-.50],Rp:[-.1,-.55,-.8],Rf:.12,Rs:0,lx:.5});
const SGRIP=pose({...SCREW1,hy:-.32,R:[-.18,-.04,.28],kk:1.8}),SLOAD=pose({...SCREW1,hy:-.24,p:.06,tw:-.78,hw:-.42,ny:.66,R:[-.24,.02,.06],Re:[-.6,-.7,-.5],Rp:[.55,.20,.85],kk:1.9,lx:.2,ls:.5}),SGO=pose({...SCREW2,hy:-.14,p:.24,r:-.10,tw:.28,hw:.26,ny:-.22,R:[-.02,.12,.54],Rp:[.10,0,1],Rs:.3,lx:.9,ls:.3}),STWIST=pose({...SCREW2,hy:-.18,p:.36,tw:.64,hw:.40,ny:-.46,R:[.10,.08,.55],Rp:[-.92,-.35,.20],Rf:.16,lx:.5});
const KCOIL=pose({...COIL,hy:-.20,p:-.16,r:.12,R:[-.26,.16,-.29],Re:[-.65,-.55,-.50],Rp:[.1,.25,1]}),KGO=pose({hy:-.10,p:.36,r:-.02,tw:.34,hw:.34,b:.14,ny:-.24,np:-.08,R:[-.16,.27,.44],Re:[-.95,-.1,.2],Rp:[0,-.50,.87],Rf:.10,Rs:.4,L:[.36,-.40,-.02],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.5,lx:.9,ls:.3}),KEND=pose({...SKIPOUT,hy:-.24,p:.60,tw:1.0,hw:.54,ny:-.80,R:[.28,-.28,.38]});
const LDIP=pose({...COCK,hy:-.24,p:-.16,tw:-.62,hw:-.32,ny:.52,R:[-.22,.24,-.12],Re:[-.80,-.40,.10],Rp:[0,.90,.45],kk:1.8,lx:.4}),LGO=pose({...LOBUP,hy:-.03,R:[-.08,.50,.22],Rp:[0,.45,.90],lx:1}),LFLOP=pose({...LOBHANG,hy:-.08});
const VLOOK=pose({hy:-.26,p:-.04,r:-.04,tw:-.36,hw:-.16,ny:.55,np:-.22,R:[-.26,.36,.20],Re:[-.8,-.5,0],Rp:[.1,.15,1],Rf:.08,Rs:.9,L:[.32,-.32,.34],Le:[.7,.2,-.5],Lp:[0,-1,.1],Lf:.05,kk:1.9,lx:.2,ls:.3}),VCOIL=pose({...COIL,hy:-.09,tw:-.86,R:[-.19,.32,-.24],lx:.5}),VGO=pose({...LETGO,hy:.02,R:[-.09,.50,.26]});
const SETTLE=pose({hy:-.42,p:.26,tw:.30,hw:.16,ny:-.2,R:[-.06,-.28,.40],Re:[-.8,-.1,-.3],kk:1.5});
const HERO={'':[[-.8,HOLD],[-.52,LIFT],[-.24,COIL],[-.15,COIL],[-.055,LEAD],[0,LETGO],[.075,WRIST],[.24,FINISH],[.46,FINISH],[.80,SETTLE],[1.1,BASE]],
 back:[[-.8,BACKHOLD],[-.35,BCOIL],[-.18,BCOIL],[-.07,BLIFT],[0,BGO],[.12,BEND],[.38,BEND],[.75,BACK3],[1.1,BASE]],
 screw:[[-.8,HOLD],[-.45,SGRIP],[-.2,SLOAD],[-.11,SLOAD],[0,SGO],[.08,STWIST],[.38,STWIST],[.75,SETTLE],[1,BASE]],
 skip:[[-.8,HOLD],[-.52,LIFT],[-.24,KCOIL],[-.15,KCOIL],[-.055,pose({...LEAD,R:[-.28,.17,0],r:-.02,p:.06})],[0,KGO],[.075,pose({...WRIST,p:.46,R:[.04,.06,.56]})],[.22,KEND],[.44,KEND],[.80,SETTLE],[1.1,BASE]],
 lob:[[-.8,HOLD],[-.50,LIFT],[-.24,LDIP],[-.16,LDIP],[0,LGO],[.14,LFLOP],[.50,LFLOP],[.85,SETTLE],[1.1,BASE]],
 volley:[[-.8,BASE],[-.42,VLOOK],[-.30,VLOOK],[-.14,VCOIL],[-.055,LEAD],[0,VGO],[.075,WRIST],[.24,FINISH],[.46,FINISH],[.80,SETTLE],[1.1,BASE]]};
// celebrations: each one loops for as long as the team is happy
const ROAR=pose({hy:-.26,p:-.20,b:-.12,np:-.30,R:[-.34,.44,.10],L:[.34,.44,.10],Re:[-.9,-.3,.1],Le:[.9,-.3,.1],Rp:[.6,.1,.7],Lp:[-.6,.1,.7],Rf:1,Lf:1,kk:1.9}),ROAR2=pose({...ROAR,hy:-.36,p:-.04,np:-.12,R:[-.30,.16,.34],L:[.30,.16,.34],Re:[-.7,-.7,0],Le:[.7,-.7,0]});
const PUMP=pose({hy:-.30,p:-.08,tw:-.25,np:-.16,R:[-.16,.52,.10],Re:[-.9,0,.2],Rp:[.3,0,1],Rf:1,L:[.36,-.06,.26],Le:[.7,-.5,0],Lf:1,kk:1.8}),PUMP2=pose({...PUMP,hy:-.44,p:.12,tw:.15,np:.02,R:[-.20,.04,.40],Re:[-.7,-.7,-.2]});
const FLEX=pose({hy:-.28,p:-.06,np:-.06,ny:.5,R:[-.30,.26,.02],L:[.30,.26,.02],Re:[-1,-.25,0],Le:[1,-.25,0],Rp:[1,0,0],Lp:[-1,0,0],Rf:1,Lf:1,kk:1.7}),FLEX2=pose({...FLEX,hy:-.33,ny:-.5,R:[-.24,.24,.06],L:[.24,.24,.06]});
const POINT=pose({hy:-.30,p:-.12,tw:.30,np:-.34,ny:.2,R:[-.10,.50,.34],Re:[-.9,-.2,0],Rp:[0,-.6,.8],Rf:1,Ri:-1,Rt:-.1,L:[.38,.10,-.06],Le:[.7,-.4,-.4],Lf:.2,kk:1.7}),POINT2=pose({...POINT,hy:-.35,tw:.05,ny:-.35,R:[-.36,.42,.22]});
const SLAP=pose({hy:-.26,p:.04,np:-.10,R:[-.34,.46,.16],L:[.34,.46,.16],Re:[-.9,.1,0],Le:[.9,.1,0],Rp:[0,-.9,.4],Lp:[0,-.9,.4],Rf:0,Lf:0,Rs:.9,Ls:.9,kk:1.9}),SLAP2=pose({...SLAP,hy:-.46,p:.36,R:[-.32,-.14,.44],L:[.32,-.14,.44]});
Object.assign(MOVES,{joy0:[[0,ROAR],[.30,ROAR2],[.62,ROAR]],joy1:[[0,PUMP],[.22,PUMP2],[.36,PUMP2],[.66,PUMP]],joy2:[[0,FLEX],[.55,FLEX],[.75,FLEX2],[1.30,FLEX2],[1.5,FLEX]],joy3:[[0,POINT],[.45,POINT2],[.95,POINT]],joy4:[[0,SLAP],[.20,SLAP2],[.32,SLAP2],[.62,SLAP]]});
// the celebrations that can be bought. joyRoot moves the whole body: how high, how far it flips and how far it turns
const TUCK=pose({hy:-.30,p:.35,b:.30,np:.25,R:[.02,-.30,.34],L:[-.02,-.30,.34],Rf:.5,Lf:.5,kk:.6}),CROUCH=pose({...ROAR2,hy:-.44,p:.20,R:[-.30,-.30,-.10],L:[.30,-.30,-.10]});
const WIDE=pose({...ROAR,hy:-.22,p:-.08,R:[-.50,.20,.06],L:[.50,.20,.06],Rp:[0,1,0],Lp:[0,1,0],Rf:.04,Lf:.04,Rs:1.1,Ls:1.1});
const BOT=pose({hy:-.28,p:0,np:0,ny:.6,R:[-.24,.20,.26],L:[.24,-.30,.26],Re:[-1,-.3,0],Le:[1,.3,0],Rp:[1,0,0],Lp:[-1,0,0],Rf:0,Lf:0,Rs:-.8,Ls:-.8,kk:1.2}),BOT2=pose({...BOT,ny:-.6,R:[-.24,-.30,.26],L:[.24,.20,.26],Re:[-1,.3,0],Le:[1,-.3,0]}),BOT3=pose({...BOT,ny:0,tw:.5,R:[-.24,-.04,.40],L:[.24,-.04,.40],Rp:[0,-1,0],Lp:[0,-1,0]}),BOT4=pose({...BOT3,tw:-.5});
const DAB=pose({hy:-.20,p:.12,tw:.25,r:-.14,np:.45,ny:.55,R:[.26,.22,.24],Re:[-.6,.7,.4],Rp:[0,0,-1],Rf:.06,Lf:.02,Rs:-.6,Ls:-.6,L:[.46,.32,.06],Le:[.6,-.4,0],Lp:[0,-1,0],kk:1.7}),DAB2=pose({...DAB,tw:-.25,r:.14,ny:-.55,R:[-.46,.32,.06],Re:[-.6,-.4,0],Rp:[0,-1,0],L:[-.26,.22,.24],Le:[.6,.7,.4],Lp:[0,0,-1]});
const HUSH=pose({hy:-.26,p:.02,np:-.08,R:[.155,.02,.27],Re:[-.7,-.8,0],Rp:[.8,0,-.4],Rf:1,Ri:-1,L:[.12,-.46,.04],Le:[1,0,-.4],Lp:[-1,0,0],Lf:.9,kk:1.4}),HUSH2=pose({...HUSH,ny:.7}),HUSH3=pose({...HUSH,ny:-.7});
const FLY=pose({...PUMP,hy:-.16,p:-.04,R:[-.06,.57,.06],L:[.16,-.46,.02],Le:[.8,-.2,-.4],Lf:1});
const BABY=pose({hy:-.28,p:.10,b:.08,np:.38,ny:.25,r:.20,tw:.18,R:[.10,-.20,.27],L:[-.08,-.14,.30],Re:[-.8,-.5,0],Le:[.8,-.5,0],Rp:[0,1,-.3],Lp:[0,1,-.3],Rf:.14,Lf:.14,Rs:-.6,Ls:-.6,kk:1.3}),BABY2=pose({...BABY,ny:-.25,r:-.20,tw:-.18});
const NAP=pose({hy:-.34,p:.04,r:-.22,np:.18,ny:.15,R:[.33,.06,.13],L:[-.02,.08,.12],Re:[-.5,-.9,.2],Le:[.8,-.6,.1],Rp:[1,.2,0],Lp:[-1,.2,0],Rf:.03,Lf:.03,Rs:-.9,Ls:-.9,kk:.9}),NAP2=pose({...NAP,hy:-.38,np:.24});
const KISS=pose({hy:-.26,p:.05,np:.06,R:[.10,.07,.27],Re:[-.8,-.8,0],Rp:[.3,.1,-1],Rf:.46,Ri:-.02,Rt:.02,Rs:-1.6,L:[.34,-.10,.28],Le:[.7,-.6,0],Lf:.2,kk:1.4}),KISS2=pose({...KISS,hy:-.20,p:-.08,np:-.20,tw:-.25,R:[-.34,.34,.32],Re:[-.8,-.5,0],Rp:[-.2,.8,.5],Rf:.03,Ri:0,Rt:0,Rs:1.1,L:[.46,.10,.18]});
Object.assign(MOVES,{joy5:[[0,CROUCH],[.34,CROUCH],[.50,TUCK],[.92,TUCK],[1.16,WIDE],[1.45,ROAR],[1.75,ROAR2],[2.05,ROAR],[2.4,CROUCH]],joy6:[[0,CROUCH],[.2,WIDE],[1.35,WIDE],[1.6,ROAR],[2.1,ROAR],[2.3,CROUCH]],
 joy7:[[0,BOT],[.32,BOT],[.42,BOT2],[.76,BOT2],[.86,BOT],[1.16,BOT],[1.26,BOT3],[1.58,BOT3],[1.70,BOT4],[2.02,BOT4],[2.14,BOT]],joy8:[[0,DAB],[.75,DAB],[.95,DAB2],[1.70,DAB2],[1.9,DAB]],
 joy9:[[0,HUSH],[.5,HUSH],[.75,HUSH2],[1.25,HUSH2],[1.6,HUSH3],[2.1,HUSH3],[2.4,HUSH]],joy10:[[0,CROUCH],[.52,CROUCH],[.70,FLY],[1.25,FLY],[1.5,ROAR],[2.0,ROAR2],[2.4,CROUCH]],
 joy11:[[0,BABY],[.6,BABY2],[1.2,BABY]],joy12:[[0,NAP],[1.1,NAP2],[2.2,NAP]],joy13:[[0,KISS],[.45,KISS],[.70,KISS2],[1.5,KISS2],[1.9,KISS]]});
export function joyRoot(n,t){const s=(a,b)=>ease((t-a)/(b-a)),arc=(a,b)=>t>a&&t<b?Math.sin((t-a)/(b-a)*Math.PI):0;if(n===5){const u=cl((t-.36)/.80,0,1);return[1.10*arc(.36,1.16)-.12*arc(1.16,1.5),-6.28319*(u*.55+ease(u)*.45),0]}if(n===6)return[.10*arc(.1,1.4),0,12.56637*s(.12,1.38)];if(n===10)return[-.62*s(0,.42)*(1-s(.50,.62))+.80*arc(.50,1.30)-.12*arc(1.3,1.6),0,6.28319*s(.55,1.25)];return[0,0,0]}
export const LEN=Object.fromEntries(Object.entries(MOVES).map(([k,v])=>[k,v[v.length-1][0]]));
const NUM=['hy','p','r','lr','tw','b','np','ny','Rf','Lf','Ri','Li','Rt','Lt','Rs','Ls','k','kk','lx','ls','hw'],VEC=['R','L','Re','Le','Rp','Lp'];
const copy=o=>{const q={};for(const k of NUM)q[k]=o[k]??BASE[k];for(const k of VEC)q[k]=o[k].slice();return q};
// a pose that leaves a control out gets its resting value
function mixTo(a,b,u){for(const k of NUM)a[k]+=((b[k]??BASE[k])-a[k])*u;for(const k of VEC)for(let i=0;i<3;i++)a[k][i]+=(b[k][i]-a[k][i])*u;return a}
const tmp=copy(BASE);
function at(name,t){const m=MOVES[name];let i=0;while(i<m.length-2&&t>m[i+1][0])i++;mixTo(tmp,m[i][1],1);return mixTo(tmp,m[i+1][1],ease((t-m[i][0])/(m[i+1][0]-m[i][0])))}
// a shot flows through its keys on a smooth curve (cubic Hermite) instead of stopping at each one. Where a value turns round
// or rests, its speed there is nought, so nothing swings past the pose it was heading for
const slope=(a,b,c,h,k)=>{const u=(b-a)/h,v=(c-b)/k;return u*v<=0?0:3*(h+k)/((2*k+h)/u+(k+2*h)/v)};
function hero(name,t){const m=HERO[name]||HERO[''],n=m.length;let i=0;while(i<n-2&&t>m[i+1][0])i++;const t1=m[i][0],h=m[i+1][0]-t1,u=cl((t-t1)/h,0,1),u2=u*u,u3=u2*u,P=m[Math.max(0,i-1)],Q=m[Math.min(n-1,i+2)],h0=t1-P[0],h2=Q[0]-m[i+1][0],a=m[i][1],b=m[i+1][1],f=(p,x,y,q)=>{const s0=h0>0?slope(p,x,y,h0,h):0,s1=h2>0?slope(x,y,q,h,h2):0;return x*(2*u3-3*u2+1)+s0*h*(u3-2*u2+u)+y*(3*u2-2*u3)+s1*h*(u3-u2)};
 for(const k of NUM)tmp[k]=f(P[1][k],a[k],b[k],Q[1][k]);for(const k of VEC)for(let j=0;j<3;j++)tmp[k][j]=f(P[1][k][j],a[k][j],b[k][j],Q[1][k][j]);return tmp}
/* ---------- front crawl ----------
   one arm's hand path through a stroke, measured from the shoulder: [when, left, up, forward], for the right arm */
const STROKE=[[0,.03,.03,.56],[.11,.02,-.07,.62],[.24,-.03,-.24,.48],[.36,.05,-.44,.20],[.48,.07,-.47,-.10],[.58,-.05,-.27,-.40],[.65,-.12,-.03,-.50],[.74,-.24,.10,-.30],[.84,-.25,.17,.04],[.93,-.12,.15,.40]];
function hand(u,out){u-=Math.floor(u);const n=STROKE.length;let i=n-1;while(i>0&&STROKE[i][0]>u)i--;const K=k=>STROKE[(k+n)%n],a=K(i)[0],b=i===n-1?1:K(i+1)[0],t=(u-a)/(b-a),t2=t*t,t3=t2*t;for(let k=0;k<3;k++){const p0=K(i-1)[k+1],p1=K(i)[k+1],p2=K(i+1)[k+1],p3=K(i+2)[k+1];out[k]=.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t2+(3*p1-p0-3*p2+p3)*t3)}return u}
// u is the stroke, one whole turn per cycle; ball swims with the head high and the elbows wide around the ball
export function crawl(o,u,ball,hard,bank){const T2=6.28318;Object.assign(o,{hy:ball?-.17:-.135,p:ball?1.20:1.36,b:ball?-.34:-.20,r:0,k:1,kk:.75+.45*hard,np:ball?-.16:.10,ny:0,Rf:.12,Lf:.12});
 const c=Math.cos((u-.13)*T2);o.lr=(ball?.20:.36)*c+bank;o.tw=(ball?.14:.26)*c;o.r=.05*Math.sin(u*T2);o.hy+=.015*Math.cos(u*2*T2);
 for(const[S,e,d]of[['R',1,0],['L',-1,.5]]){const h=o[S],v=hand(u+d,h),up=v>.62&&v<.97?Math.sin((v-.62)/.35*Math.PI):0;
  if(ball){h[2]=h[2]*.72+.02;h[0]=h[0]-.13;h[1]=h[1]*(h[1]>0?1.25:.7)}h[0]*=e;
  // elbow high and wide on the pull and over the top on the way back; the palm pushes water backwards, then hangs loose
  const el=o[S+'e'],pa=o[S+'p'];el[0]=-e*(.85-.45*up);el[1]=.45+.75*up;el[2]=.25*(1-up);const pull=v>.16&&v<.62?Math.sin((v-.16)/.46*Math.PI):0;pa[0]=e*.25*up;pa[1]=-1+.75*pull;pa[2]=-.15-1.1*pull-.5*up;o[S+'f']=.08+.35*up}
 return o}
export const POSES={BASE,COCK,SIDE,BACKHOLD,LOBUP,HOLD,SHIELD,GRAPPLE,BLOCK,STEAL,MARK,READY,SAVE,JOY,SAD,HURT,EYES};

/* ---------- skeleton ---------- */
export class Rig{
 constructor(D){this.D=D;this.n=D.bones.length;this.all=this.n+(D.fine?30:0);this.fine=false;this.I=Object.fromEntries(D.bones.map((b,i)=>[b,i]));this.q=D.bones.map(()=>new Q());this.x=D.bones.map(()=>new V3());this.m=new Float32Array(this.all*16);this.fq=[...Array(15)].map(()=>new Q());this.fx=[...Array(15)].map(()=>new V3());this.cur=copy(BASE);this.palm={R:new V3(),L:new V3()};this.pn={R:new V3(),L:new V3()};this.head=new T.Matrix4();this.use(0)}
 use(v){const d=this.D.v[v];this.h=d.h.map(p=>new V3(...p));this.off=this.h.map((p,i)=>this.D.par[i]<0?p.clone():p.clone().sub(this.h[this.D.par[i]]));this.ax={L:d.ax.L.map(a=>new V3(...a)),R:d.ax.R.map(a=>new V3(...a))};this.tip={L:new V3(...d.tip.L),R:new V3(...d.tip.R)};this.hand=d.hand;
  const l=(a,b)=>this.h[this.I[a]].distanceTo(this.h[this.I[b]]);this.len={au:l('upperarm01.L','lowerarm01.L'),al:l('lowerarm01.L','wrist.L'),lu:l('upperleg01.L','lowerleg01.L'),ll:l('lowerleg01.L','foot.L')}}
 // turn the bone's rest direction, already carried by q, onto dir
 aim(i,q,rest,dir){A.copy(rest).applyQuaternion(q).normalize();q2.setFromUnitVectors(A,dir);this.q[i].copy(q2).multiply(q)}
 // two-bone reach: gives the directions of the upper and lower bone
 reach(v,pole,a,b,o1,o2){let d=v.length();const m=(a+b)*.995;if(d>m){v.multiplyScalar(m/d);d=m}d=Math.max(d,Math.abs(a-b)+.02);const u=B.copy(v).normalize(),c=cl((a*a+d*d-b*b)/(2*a*d),-1,1),s=Math.sqrt(1-c*c);C.copy(pole).addScaledVector(u,-pole.dot(u));if(C.lengthSq()<1e-6)C.set(0,0,-1).addScaledVector(u,u.z);C.normalize();
  o1.copy(u).multiplyScalar(c).addScaledVector(C,s);o2.copy(u).multiplyScalar(d).addScaledVector(o1,-a).normalize()}
 place(i){const p=this.D.par[i];if(p<0)this.x[i].set(0,0,0);else this.x[i].copy(this.off[i]).applyQuaternion(this.q[p]).add(this.x[p])}
 solve(c,ph,reachR,reachL){const I=this.I,q=this.q,set=(n,par,rx,ry,rz)=>{const i=I[n];this.place(i);E.set(rx,ry,rz,'YXZ');q[i].setFromEuler(E);q[i].premultiply(par);return i};
  E.set(c.p,0,-c.r,'YXZ');q[0].setFromEuler(E);q3.setFromAxisAngle(Y,c.lr+c.hw);q[0].multiply(q3);this.x[0].set(0,c.hy,0);const s=[0,.34,.34,.32];let par=q[0];
  ['spine04','spine02','spine01'].forEach((n,k)=>{const i=I[n];this.place(i);q3.setFromAxisAngle(Y,(c.tw-c.hw)*s[k+1]);q2.setFromAxisAngle(X,c.b*s[k+1]);q[i].copy(par).multiply(q3).multiply(q2);par=q[i]});
  // the head keeps looking ahead whatever the trunk does
  const nk=I.neck01,hd=I.head;E.set(c.np,c.ny*.9,0,'YXZ');q3.setFromEuler(E);this.place(nk);q[nk].copy(par).slerp(q3,.45);this.place(hd);q[hd].copy(par).slerp(q3,.93);
  for(const S of['L','R']){const sg=S==='L'?1:-1,k=I['clavicle.'+S],u=I['upperarm01.'+S],l=I['lowerarm01.'+S],l2=I['lowerarm02.'+S],w=I['wrist.'+S];
   this.place(k);const lift=cl(c[S][1]*.9+.05,-.05,.52),fwd=cl(c[S][2]*.45,-.2,.28);E.set(0,-sg*fwd,sg*lift,'YXZ');q[k].setFromEuler(E).premultiply(par);
   this.place(u);const R=S==='R'?reachR:reachL;D1.set(...c[S]);if(R&&R.w>0){D2.copy(R.p).sub(this.x[u]);D1.lerp(D2,R.w)}P1.set(...c[S+'e']).normalize();this.reach(D1,P1,this.len.au,this.len.al,U1,U2);
   this.aim(u,q[k],A1.copy(this.h[l]).sub(this.h[u]),U1);this.place(l);this.aim(l,q[u],A1.copy(this.h[w]).sub(this.h[l]),U2);
   // turn the forearm and wrist so that the palm faces where the pose asks
   const pn=this.ax[S][1];A1.copy(pn).applyQuaternion(q[l]);A1.addScaledVector(U2,-A1.dot(U2)).normalize();P1.set(...c[S+'p']);P1.addScaledVector(U2,-P1.dot(U2));let a=0;if(P1.lengthSq()>1e-4){P1.normalize();a=Math.atan2(C.crossVectors(A1,P1).dot(U2),A1.dot(P1))}
   this.place(l2);q3.setFromAxisAngle(U2,a*.5);q[l2].copy(q3).multiply(q[l]);this.place(w);q3.setFromAxisAngle(U2,a);q[w].copy(q3).multiply(q[l]);
   // bend the wrist a little towards the palm direction asked for
   P1.set(...c[S+'p']).normalize();A1.copy(pn).applyQuaternion(q[w]);q2.setFromUnitVectors(A1,P1);q3.identity().slerp(q2,.5);q[w].premultiply(q3);
   const f=c[S+'f'],bend=(n,par2,a2)=>{const i=I[n+'.'+S];this.place(i);q3.setFromAxisAngle(this.ax[S][0],a2);q[i].copy(q[par2]).multiply(q3);return i};const fa=bend('fingA',w,.12+f*1.25);bend('fingB',fa,.15+f*1.5);bend('thumb',w,.1+f*.7);
   if(this.fine)this.fingers(c,S,w);
   A1.copy(this.tip[S]).sub(this.h[w]).multiplyScalar(.42).applyQuaternion(q[w]);this.pn[S].copy(pn).applyQuaternion(q[w]);this.palm[S].copy(this.x[w]).add(A1);
  // legs. Eggbeater: knees up and wide, and each foot sweeps out, round the front and in, in its own circle, half a
  // turn apart, lifting as it comes back. Flutter kick: long legs beating from the hip, with the knee and foot trailing
   const e=S==='L'?1:-1,t=I['upperleg01.'+S],n=I['lowerleg01.'+S],g=I['foot.'+S],o=e>0?0:Math.PI,th=ph.leg+o,z=c.k,w1=1-z,kk=Math.min(1.5,c.kk),s1=Math.sin(th),c1=Math.cos(th),kf=ph.kick+o,ks=Math.sin(kf),kc=Math.cos(kf);
   // on dry land the feet go where they are told: [side, height, forward, pitch] from the point under the hips
   if(ph.feet){const f=ph.feet[S];this.place(t);D1.set(f[0],f[1],f[2]).sub(this.x[t]);P1.set(e*.12,0,1);this.reach(D1,P1,this.len.lu,this.len.ll,U1,U2);this.aim(t,q[0],A1.copy(this.h[n]).sub(this.h[t]),U1);this.place(n);this.aim(n,q[t],A1.copy(this.h[g]).sub(this.h[n]),U2);this.place(g);E.set(f[3],e*.14,0,'YXZ');q[g].setFromEuler(E);continue}
   D1.set(e*((.31-.16*kk*s1)*w1+.075*z),(-.53-.075*kk*c1)*w1+(-.955+.06*Math.max(0,-kc))*z,(.15+.15*kk*c1)*w1+(-.03+.17*ks*Math.min(1.2,c.kk))*z);if(c.lx||c.ls){const l=c.lx*w1;D1.x+=(e*.13-D1.x)*l;D1.y+=(-.92-D1.y)*l;D1.z+=(-.08-D1.z)*l+e*c.ls*.24*w1}D1.applyQuaternion(q[0]);
   P1.set(e*(.72+.12*s1)*w1*(1-.75*c.lx)+e*.08*z,.22*w1,1).applyQuaternion(q[0]);this.place(t);this.reach(D1,P1,this.len.lu,this.len.ll,U1,U2);this.aim(t,q[0],A1.copy(this.h[n]).sub(this.h[t]),U1);this.place(n);this.aim(n,q[t],A1.copy(this.h[g]).sub(this.h[n]),U2);this.place(g);E.set((.05-.35*c1)*w1+(1.08-.32*kc)*z,e*(.45-.35*s1)*w1-e*.12*z,0,'YXZ');q[g].setFromEuler(E).premultiply(q[n])}
  for(let i=0;i<this.n;i++){M.compose(this.x[i],q[i],ONE);M2.makeTranslation(-this.h[i].x,-this.h[i].y,-this.h[i].z);M.multiply(M2);M.toArray(this.m,i*16);if(i===hd)this.head.copy(M)}}
 // four fingers with three joints each, then the thumb, which swings across the front of a fist
 fingers(c,S,w){const H=this.hand[S],f=c[S+'f'],o=this.n+(S==='L'?0:15),qw=this.q[w],F=this.fq,x=this.fx;
  for(let d=0;d<5;d++){const u=d===4?cl(f+c[S+'t'],0,1):cl(f*(1+.05*(d-1.5))+(d?.02*d:c[S+'i']),0,1);
   for(let j=0;j<3;j++){const k=d*3+j,p=j?F[k-1]:qw,J=H.j[k];x[k].copy(J).sub(j?H.j[k-1]:this.h[w]).applyQuaternion(p).add(j?x[k-1]:this.x[w]);
    if(d===4){A1.copy(H.t0[j]).lerp(H.t1[j],u).normalize();q3.setFromUnitVectors(H.t0[j],A1);F[k].copy(qw).multiply(q3)}
    else{q3.setFromAxisAngle(H.ax[d],[.08+1.42*u,.14+1.62*u,.08+1.02*u][j]);F[k].copy(p);if(!j){q2.setFromAxisAngle(H.up,H.a[d]*(c[S+'s']*(1-u)-u));F[k].multiply(q2)}F[k].multiply(q3)}
    M.compose(x[k],F[k],ONE);M2.makeTranslation(-J.x,-J.y,-J.z);M.multiply(M2).toArray(this.m,(o+k)*16)}}}
}
const A=new V3(),B=new V3(),C=new V3(),D1=new V3(),D2=new V3(),P1=new V3(),U1=new V3(),U2=new V3(),A1=new V3(),q2=new Q(),q3=new Q(),E=new T.Euler(),X=new V3(1,0,0),Y=new V3(0,1,0),ONE=new V3(1,1,1),M=new T.Matrix4(),M2=new T.Matrix4();

/* ---------- hands ----------
   the scanned hands are too rough for close-ups, so each body gets a second version of its skin with the arm cut
   straight across at the wrist and a sculpted hand (hand.js) grown on, its first ring shaped to fit the cut */
function hands(g,V,D){const P=g.attributes,ix=g.index.array,I=n=>D.bones.indexOf(n),v3=a=>new V3(...a),ss=(a,b,v)=>ease((v-a)/(b-a)),out={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[],jaw:[],lid:[],tint:[]},idx=[];
 const get=(a,i)=>Array.from({length:a.itemSize},(_,k)=>a.getComponent(i,k)),push=(o)=>{for(const k in out)out[k].push(...o[k]);return out.tint.length-1};
 const all=[];for(let i=0;i<P.position.count;i++)all.push({position:get(P.position,i),normal:get(P.normal,i),uv:get(P.uv,i),skinIndex:get(P.skinIndex,i),skinWeight:get(P.skinWeight,i),jaw:get(P.jaw,i),lid:get(P.lid,i),tint:[0]});for(const o of all)push(o);
 const raws={p:raw(HAND.p,Uint16Array),n:raw(HAND.nn,Int8Array),t:raw(HAND.t,Int8Array),j:raw(HAND.j,Uint8Array),w:raw(HAND.w,Uint8Array),i:raw(HAND.i,Uint16Array)};V.hand={};
 const sides={};for(const S of['L','R']){const W=v3(V.h[I('wrist.'+S)]),X1=v3(V.tip[S]).sub(W),k=X1.length()/.2298;X1.normalize();const Z=v3(V.ax[S][1]);Z.addScaledVector(X1,-Z.dot(X1)).normalize();const Y1=new V3().crossVectors(Z,X1);if(v3(V.h[I('thumb.'+S)]).sub(W).dot(Y1)>0)Y1.negate();sides[S]={W,X1,Y1,Z,k,cut:[],d:p=>p[0]*(S==='L'?1:-1)<.4?-1:(p[0]-W.x)*X1.x+(p[1]-W.y)*X1.y+(p[2]-W.z)*X1.z}}
 for(let t=0;t<ix.length;t+=3){const tri=[ix[t],ix[t+1],ix[t+2]],S=all[tri[0]].position[0]>0?'L':'R',s=sides[S],d=tri.map(i=>s.d(all[i].position));if(d.every(x=>x<=0)){idx.push(...tri);continue}if(d.every(x=>x>=0))continue;
  const poly=[];for(let a=0;a<3;a++){const b=(a+1)%3;if(d[a]<=0)poly.push(tri[a]);if(d[a]<0!==d[b]<0&&d[a]!==0&&d[b]!==0){const u=d[a]/(d[a]-d[b]),A0=all[tri[a]],B0=all[tri[b]],o={};for(const k in out)o[k]=A0[k].map((v,i)=>v+(B0[k][i]-v)*u);o.skinIndex=[I('lowerarm02.'+S),I('wrist.'+S),0,0];o.skinWeight=[.5,.5,0,0];s.cut.push(o);poly.push(push(o))}}
  for(let a=1;a<poly.length-1;a++)idx.push(poly[0],poly[a],poly[a+1])}
 for(const S of['L','R']){const{W,X1,Y1,Z,k,cut}=sides[S],O=new V3();for(const c of cut)O.add(v3(c.position));O.divideScalar(cut.length);
  // the cut seen end on: radius and normal by angle
  const ring=cut.map(c=>{const p=v3(c.position).sub(O),y=p.dot(Y1),z=p.dot(Z);return{a:Math.atan2(z,y),r:Math.hypot(y,z),n:v3(c.normal)}}).sort((a,b)=>a.a-b.a),n=ring.length,look=a=>{let i=ring.findIndex(q=>q.a>a);if(i<0)i=0;const b=ring[i],c=ring[(i+n-1)%n],g=((b.a-c.a)%6.28319+6.28319)%6.28319||1e-6,e=((a-c.a)%6.28319+6.28319)%6.28319,B1=[b.r*Math.cos(g),b.r*Math.sin(g)],den=(B1[0]-c.r)*Math.sin(e)-B1[1]*Math.cos(e),r=Math.abs(den)>1e-7?Math.abs(c.r*B1[1]/den):b.r;return{r:cl(r,Math.min(b.r,c.r)*.6,Math.max(b.r,c.r)),n:c.n.clone().lerp(b.n,e/g).normalize()}};
  const to=(p,q=new V3())=>q.copy(O).addScaledVector(X1,p[0]*k).addScaledVector(Y1,p[1]*k).addScaledVector(Z,p[2]*k),dir=p=>new V3().addScaledVector(X1,p[0]).addScaledVector(Y1,p[1]).addScaledVector(Z,p[2]).normalize();
  // plain skin from the back of the forearm, folded back and forth so that it never runs off the patch
  let at=[0,0],Ju=[0,0],Jv=[0,0],best=9;const aim=O.clone().addScaledVector(X1,-.05).addScaledVector(Z,-.03);for(let t=0;t<ix.length;t+=3){const q=[0,1,2].map(a=>all[ix[t+a]]),c=v3(q[0].position).add(v3(q[1].position)).add(v3(q[2].position)).divideScalar(3),dd=c.distanceTo(aim);if(dd<best){const e=[1,2].map(a=>{const p=v3(q[a].position).sub(v3(q[0].position));return[p.dot(X1),p.dot(Y1),q[a].uv[0]-q[0].uv[0],q[a].uv[1]-q[0].uv[1]]}),de=e[0][0]*e[1][1]-e[0][1]*e[1][0];if(Math.abs(de)<1e-5)continue;best=dd;at=[0,1].map(m=>(q[0].uv[m]+q[1].uv[m]+q[2].uv[m])/3);Ju=[0,1].map(m=>(e[0][2+m]*e[1][1]-e[1][2+m]*e[0][1])/de);Jv=[0,1].map(m=>(e[1][2+m]*e[0][0]-e[0][2+m]*e[1][0])/de)}}
  const fold=v=>Math.abs(((v/.03)%2+2)%2-1)*.03-.015,base=out.tint.length,bn=D.bones.length+(S==='L'?0:15),tmpv=new V3(),yz=new V3();
  for(let i=0;i<HAND.n;i++){const p=[0,1,2].map(a=>HAND.lo[a]+(HAND.hi[a]-HAND.lo[a])*raws.p[i*3+a]/65535);to(p,tmpv);const nn=dir([0,1,2].map(a=>raws.n[i*3+a])),x=p[0]*k;let a0=0;
   if(p[0]<.045){const m=ss(0,.045,p[0]),y=p[1]*k,z=p[2]*k,L=look(Math.atan2(z,y)),r0=Math.hypot(y,z),r1=L.r*(p[0]<-.004?.95:1),r=r1+(r0-r1)*m;tmpv.copy(O).addScaledVector(X1,x).addScaledVector(Y1,y/r0*r).addScaledVector(Z,z/r0*r);nn.lerp(L.n,1-m).normalize();a0=.5*(1-ss(0,.035,p[0]))}
   const J=[0,1,2,3].map(a=>raws.j[i*4+a]),w=[0,1,2,3].map(a=>raws.w[i*4+a]/255),fu=fold(x),fv=fold(p[1]*k+(p[2]*k)*.7);
   push({position:tmpv.toArray(),normal:nn.toArray(),uv:[at[0]+Ju[0]*fu+Jv[0]*fv,at[1]+Ju[1]*fu+Jv[1]*fv],skinIndex:a0?[I('wrist.'+S),I('lowerarm02.'+S),0,0]:J.map((b,a)=>a?bn+b-1:b?bn+b-1:I('wrist.'+S)),skinWeight:a0?[1-a0,a0,0,0]:w,jaw:[0,0],lid:[0,0,0],tint:[raws.t[i]/79]})}
  const turn=yz.crossVectors(X1,Y1).dot(Z)<0;for(let i=0;i<raws.i.length;i+=3)idx.push(base+raws.i[i],base+raws.i[i+(turn?2:1)],base+raws.i[i+(turn?1:2)]);
  const f=HAND.joints.slice(0,4).map(q=>dir([0,1,2].map(a=>q[1][a]-q[0][a])));V.hand[S]={j:HAND.joints.flat().map(p=>to(p)),ax:f.map(d=>new V3().crossVectors(d,Z).normalize()),up:new V3().crossVectors(X1,Y1).normalize(),a:HAND.joints.slice(0,4).map(q=>Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0])),t0:HAND.thumb[0].map(dir),t1:HAND.thumb[1].map(dir)}}
 const G2=new T.BufferGeometry(),n=out.tint.length;for(const[k,c,sz]of[['position',Float32Array,3],['normal',Float32Array,3],['uv',Float32Array,2],['skinIndex',Uint8Array,4],['skinWeight',Float32Array,4],['jaw',Float32Array,2],['lid',Float32Array,3],['tint',Float32Array,1]])G2.setAttribute(k,new T.BufferAttribute(new c(out[k]),sz));G2.setIndex(new T.BufferAttribute(new Uint16Array(idx),1));G2.boundingSphere=g.boundingSphere;return G2}
/* ---------- faces ----------
   which parts of a face move: the jaw, found as everything nearer to the chin than to the nose when you walk over
   the skin (so the two lips part cleanly), and the upper eyelids, as the way each point moves to close the eye */
function face(g,eyes){const p=g.attributes.position,no=g.attributes.normal,n=p.count,ix=g.index.array,eb=eyes.attributes.position,lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<eb.count;i++)if(eb.getX(i)>0)for(const[k,v]of[eb.getX(i),eb.getY(i),eb.getZ(i)].entries()){lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v)}
 const ex=(lo[0]+hi[0])/2,ey=(lo[1]+hi[1])/2,er=(hi[1]-lo[1])/2+.0006,ez=hi[2]-er,at=(i)=>[p.getX(i),p.getY(i),p.getZ(i)],near=[],id=new Map(),of=new Int32Array(n).fill(-1);
 for(let i=0;i<n;i++){const a=at(i);if(a[1]<ey-.17||a[2]<.07)continue;const k=a.map(v=>Math.round(v*2e4)).join();if(!id.has(k)){id.set(k,near.length);near.push({p:a,e:new Set(),d:[9,9]})}of[i]=id.get(k)}
 for(let t=0;t<ix.length;t+=3)for(const[a,b]of[[0,1],[1,2],[2,0]]){const u=of[ix[t+a]],v=of[ix[t+b]];if(u>=0&&v>=0&&u!==v){near[u].e.add(v);near[v].e.add(u)}}
 const seed=(dy,k)=>{let b=0,m=9;near.forEach((q,i)=>{const d=Math.hypot(q.p[0],q.p[1]-ey-dy,(q.p[2]-ez-.04)*.35);if(d<m){m=d;b=i}});near[b].d[k]=0;const L=[b];while(L.length){const i=L.shift(),q=near[i];for(const j of q.e){const w=near[j],d=q.d[k]+Math.hypot(q.p[0]-w.p[0],q.p[1]-w.p[1],q.p[2]-w.p[2]);if(d<w.d[k]-1e-6){w.d[k]=d;L.push(j)}}}};
 seed(-.045,0);seed(-.108,1);const ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)},jaw=new Float32Array(n*2),lid=new Float32Array(n*3);
 for(let i=0;i<n;i++){const[x,y,z]=at(i),q=of[i]>=0&&near[of[i]];if(q&&q.d[0]<9){const back=z-ez;jaw[i*2]=ss(-.004,.012,q.d[0]-q.d[1])*ss(-.075,-.02,back)*ss(ey-.150,ey-.115,y+Math.max(0,back)*.5);if(Math.abs(x)<.034&&y<ey-.05&&y>ey-.088&&no.getZ(i)<.1&&back<.034&&back>-.09)jaw[i*2+1]=.6;if(Math.abs(x)<.036&&(back<-.004&&y<ey-.03&&y>ey-.094||back<.020&&Math.abs(x)<.018&&y<ey-.052&&y>ey-.085))jaw[i*2+1]=1}
  const dx=Math.abs(x)-ex,dy=y-ey,dz=z-ez,rr=Math.hypot(dx,dy,dz),el=Math.atan2(dy,dz);if(dz>.003&&Math.abs(dx)<.021&&rr<.030&&rr>er*.93&&el>.06){const w=1-ss(.50,1.15,el),e2=el+(-.42-el)*w,s=Math.max(Math.hypot(dy,dz),w>.02?Math.sqrt(Math.max(0,(er+.0016)**2-dx*dx)):0);lid[i*3+1]=Math.sin(e2)*s-dy;lid[i*3+2]=Math.cos(e2)*s-dz}}
 g.setAttribute('jaw',new T.BufferAttribute(jaw,2));g.setAttribute('lid',new T.BufferAttribute(lid,3));g.piv=[ey-.040,ez-.075];g.eye=[ey,ez]}
/* ---------- face shapes ----------
   every head starts from one of five and is then reshaped where it stands: fa is length below the eyes, width, jaw width and fullness of
   the cheeks, fb is chin, nose, brow and beard, each about -1 to 1 (beard 0 to 1). fo is the height and depth of the eyes. The eyes, brows
   and cap go through the same change, so they always fit */
const SHAPE=`uniform vec4 fa,fb;uniform vec2 fo;uniform float smile;
float bell(float x,float w){x/=w;return exp(-x*x);}
vec3 shape(vec3 p){float d=fo.x-p.y,z=p.z-fo.y;if(d>.20)return p;float top=1.-smoothstep(.115,.185,d),fr=smoothstep(-.125,-.045,z),ax=abs(p.x),low=smoothstep(.0,.105,d);vec3 o=p;
 o.x*=1.+top*(.065*fa.y+fr*(.140*fa.z*smoothstep(.035,.090,d)+.125*fa.w*bell(d-.062,.034)));
 o.y-=.0210*fa.x*low*top*fr;
 o.z+=top*fr*(.0080*fa.w*bell(d-.060,.028)*bell(ax-.042,.022)+.0130*fb.x*bell(d-.112,.022)*bell(p.x,.028)+.0110*fb.y*bell(d-.040,.017)*bell(p.x,.011)*smoothstep(-.005,.012,z)+.0060*fb.z*bell(d+.020,.013)*bell(ax-.026,.026)*smoothstep(-.03,.0,z));
 if(smile>.0&&fr>.0){float m=smile*smoothstep(-.01,.015,z),c=bell(d-.067,.015)*bell(ax-.027,.013);o.y+=m*(.0075*c-.0012*bell(d-.069,.010)*bell(ax,.012)+.0022*bell(d-.045,.016)*bell(ax-.036,.016));o.x+=sign(p.x)*m*.0030*c;o.y+=m*bell(d+.012,.012)*(.0058*(1.-smoothstep(.008,.036,ax))-.0022*smoothstep(.034,.060,ax));}
 return o;}
vec3 shapeN(vec3 p,vec3 n){if(fo.x-p.y>.20)return n;vec3 a=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,a);vec3 c=shape(p);return normalize(cross(shape(p+a*.002)-c,shape(p+b*.002)-c));}
`;
const reshape=(s,u)=>{s.uniforms.fa=u.fa;s.uniforms.fb=u.fb;s.uniforms.fo=u.fo;s.uniforms.smile=u.smile;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+SHAPE).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=shapeN(position,objectNormal);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=shape(transformed);')};
/* ---------- looks ---------- */
export async function loadKit(D,waves,sun){
 const[mw,md,fw,fd,eye,eye2,b1,b2,b3,b5,km,kf]=await Promise.all([image(D.skin_mw,'jpeg'),image(D.skin_md,'jpeg'),image(D.skin_fw,'jpeg'),image(D.skin_fd,'jpeg'),image(D.eye,'webp'),image(D.eye2,'webp'),image(D.brow1,'webp'),image(D.brow2,'webp'),image(D.brow3,'webp'),image(D.brow5,'webp'),image(D.mask_male,'png',false),image(D.mask_female,'png',false)]);
 const tex={male:[mw,md,mean(mw),mean(md),km],female:[fw,fd,mean(fw),mean(fd),kf]},brows=[b2,b5,b2,b1,b3];
 const G=D.v.map(v=>({sex:v.sex,body:geo(v.body),eyes:geo(v.eyes),brow:geo(v.brow),cap:geo(v.cap)}));
 for(const g of G)face(g.body,g.eyes);
 D.fine=true;G.forEach((g,i)=>{g.fine=hands(g.body,D.v[i],D)});
 // the crowd's hair is the cap without its ear guards and strings
 for(const g of G){const c=g.hair=g.cap.clone(),u=c.attributes.uv,i=c.index.array;c.setIndex([...Array(i.length/3).keys()].filter(t=>u.getY(i[t*3])>.075).flatMap(t=>[i[t*3],i[t*3+1],i[t*3+2]]))}
 // special kits: one repeating picture each, drawn once and shared by the trunks and shirts of everyone who wears it
 const noKit=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);noKit.needsUpdate=true;const kitTex={};const kitPic=k=>{if(!kitTex[k.id]){const c=document.createElement('canvas');c.width=1024;c.height=512;k.draw(c.getContext('2d'),1024,512);const t=kitTex[k.id]=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}return kitTex[k.id]};
 const skinMat=()=>{const u={tL:{value:mw},tD:{value:md},mL:{value:new T.Color()},mD:{value:new T.Color()},tone:{value:new T.Color()},deep:{value:0},mask:{value:km},suit:{value:new T.Color()},trim:{value:new T.Color()},wav:{value:waves},sunV:{value:new V3()},civ:{value:0},arm:{value:0},legs:{value:new T.Color()},mov:{value:new T.Vector4()},fa:{value:new T.Vector4()},fb:{value:new T.Vector4()},fo:{value:new T.Vector2()},buzz:{value:0},smile:{value:0},kitT:{value:noKit},kitK:{value:0},hair:{value:new T.Color('#1c110b')}};
  const m=new T.MeshStandardMaterial({color:'#fff',roughness:.4,map:mw,envMapIntensity:1});m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);reshape(s,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;varying float vIn;attribute float tint;varying float vTint;attribute vec2 jaw;attribute vec3 lid;uniform vec4 mov;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vIn=jaw.y;vTint=tint;transformed+=lid*mov.y;transformed.z-=.016*mov.x*4.2*step(.9,jaw.y);{float a=mov.x*jaw.x,c=cos(a),s=sin(a);vec2 q=transformed.yz-mov.zw;transformed.yz=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+mov.zw;}');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRest;varying float vIn,vTint;uniform sampler2D tL,tD,mask,wav;uniform vec3 mL,mD,tone,suit,trim,sunV,legs;uniform float deep,civ,arm;uniform vec4 fb;uniform vec2 fo;uniform vec3 hair;uniform float buzz,kitK;uniform sampler2D kitT;vec3 kitAt(vec3 a){return mix(a,texture2D(kitT,vec2(vRest.x*1.45+.5,vRest.y*2.9+.3)).rgb,kitK);}float suitK,wetK,bmp;`)
   .replace('#include <map_fragment>',`if(arm>.5&&vRest.x>-.215)discard;vec3 kL=texture2D(tL,vMapUv).rgb/mL,kD=texture2D(tD,vMapUv).rgb/mD;vec3 sk=tone*clamp(mix(kL,kD,deep),0.,2.2);
 bmp=dot(mix(kL,kD,deep),vec3(.333));sk*=mix(1.,.10,smoothstep(.1,.5,vIn));float mk=texture2D(mask,vMapUv).r;suitK=smoothstep(.45,.55,mk);float hem=smoothstep(.12,.2,mk)*(1.-suitK);wetK=texture2D(wav,vMapUv*9.).z+.6*texture2D(wav,vMapUv*31.).z;
 if(civ>.5){float sh=step(vRest.y,.585+.08*smoothstep(.05,.11,abs(vRest.x)))*step(.02,vRest.y)*step(abs(vRest.x),.37),lg=step(vRest.y,.02)*step(-.95,vRest.y)*step(abs(vRest.x),.36);suitK=max(sh,lg);sk=mix(sk,mix(kitAt(suit),legs,lg),suitK);}
 else{sk*=mix(vec3(1.),vec3(1.04,.80,.76),clamp(-vTint,0.,1.)*(.62-.3*deep));sk=mix(sk,sk*vec3(1.08,.96,.95)+.045,smoothstep(.55,.95,vTint));sk=mix(sk,vec3(.80,.74,.68)*(.65+.35*(1.-deep)),.65*smoothstep(1.25,1.55,vTint));vec3 cs=mix(kitAt(suit),trim,(1.-kitK)*smoothstep(.012,.008,abs(abs(vRest.x)-.155))*step(vRest.y,.12));sk=mix(sk,cs,suitK);}
 // stubble or beard: along the jaw, over the chin and the top lip, thinning towards the cheeks and the neck
 if(buzz>.01){float h=vRest.y-fo.x,z=vRest.z-fo.y,ln=mix(-.060,mix(.060,.084,step(.95,buzz)),smoothstep(-.120,-.035,z)),k=smoothstep(ln-.007,ln+.010,h)*(1.-smoothstep(.074,.078,abs(vRest.x))*(1.-smoothstep(.0,.03,h))),nz=fract(sin(dot(floor(vRest.xz*900.+vRest.y*400.),vec2(12.9898,78.233)))*43758.5453);sk=mix(sk,hair*(.70+.40*nz)+sk*.03,k*buzz*(.80+.20*nz));}
 if(fb.w>.01){float d=fo.x-vRest.y,ax=abs(vRest.x),z=vRest.z-fo.y,jl=smoothstep(.0,.020,d-mix(.088,.044,smoothstep(.030,.072,ax)))*(1.-smoothstep(.125,.150,d))*smoothstep(-.105,-.070,z),e=length(vec2(ax/.036,(d-.077)/.0255)),mu=smoothstep(.70,.92,e)*(1.-smoothstep(1.0,1.45,e))*smoothstep(-.055,-.02,z);
  float k=max(jl*smoothstep(.70,.92,e),mu*.9)*(1.-smoothstep(.1,.5,vIn)),nz=0.;vec2 q=vec2(vRest.x+vRest.z*.7,vRest.y*.55+vRest.z*.2)*1500.;for(int i=0;i<2;i++){vec2 c=floor(q);nz+=.5*fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);q=q*.53+7.7;}nz=mix(nz,.5,smoothstep(.5,1.6,length(fwidth(q))));
  float b=fb.w;sk=mix(sk,mix(sk*vec3(.50,.49,.52),hair*1.25+sk*.06,smoothstep(.35,.8,b)),k*min(.93,b*1.25+.10)*clamp(.35+nz*1.2,0.,1.));}
 diffuseColor.rgb=sk;`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=civ>.5?.85:mix(clamp(.36+wetK*.17,.16,.58),.30,suitK);roughnessFactor=mix(mix(roughnessFactor,1.,vIn),.22,smoothstep(.55,.95,vTint));`)
   .replace('#include <normal_fragment_maps>',`{vec4 w1=texture2D(wav,vMapUv*42.),w2=texture2D(wav,vMapUv*13.);vec2 g=(w1.xy*.035+w2.xy*.03)*(1.-civ);
  // fine relief drawn from the skin picture, and beads of water that show up close
  if(civ<.5){vec3 dpx=dFdx(vViewPosition),dpy=dFdy(vViewPosition);float px=length(dpx)+length(dpy),k=1.-smoothstep(.003,.012,px);if(k>.01){vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float det=dot(dpx,r1);vec3 gr=sign(det)*(dFdx(bmp)*r1+dFdy(bmp)*r2);normal=normalize(abs(det)*normal-gr*(.0016*k*(1.-suitK)));
   vec2 q=vMapUv*vec2(150.),c=floor(q);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);vec2 o=fract(q)-.5-(vec2(fract(h*17.),fract(h*31.))-.5)*.5;float rd=.10+.17*fract(h*57.),l=length(o)/rd;if(h>.80&&l<1.&&suitK<.5){vec2 e=o/rd*l;normal=normalize(normal+(e.x*normalize(dpx)+e.y*normalize(dpy))*-.42*k);roughnessFactor=mix(roughnessFactor,.12,k);}}}
  }`)
   .replace('#include <emissivemap_fragment>',`{float nl=dot(normal,sunV);float band=smoothstep(-.45,.05,nl)*(1.-smoothstep(.05,.55,nl));totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.55,.13,.06)*band*.75+vec3(.085,.035,.018))*(1.-suitK)*(1.-civ);}`)};return m};
 function capTex(n,col,ink,kit){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),y=v=>(1-(.08+.92*(1-v)))*512;g.fillStyle=col;g.fillRect(0,0,1024,512);if(kit){g.save();g.beginPath();g.rect(0,0,1024,476);g.clip();kit.draw(g,1024,476);g.restore()}{const q=g.createLinearGradient(0,0,0,470);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(0,0,0,.20)');g.fillStyle=q;g.fillRect(0,0,1024,476)}g.globalAlpha=.9;g.fillStyle=ink;g.fillRect(0,424,1024,14);g.globalAlpha=1;
  g.fillStyle='rgba(0,0,0,.10)';for(const u of[.13,.37,.63,.87])g.fillRect(u*1024-2,0,4,470);g.fillStyle=ink;g.fillRect(0,476,512,36);g.fillStyle=col;g.fillRect(512,476,512,36);
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';for(const[u,v,h]of[[.27,.47,.38],[.73,.47,.38],[.5,.5,.19]]){g.font=`800 ${h*512}px Rubik,Arial Black,Arial,sans-serif`;if(kit){g.lineJoin='round';g.lineWidth=h*62;g.strokeStyle=new T.Color(ink).getHSL({}).l>.4?'#241a20':'#ffe9a8';g.strokeText(n,u*1024,y(v)+h*20)}g.fillText(n,u*1024,y(v)+h*20)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const matte=o=>new T.MeshStandardMaterial(o);
 class Swimmer{
  constructor(){const g=this.g=new T.Group();g.scale.setScalar(SC);this.rig=new Rig(D);this.v=-1;const bones=Array.from({length:this.rig.all},()=>new T.Bone());this.sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));const rig=this.rig;this.sk.update=function(){this.boneMatrices.set(rig.m);if(this.boneTexture)this.boneTexture.needsUpdate=true};
   const b=this.body=new T.SkinnedMesh(G[0].body,skinMat());b.bindMode='detached';b.bind(this.sk,new T.Matrix4());b.boundingSphere=new T.Sphere(new V3(),1.7);
   this.headG=new T.Group();this.headG.matrixAutoUpdate=false;this.eyes=new T.Mesh(G[0].eyes,matte({map:eye,alphaTest:.5,roughness:.08,emissive:'#ffffff',emissiveMap:eye,emissiveIntensity:.30}));this.brow=new T.Mesh(G[0].brow,matte({map:b2,color:'#1c110b',alphaTest:.35,side:T.DoubleSide,roughness:.8}));this.capU={value:new T.Vector4()};this.cap=new T.Mesh(G[0].cap,matte({roughness:.27,side:T.DoubleSide}));const fu=b.material.userData.u;this.eyes.material.onBeforeCompile=s=>reshape(s,fu);this.brow.material.onBeforeCompile=s=>{reshape(s,fu);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=diffuse;')};this.cap.material.onBeforeCompile=s=>{reshape(s,fu);s.uniforms.mov=this.capU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 mov;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=mov.x*smoothstep(.055,.085,mov.z+.04-position.y)*smoothstep(-.075,-.02,position.z-mov.w-.075),c=cos(a),s=sin(a);vec2 q=transformed.yz-mov.zw;transformed.yz=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+mov.zw;}')};
   for(const m of[b,this.cap])m.castShadow=m.receiveShadow=true;this.eyes.receiveShadow=true;this.headG.add(this.eyes,this.brow,this.cap);g.add(b,this.headG);this.t=0;this.move='';this.yaw=0;this.leg=Math.random()*6;this.kick=0}
  dress({v,tone,deep,col,ink,num,blue,civ,legs,face,hair,kit}){if(v!==this.v){this.v=v;this.rig.use(v);const q=G[v];this.body.geometry=this.rig.fine?q.fine:q.body;this.eyes.geometry=q.eyes;this.brow.geometry=q.brow;this.cap.geometry=q.cap;this.brow.material.map=brows[v]}
   const u=this.body.material.userData.u,t=tex[G[v].sex];u.tL.value=t[0];u.tD.value=t[1];u.mL.value.copy(t[2]);u.mD.value.copy(t[3]);u.mask.value=t[4];u.tone.value.set(tone).multiplyScalar(.56+.34*deep);u.deep.value=deep;u.suit.value.set(col);u.trim.value.set(ink);u.civ.value=civ?1:0;u.kitK.value=kit?1:0;u.kitT.value=kit?kitPic(kit):noKit;{const f=face||[0,0,0,0,0,0,0,0];u.fa.value.fromArray(f);u.fb.value.fromArray(f,4);u.fo.value.fromArray(G[v].body.eye);u.hair.value.set(hair||'#1c110b');this.brow.material.color.set(hair||'#1c110b')}if(legs)u.legs.value.set(legs);this.eyes.material.map=this.eyes.material.emissiveMap=blue?eye2:eye;
   this.cap.geometry=civ?G[v].hair:G[v].cap;this.cap.material.map?.dispose();if(civ){this.cap.material.map=null;this.cap.material.color.set(ink);this.cap.material.roughness=.95}else this.cap.material.map=capTex(num,col,ink,kit);this.cap.material.needsUpdate=true;this.eyes.material.needsUpdate=true}
  // hair instead of a cap: w is [shape, picture] or null, b how dark the scalp is under it
  wig(w,b,lift=.006){this.body.material.userData.u.buzz.value=b;if(!this.hairM){const fu=this.body.material.userData.u,m=matte({alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide,roughness:.66});this.hairM=new T.Mesh(G[0].cap,m);this.hairM.castShadow=this.hairM.receiveShadow=true;this.headG.add(this.hairM);m.onBeforeCompile=s=>{reshape(s,fu);s.uniforms.hair=fu.hair;s.uniforms.avg=m.userData.avg;s.uniforms.lift=m.userData.lift;
    // the hair is drawn in layers, each a little further out: ly is 0 at the roots and 1 at the tips. Locks of different length stand out from each other
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ly;uniform float lift;varying float vLy;varying vec3 vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLy=ly;vH=position;{float k=.62+.38*sin(position.x*95.+sin(position.y*60.)*1.7)*sin(position.z*80.+position.y*40.);transformed+=normalize(objectNormal)*ly*lift*k;transformed.y-=ly*ly*lift*.35;}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 hair;uniform float avg;varying float vLy;varying vec3 vH;
`).replace('#include <map_fragment>',`#include <map_fragment>
float hH;{float l=diffuseColor.r/avg,st=diffuseColor.g,lk=diffuseColor.b;hH=.45*st+.55*lk;
 // higher layers keep only the strands and locks that lie on top
 if(vLy>.01&&hH<.10+.80*vLy||diffuseColor.a<.36+.42*(1.-st))discard;
 diffuseColor.rgb=(hair*(.62+.62*l)+vec3(.0062,.0040,.0028))*(.40+1.15*max(vLy,hH*.55))*(.66+.68*st);}`).replace('#include <normal_fragment_maps>',`{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec2 dh=vec2(dFdx(hH),dFdy(hH))*.0016;dh=clamp(dh,-.6*abs(dt)/max(length(r1),1e-9),.6*abs(dt)/max(length(r1),1e-9));normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}`)};m.userData.avg={value:.1};m.userData.lift={value:.006}}
   this.hairM.visible=!!w;if(w){this.hairM.material.userData.lift.value=lift;this.hairM.geometry=w[0];this.hairM.material.map=w[1];if(!w[1].userData.avg){const c=document.createElement('canvas');c.width=c.height=48;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(w[1].image,0,0,48,48);const d=q.getImageData(0,0,48,48).data;let s=0,n=1e-4;for(let i=0;i<d.length;i+=4)if(d[i+3]>90){s+=d[i]/255;n++}w[1].userData.avg=Math.max(.004,s/n)}this.hairM.material.userData.avg.value=w[1].userData.avg;this.hairM.material.needsUpdate=true}}
  // the sculpted hands are only worth drawing close up
  close(on){on=!!on;if(on!==this.rig.fine){this.rig.fine=on;this.body.geometry=on?G[this.v].fine:G[this.v].body}}
  start(m){this.move=m;this.t=0}
  // blend towards a target pose, solve the skeleton and hand the matrices to the meshes
  apply(target,rate,dt,rr,rl){mixTo(this.rig.cur,target,1-Math.exp(-rate*dt));this.rig.solve(this.rig.cur,this,rr,rl);this.headG.matrix.copy(this.rig.head);this.headG.matrixWorldNeedsUpdate=true}
  // blink now and then; o opens the mouth (0 to 1)
  mood(dt,o,sq=0){this.bl=(this.bl??Math.random()*4)-dt;if(this.bl<-.16)this.bl=1.6+Math.random()*4;const b=this.bl<0?Math.sin(-this.bl/.16*Math.PI):0,m=this.body.material.userData.u.mov.value,k=1-Math.exp(-12*dt);this.jw=(this.jw||0)+(o-(this.jw||0))*k;this.sq=(this.sq||0)+(sq-(this.sq||0))*k;const pv=G[this.v].body.piv;m.set(this.jw*.20,Math.max(b,this.sq),pv[0],pv[1]);this.brow.position.y=.0022*this.jw-.0030*this.sq;this.capU.value.copy(m)}
  sun(v){this.body.material.userData.u.sunV.value.copy(v)}
 }
 return{Swimmer,at,hero,joyRoot,crawl,LEN,POSES,pose,copy,mixTo,ease,cl}}
