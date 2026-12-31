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
   Rt/Lt for the thumb and Rs/Ls how far the fingers spread, k leg style: 0 eggbeater, 1 flutter kick */
const BASE={hy:-.55,p:.16,r:0,lr:0,tw:0,b:.05,np:-.05,ny:0,R:[-.27,-.26,.33],L:[.27,-.26,.33],Re:[-.8,-.3,-.4],Le:[.8,-.3,-.4],Rp:[0,-1,.2],Lp:[0,-1,.2],Rf:.15,Lf:.15,Ri:0,Li:0,Rt:0,Lt:0,Rs:0,Ls:0,k:0,kk:1};
const pose=o=>({...BASE,...o});
const COCK=pose({hy:-.26,p:-.10,r:-.12,tw:-.62,b:-.05,ny:.55,R:[-.24,.30,-.20],Re:[-.9,-.25,-.35],Rp:[.1,.35,.9],Rf:.2,L:[.22,-.02,.50],Le:[.6,-.6,0],kk:1.5});
const OVER=pose({hy:-.16,p:.10,tw:.12,ny:0,R:[-.06,.50,.28],Re:[-.8,.1,-.2],Rp:[0,.1,1],Rf:.1,L:[.34,-.10,.22],Le:[.7,-.5,-.3],kk:1.6});
const THROUGH=pose({hy:-.24,p:.42,r:-.10,tw:.70,b:.18,ny:-.45,R:[.16,-.12,.52],Re:[-.8,.3,-.1],Rp:[.1,-.9,-.1],Rf:.25,L:[.32,-.22,-.12],Le:[.6,-.2,-.6]});
const LOBUP=pose({hy:-.12,p:-.18,r:-.08,tw:.05,b:-.12,np:-.35,R:[-.05,.56,.16],Re:[-.9,.0,.2],Rp:[0,.45,.9],Rf:.1,L:[.42,-.02,.26],Le:[.6,-.6,-.2],kk:1.7});
const LOBHANG=pose({...LOBUP,hy:-.16,p:-.12,np:-.42,R:[-.02,.55,.22],Rp:[0,-.85,.5],Rf:.35});
const SIDE=pose({hy:-.34,p:.08,r:.42,tw:-.75,ny:.6,R:[-.52,.02,-.16],Re:[-.5,-.2,-.9],Rp:[.2,0,1],Rf:.2,L:[.34,.14,.36],Le:[.7,-.4,0],kk:1.4});
const SKIPOUT=pose({hy:-.30,p:.52,r:.50,tw:.55,b:.14,ny:-.4,R:[.02,-.10,.60],Re:[-.8,0,-.3],Rp:[.3,-.7,.6],Rf:.15,L:[.46,.16,.02],Le:[.5,-.2,-.7]});
const BACKHOLD=pose({hy:-.34,p:.10,tw:.45,ny:-.85,R:[.10,.10,.50],Re:[-.8,-.3,.2],Rp:[.2,.35,-.9],Rf:.3,L:[.40,-.12,.12],Le:[.6,-.4,-.5],kk:1.5});
const BACK1=pose({hy:-.10,p:-.10,r:-.10,tw:-.35,ny:-.7,R:[-.58,.16,.10],Re:[-.2,-.6,.7],Rp:[-.3,0,-1],Rf:.1,L:[.46,.02,.24],Le:[.4,-.7,0],k:0,kk:1.8});
const BACK2=pose({hy:-.02,p:-.24,r:-.16,tw:-1.05,b:-.12,ny:-.8,R:[-.44,.28,-.34],Re:[-.5,-.5,.5],Rp:[-.5,.1,-.9],Rf:0,L:[.50,.10,.16],Le:[.4,-.7,0],kk:1.8});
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
const SCREW1=pose({...HOLD,hy:-.44,p:.22,tw:-.22,R:[-.16,-.14,.40],Rp:[.5,.6,.5],Rf:.35});
const SCREW2=pose({...HOLD,hy:-.34,p:.34,tw:.42,r:.12,R:[.02,.10,.62],Re:[-.8,-.4,0],Rp:[.8,.1,.5],Rf:.1,L:[.42,-.10,.0],Le:[.6,-.3,-.5],kk:1.7});
const REACH=pose({...OVER,hy:-.12,p:-.08,tw:-.40,ny:.3,R:[-.16,.54,-.02],Rp:[0,.2,1],Rf:0,kk:1.8});
// moves as [time, pose] keys; the swimmer passes through each one
const MOVES={throw:[[0,COCK],[.07,OVER],[.17,THROUGH],[.34,THROUGH],[.60,BASE]],pass:[[0,COCK],[.09,OVER],[.22,pose({...THROUGH,hy:-.40,p:.28,tw:.4})],[.46,BASE]],
 lob:[[0,COCK],[.13,LOBUP],[.24,LOBHANG],[.72,LOBHANG],[1.05,BASE]],skip:[[0,SIDE],[.10,pose({...SIDE,tw:-.05,R:[-.42,.0,.34]})],[.19,SKIPOUT],[.40,SKIPOUT],[.70,BASE]],
 back:[[0,BACKHOLD],[.10,BACK1],[.22,BACK2],[.38,BACK2],[.58,BACK3],[.88,BASE]],fake:[[0,COCK],[.11,pose({...OVER,R:[-.12,.44,.16],p:.16,hy:-.14})],[.24,COCK],[.36,pose({...OVER,R:[-.14,.42,.14],p:.12,hy:-.16})],[.50,COCK]],
 roll:[[0,SHIELD],[.13,TURN1],[.27,TURN2],[.42,TURN1],[.66,TURN2],[.80,BASE]],screw:[[0,SCREW1],[.05,SCREW1],[.14,SCREW2],[.32,SCREW2],[.55,BASE]],volley:[[0,REACH],[.05,OVER],[.16,THROUGH],[.38,THROUGH],[.66,BASE]],steal:[[0,MARK],[.10,STEAL],[.26,STEAL],[.45,BASE]]};
/* replay only: fuller versions of each shot, timed from the moment the ball is let go (0), so the wind-up comes
   before it and the hand is on the ball the whole way */
const LIFT=pose({hy:-.30,p:-.05,tw:-.50,ny:.45,R:[-.22,.10,.30],Re:[-.9,-.4,-.2],Rp:[.1,.9,.3],Rf:.35,L:[.30,-.05,.48],Le:[.6,-.6,0],kk:1.7});
const COIL=pose({hy:-.08,p:-.20,r:-.14,tw:-.95,b:-.12,ny:.85,R:[-.34,.34,-.30],Re:[-.8,-.3,-.5],Rp:[.1,.25,.95],Rf:.25,L:[.16,.16,.54],Le:[.6,-.6,0],kk:1.9});
const LEAD=pose({hy:-.04,p:-.02,tw:-.35,ny:.3,R:[-.30,.44,-.10],Re:[-.7,.2,.5],Rp:[0,.3,1],Rf:.25,L:[.36,0,.34],Le:[.6,-.5,-.2],kk:1.9});
const LETGO=pose({hy:-.04,p:.14,tw:.28,b:.08,ny:-.2,R:[-.08,.52,.30],Re:[-.9,.1,.1],Rp:[0,-.15,1],Rf:.12,L:[.42,-.16,.10],Le:[.6,-.4,-.5],kk:1.8});
const WRIST=pose({hy:-.08,p:.30,tw:.62,b:.18,ny:-.5,R:[.06,.22,.56],Re:[-.8,.3,0],Rp:[0,-.95,.3],Rf:.3,L:[.42,-.12,-.08],Le:[.5,-.3,-.7],kk:1.7});
const FINISH=pose({hy:-.16,p:.50,tw:.95,b:.26,ny:-.8,R:[.30,-.18,.46],Re:[-.7,.3,.1],Rp:[.2,-.9,-.3],Rf:.35,L:[.40,-.08,-.24],Le:[.5,-.2,-.8],kk:1.6});
const BCOIL=pose({...BACKHOLD,hy:-.12,p:.22,tw:.75,ny:-1,R:[.16,.06,.50],Rf:.35,kk:1.9}),BLIFT=pose({...BACK1,hy:-.04,tw:-.10,R:[-.50,.30,.22],Rp:[.3,.1,-.95],Rf:.2}),BGO=pose({...BACK2,hy:0,tw:-1.15,R:[-.34,.34,-.42],Rp:[-.2,.1,-1],Rf:.08}),BEND=pose({...BACK2,hy:-.04,p:-.30,tw:-1.35,R:[-.14,.20,-.56],Rp:[0,-.7,-.7],Rf:.25});
const SGRIP=pose({hy:-.36,p:.26,tw:-.45,ny:.3,R:[-.26,-.04,.34],Re:[-.9,.3,-.4],Rp:[.25,.2,.95],Rf:.35,L:[.36,-.16,.34],kk:1.7}),SLOAD=pose({...SGRIP,hy:-.30,p:.16,tw:-.80,ny:.6,R:[-.36,.02,.08]}),SGO=pose({hy:-.18,p:.30,tw:.35,b:.1,ny:-.25,R:[-.02,.16,.60],Re:[-.8,-.3,0],Rp:[.25,.1,1],Rf:.1,L:[.42,-.12,.02],Le:[.6,-.3,-.5],kk:2}),STWIST=pose({...SGO,hy:-.20,p:.40,tw:.70,ny:-.5,R:[.16,.10,.58],Rp:[.95,-.2,.2],Rf:.25});
const KCOIL=pose({...SIDE,hy:-.16,p:0,r:.50,tw:-1,ny:.9,R:[-.50,.16,-.30],Rp:[.1,0,1],kk:1.9}),KGO=pose({hy:-.18,p:.34,r:.50,tw:.15,ny:-.1,R:[-.46,.12,.36],Re:[-.6,-.1,-.6],Rp:[.1,-.25,1],Rf:.1,L:[.46,.14,.10],Le:[.5,-.4,-.4],kk:1.9}),KEND=pose({...SKIPOUT,hy:-.20,tw:.95,ny:-.8});
const LDIP=pose({...COCK,hy:-.36,p:-.05,tw:-.30,ny:.25,R:[-.22,.16,.10],Rp:[0,.9,.4],Rf:.3}),LGO=pose({...LOBUP,hy:-.02,R:[-.06,.58,.22],Rp:[0,.5,.85]}),LFLOP=pose({...LOBHANG,hy:-.04});
const VLOOK=pose({hy:-.34,p:-.06,tw:-.30,ny:.5,np:-.2,R:[-.36,.10,.10],Re:[-.7,-.4,-.4],Rp:[.2,.2,.9],L:[.22,.16,.50],Le:[.6,-.6,0],kk:1.8}),VCOIL=pose({...COIL,hy:0,R:[-.30,.42,-.22]}),VGO=pose({...LETGO,hy:.05,R:[-.10,.56,.22]});
const HERO={'':[[-.8,HOLD],[-.55,LIFT],[-.28,COIL],[-.16,COIL],[-.06,LEAD],[0,LETGO],[.09,WRIST],[.24,FINISH],[.55,FINISH],[1,BASE]],
 back:[[-.8,BACKHOLD],[-.35,BCOIL],[-.18,BCOIL],[-.08,BLIFT],[0,BGO],[.12,BEND],[.42,BEND],[.75,BACK3],[1.1,BASE]],
 screw:[[-.8,HOLD],[-.45,SGRIP],[-.2,SLOAD],[-.1,SLOAD],[0,SGO],[.1,STWIST],[.45,STWIST],[.9,BASE]],
 skip:[[-.8,HOLD],[-.52,LIFT],[-.25,KCOIL],[-.12,KCOIL],[0,KGO],[.12,KEND],[.45,KEND],[.95,BASE]],
 lob:[[-.8,HOLD],[-.45,LIFT],[-.2,LDIP],[0,LGO],[.14,LFLOP],[.7,LFLOP],[1.1,BASE]],
 volley:[[-.8,BASE],[-.5,VLOOK],[-.22,VCOIL],[-.1,VCOIL],[0,VGO],[.09,WRIST],[.24,FINISH],[.6,FINISH],[1,BASE]]};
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
const NUM=['hy','p','r','lr','tw','b','np','ny','Rf','Lf','Ri','Li','Rt','Lt','Rs','Ls','k','kk'],VEC=['R','L','Re','Le','Rp','Lp'];
const copy=o=>{const q={};for(const k of NUM)q[k]=o[k];for(const k of VEC)q[k]=o[k].slice();return q};
function mixTo(a,b,u){for(const k of NUM)a[k]+=(b[k]-a[k])*u;for(const k of VEC)for(let i=0;i<3;i++)a[k][i]+=(b[k][i]-a[k][i])*u;return a}
const tmp=copy(BASE);
function at(name,t){const m=MOVES[name];let i=0;while(i<m.length-2&&t>m[i+1][0])i++;mixTo(tmp,m[i][1],1);return mixTo(tmp,m[i+1][1],ease((t-m[i][0])/(m[i+1][0]-m[i][0])))}
// through the throw itself the arm keeps moving; only the slow parts ease in and out
function hero(name,t){const m=HERO[name]||HERO[''];let i=0;while(i<m.length-2&&t>m[i+1][0])i++;mixTo(tmp,m[i][1],1);const u=cl((t-m[i][0])/(m[i+1][0]-m[i][0]),0,1);return mixTo(tmp,m[i+1][1],t>-.12&&t<.12?u:ease(u))}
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
  E.set(c.p,0,-c.r,'YXZ');q[0].setFromEuler(E);q3.setFromAxisAngle(Y,c.lr);q[0].multiply(q3);this.x[0].set(0,c.hy,0);const s=[0,.34,.34,.32];let par=q[0];
  ['spine04','spine02','spine01'].forEach((n,k)=>{const i=I[n];this.place(i);q3.setFromAxisAngle(Y,c.tw*s[k+1]);q2.setFromAxisAngle(X,c.b*s[k+1]);q[i].copy(par).multiply(q3).multiply(q2);par=q[i]});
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
   D1.set(e*((.31-.16*kk*s1)*w1+.075*z),(-.53-.075*kk*c1)*w1+(-.955+.06*Math.max(0,-kc))*z,(.15+.15*kk*c1)*w1+(-.03+.17*ks*Math.min(1.2,c.kk))*z).applyQuaternion(q[0]);
   P1.set(e*(.72+.12*s1)*w1+e*.08*z,.22*w1,1).applyQuaternion(q[0]);this.place(t);this.reach(D1,P1,this.len.lu,this.len.ll,U1,U2);this.aim(t,q[0],A1.copy(this.h[n]).sub(this.h[t]),U1);this.place(n);this.aim(n,q[t],A1.copy(this.h[g]).sub(this.h[n]),U2);this.place(g);E.set((.05-.35*c1)*w1+(1.08-.32*kc)*z,e*(.45-.35*s1)*w1-e*.12*z,0,'YXZ');q[g].setFromEuler(E).premultiply(q[n])}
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
 g.setAttribute('jaw',new T.BufferAttribute(jaw,2));g.setAttribute('lid',new T.BufferAttribute(lid,3));g.piv=[ey-.040,ez-.075]}
/* ---------- looks ---------- */
export async function loadKit(D,waves,sun){
 const[mw,md,fw,fd,eye,eye2,b1,b2,b3,b5,km,kf]=await Promise.all([image(D.skin_mw,'jpeg'),image(D.skin_md,'jpeg'),image(D.skin_fw,'jpeg'),image(D.skin_fd,'jpeg'),image(D.eye,'webp'),image(D.eye2,'webp'),image(D.brow1,'webp'),image(D.brow2,'webp'),image(D.brow3,'webp'),image(D.brow5,'webp'),image(D.mask_male,'png',false),image(D.mask_female,'png',false)]);
 const tex={male:[mw,md,mean(mw),mean(md),km],female:[fw,fd,mean(fw),mean(fd),kf]},brows=[b2,b5,b2,b1,b3];
 const G=D.v.map(v=>({sex:v.sex,body:geo(v.body),eyes:geo(v.eyes),brow:geo(v.brow),cap:geo(v.cap)}));
 for(const g of G)face(g.body,g.eyes);
 D.fine=true;G.forEach((g,i)=>{g.fine=hands(g.body,D.v[i],D)});
 // the crowd's hair is the cap without its ear guards and strings
 for(const g of G){const c=g.hair=g.cap.clone(),u=c.attributes.uv,i=c.index.array;c.setIndex([...Array(i.length/3).keys()].filter(t=>u.getY(i[t*3])>.075).flatMap(t=>[i[t*3],i[t*3+1],i[t*3+2]]))}
 const skinMat=()=>{const u={tL:{value:mw},tD:{value:md},mL:{value:new T.Color()},mD:{value:new T.Color()},tone:{value:new T.Color()},deep:{value:0},mask:{value:km},suit:{value:new T.Color()},trim:{value:new T.Color()},wav:{value:waves},sunV:{value:new V3()},civ:{value:0},arm:{value:0},legs:{value:new T.Color()},mov:{value:new T.Vector4()}};
  const m=new T.MeshStandardMaterial({color:'#fff',roughness:.4,map:mw,envMapIntensity:1});m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;varying float vIn;attribute float tint;varying float vTint;attribute vec2 jaw;attribute vec3 lid;uniform vec4 mov;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vIn=jaw.y;vTint=tint;transformed+=lid*mov.y;transformed.z-=.016*mov.x*4.2*step(.9,jaw.y);{float a=mov.x*jaw.x,c=cos(a),s=sin(a);vec2 q=transformed.yz-mov.zw;transformed.yz=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+mov.zw;}');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRest;varying float vIn,vTint;uniform sampler2D tL,tD,mask,wav;uniform vec3 mL,mD,tone,suit,trim,sunV,legs;uniform float deep,civ,arm;float suitK,wetK,bmp;`)
   .replace('#include <map_fragment>',`if(arm>.5&&vRest.x>-.215)discard;vec3 kL=texture2D(tL,vMapUv).rgb/mL,kD=texture2D(tD,vMapUv).rgb/mD;vec3 sk=tone*clamp(mix(kL,kD,deep),0.,2.2);
 bmp=dot(mix(kL,kD,deep),vec3(.333));sk*=mix(1.,.10,smoothstep(.1,.5,vIn));float mk=texture2D(mask,vMapUv).r;suitK=smoothstep(.45,.55,mk);float hem=smoothstep(.12,.2,mk)*(1.-suitK);wetK=texture2D(wav,vMapUv*9.).z+.6*texture2D(wav,vMapUv*31.).z;
 if(civ>.5){float sh=step(vRest.y,.585+.08*smoothstep(.05,.11,abs(vRest.x)))*step(.02,vRest.y)*step(abs(vRest.x),.37),lg=step(vRest.y,.02)*step(-.95,vRest.y)*step(abs(vRest.x),.36);suitK=max(sh,lg);sk=mix(sk,mix(suit,legs,lg),suitK);}
 else{sk*=mix(vec3(1.),vec3(1.04,.80,.76),clamp(-vTint,0.,1.)*(.62-.3*deep));sk=mix(sk,sk*vec3(1.08,.96,.95)+.045,smoothstep(.55,.95,vTint));sk=mix(sk,vec3(.80,.74,.68)*(.65+.35*(1.-deep)),.65*smoothstep(1.25,1.55,vTint));vec3 cs=mix(suit,trim,smoothstep(.012,.008,abs(abs(vRest.x)-.155))*step(vRest.y,.12));sk=mix(sk,cs,suitK);}
 diffuseColor.rgb=sk;`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=civ>.5?.85:mix(clamp(.36+wetK*.17,.16,.58),.30,suitK);roughnessFactor=mix(mix(roughnessFactor,1.,vIn),.22,smoothstep(.55,.95,vTint));`)
   .replace('#include <normal_fragment_maps>',`{vec4 w1=texture2D(wav,vMapUv*42.),w2=texture2D(wav,vMapUv*13.);vec2 g=(w1.xy*.035+w2.xy*.03)*(1.-civ);
  // fine relief drawn from the skin picture, and beads of water that show up close
  if(civ<.5){vec3 dpx=dFdx(vViewPosition),dpy=dFdy(vViewPosition);float px=length(dpx)+length(dpy),k=1.-smoothstep(.003,.012,px);if(k>.01){vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float det=dot(dpx,r1);vec3 gr=sign(det)*(dFdx(bmp)*r1+dFdy(bmp)*r2);normal=normalize(abs(det)*normal-gr*(.0016*k*(1.-suitK)));
   vec2 q=vMapUv*vec2(150.),c=floor(q);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);vec2 o=fract(q)-.5-(vec2(fract(h*17.),fract(h*31.))-.5)*.5;float rd=.10+.17*fract(h*57.),l=length(o)/rd;if(h>.80&&l<1.&&suitK<.5){vec2 e=o/rd*l;normal=normalize(normal+(e.x*normalize(dpx)+e.y*normalize(dpy))*-.42*k);roughnessFactor=mix(roughnessFactor,.12,k);}}}
  }`)
   .replace('#include <emissivemap_fragment>',`{float nl=dot(normal,sunV);float band=smoothstep(-.45,.05,nl)*(1.-smoothstep(.05,.55,nl));totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.55,.13,.06)*band*.75+vec3(.085,.035,.018))*(1.-suitK)*(1.-civ);}`)};return m};
 function capTex(n,col,ink){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),y=v=>(1-(.08+.92*(1-v)))*512;g.fillStyle=col;g.fillRect(0,0,1024,512);{const q=g.createLinearGradient(0,0,0,470);q.addColorStop(0,'rgba(255,255,255,.16)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(0,0,0,.20)');g.fillStyle=q;g.fillRect(0,0,1024,476)}g.globalAlpha=.9;g.fillStyle=ink;g.fillRect(0,424,1024,14);g.globalAlpha=1;
  g.fillStyle='rgba(0,0,0,.10)';for(const u of[.13,.37,.63,.87])g.fillRect(u*1024-2,0,4,470);g.fillStyle=ink;g.fillRect(0,476,512,36);g.fillStyle=col;g.fillRect(512,476,512,36);
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';for(const[u,v,h]of[[.27,.47,.38],[.73,.47,.38],[.5,.5,.19]]){g.font=`800 ${h*512}px Rubik,Arial Black,Arial,sans-serif`;g.fillText(n,u*1024,y(v)+h*20)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const matte=o=>new T.MeshStandardMaterial(o);
 class Swimmer{
  constructor(){const g=this.g=new T.Group();g.scale.setScalar(SC);this.rig=new Rig(D);this.v=-1;const bones=Array.from({length:this.rig.all},()=>new T.Bone());this.sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));const rig=this.rig;this.sk.update=function(){this.boneMatrices.set(rig.m);if(this.boneTexture)this.boneTexture.needsUpdate=true};
   const b=this.body=new T.SkinnedMesh(G[0].body,skinMat());b.bindMode='detached';b.bind(this.sk,new T.Matrix4());b.boundingSphere=new T.Sphere(new V3(),1.7);
   this.headG=new T.Group();this.headG.matrixAutoUpdate=false;this.eyes=new T.Mesh(G[0].eyes,matte({map:eye,alphaTest:.5,roughness:.08,emissive:'#ffffff',emissiveMap:eye,emissiveIntensity:.30}));this.brow=new T.Mesh(G[0].brow,matte({map:b2,color:'#1c110b',alphaTest:.35,side:T.DoubleSide,roughness:.8}));this.capU={value:new T.Vector4()};this.cap=new T.Mesh(G[0].cap,matte({roughness:.27,side:T.DoubleSide}));this.cap.material.onBeforeCompile=s=>{s.uniforms.mov=this.capU;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 mov;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=mov.x*smoothstep(.055,.085,mov.z+.04-position.y)*smoothstep(-.075,-.02,position.z-mov.w-.075),c=cos(a),s=sin(a);vec2 q=transformed.yz-mov.zw;transformed.yz=vec2(c*q.x-s*q.y,s*q.x+c*q.y)+mov.zw;}')};
   for(const m of[b,this.cap])m.castShadow=m.receiveShadow=true;this.eyes.receiveShadow=true;this.headG.add(this.eyes,this.brow,this.cap);g.add(b,this.headG);this.t=0;this.move='';this.yaw=0;this.leg=Math.random()*6;this.kick=0}
  dress({v,tone,deep,col,ink,num,blue,civ,legs}){if(v!==this.v){this.v=v;this.rig.use(v);const q=G[v];this.body.geometry=this.rig.fine?q.fine:q.body;this.eyes.geometry=q.eyes;this.brow.geometry=q.brow;this.cap.geometry=q.cap;this.brow.material.map=brows[v]}
   const u=this.body.material.userData.u,t=tex[G[v].sex];u.tL.value=t[0];u.tD.value=t[1];u.mL.value.copy(t[2]);u.mD.value.copy(t[3]);u.mask.value=t[4];u.tone.value.set(tone).multiplyScalar(.56+.34*deep);u.deep.value=deep;u.suit.value.set(col);u.trim.value.set(ink);u.civ.value=civ?1:0;if(legs)u.legs.value.set(legs);this.eyes.material.map=this.eyes.material.emissiveMap=blue?eye2:eye;
   this.cap.geometry=civ?G[v].hair:G[v].cap;this.cap.material.map?.dispose();if(civ){this.cap.material.map=null;this.cap.material.color.set(ink);this.cap.material.roughness=.95}else this.cap.material.map=capTex(num,col,ink);this.cap.material.needsUpdate=true;this.eyes.material.needsUpdate=true}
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
