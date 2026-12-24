// Shared stage: transparent WebGL canvas over a CSS sky, HDR + bloom, quality governor, damped scroll track.
import * as T from './three.module.min.js';
export {T};
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},damp=(a,b,l,dt)=>a+(b-a)*(1-Math.exp(-l*dt));
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function stage(canvas,{env,exposure=1,bloom=.6,grain=.035}){
  const mob=matchMedia('(max-width:820px),(pointer:coarse)').matches,q=new URLSearchParams(location.search).get('q');
  const r=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance',stencil:false});
  r.setClearColor(0,0);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.05,60);
  const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(env(T),.03).texture;pm.dispose();
  let dpr=Math.min(devicePixelRatio||1,mob?1.5:1.75),W=1,H=1,rt,ds=[];
  if(q)dpr=+q;
  const tri=new T.Mesh(new T.PlaneGeometry(2,2)),fs=new T.Scene();fs.add(tri);tri.frustumCulled=false;const oc=new T.Camera();
  const mk=(f,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending});
  const down=mk(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec4 s=texture2D(t,v)*4.;s+=texture2D(t,v+px*vec2(1,1));s+=texture2D(t,v+px*vec2(-1,1));s+=texture2D(t,v+px*vec2(1,-1));s+=texture2D(t,v+px*vec2(-1,-1));s/=8.;s=min(s,vec4(24.));if(first>.5){float l=max(s.r,max(s.g,s.b));s*=smoothstep(1.,2.6,l);}gl_FragColor=s;}`,{t:{value:null},px:{value:new T.Vector2},first:{value:0}});
  const up=mk(`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;void main(){vec4 s=texture2D(t,v+px*vec2(1,1))+texture2D(t,v+px*vec2(-1,1))+texture2D(t,v+px*vec2(1,-1))+texture2D(t,v+px*vec2(-1,-1));s+=2.*(texture2D(t,v+px*vec2(1.6,0))+texture2D(t,v-px*vec2(1.6,0))+texture2D(t,v+px*vec2(0,1.6))+texture2D(t,v-px*vec2(0,1.6)));gl_FragColor=texture2D(b,v)+s/12.;}`,{t:{value:null},b:{value:null},px:{value:new T.Vector2}});
  const fin=mk(`varying vec2 v;uniform sampler2D t,b;uniform float ex,bl,gr,tm,op;uniform vec2 ca;
   vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
   vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
   float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   void main(){vec2 d=(v-.5)*dot(v-.5,v-.5)*ca;vec4 c=texture2D(t,v);c.r=texture2D(t,v+d).r;c.b=texture2D(t,v-d).b;float a=clamp(c.a,0.,1.);
   vec3 col=a>.001?srgb(aces(c.rgb/max(a,.02)*ex)):vec3(0.);vec3 g=srgb(aces(texture2D(b,v).rgb*bl));col=col*a;col=col+g*(1.-col);
   col+=(h(gl_FragCoord.xy+tm)-.5)*gr*a;float al=clamp(max(a,max(g.r,max(g.g,g.b))),0.,1.);gl_FragColor=vec4(clamp(col,0.,1.),al)*op;}`,{t:{value:null},b:{value:null},ex:{value:exposure},bl:{value:bloom},gr:{value:grain},tm:{value:0},op:{value:1},ca:{value:new T.Vector2(.012,.012)}});
  const make=()=>{rt?.dispose();ds.forEach(d=>d.forEach(x=>x.dispose()));const w=Math.max(2,W*dpr|0),h=Math.max(2,H*dpr|0),o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
    rt=new T.WebGLRenderTarget(w,h,{...o,samples:mob&&dpr>1.2?2:4});ds=[];for(let i=1;i<=(mob?4:5);i++){const s=[Math.max(2,w>>i),Math.max(2,h>>i)];ds.push([new T.WebGLRenderTarget(...s,{...o,depthBuffer:false}),new T.WebGLRenderTarget(...s,{...o,depthBuffer:false})])}};
  const size=()=>{W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;r.setPixelRatio(1);r.setSize(W*dpr|0,H*dpr|0,false);cam.aspect=W/H;cam.updateProjectionMatrix();make()};
  const pass=(m,to)=>{tri.material=m;r.setRenderTarget(to);r.render(fs,oc)};
  const draw=()=>{r.setRenderTarget(rt);r.clear();r.render(scene,cam);r.autoClear=true;let src=rt;
    ds.forEach((d,i)=>{down.uniforms.t.value=src.texture;down.uniforms.px.value.set(1/src.width,1/src.height);down.uniforms.first.value=i?0:1;pass(down,d[0]);src=d[0]});
    for(let i=ds.length-2;i>=0;i--){up.uniforms.t.value=src.texture;up.uniforms.b.value=ds[i][0].texture;up.uniforms.px.value.set(1/src.width,1/src.height);pass(up,ds[i][1]);src=ds[i][1]}
    fin.uniforms.t.value=rt.texture;fin.uniforms.b.value=src.texture;fin.uniforms.tm.value=(performance.now()*.06)%97;pass(fin,null)};
  // governor: lower the pixel ratio if frames run long
  // (median frame time, so one long shader compile doesn't count); if the floor is still too slow, hand over to still images
  const fr=[];let bad=0,off=false;const govern=ms=>{if(q||ms>1500)return;fr.push(ms);if(fr.length<40)return;const m=fr.sort((a,b)=>a-b)[20];fr.length=0;if(m>23&&dpr>.7){dpr=Math.max(.7,dpr*.8);size()}else if(m>70&&++bad>1&&!off){off=true;api.onslow?.()}else if(m<70)bad=0};
  const api={T,r,scene,cam,mob,draw,size,govern,fin:fin.uniforms,get W(){return W},get H(){return H},get dpr(){return dpr}};return api;
}
export const softbox=(T,list,amb)=>{const s=new T.Scene();s.background=new T.Color(...amb);for(const[x,y,z,w,h,c,i]of list){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(...c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}return s};
// keyframed poses: list of [t,{key:value|array}]
export const mix=(a,b,t)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>lerp(v,(b[k]??a[k])[i],t)):lerp(a[k],b[k]??a[k],t);return o};
export const track=(keys,t)=>{let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const[a,A]=keys[i],[b,B]=keys[i+1],u=clamp((t-a)/(b-a));return mix(A,B,u*u*(3-2*u))};
