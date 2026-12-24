import {T,stage,softbox,clamp,lerp,ss,damp} from './engine.js';
import {director} from './director.js';
const S=window.S,canvas=document.getElementById('gl'),PI=Math.PI;
const st=stage(canvas,{exposure:.92,bloom:.2,grain:.03,env:T=>softbox(T,[[-5,5,5,6,5,[1,.97,.92],2.7],[7,3,-3,2,8,[.45,.6,1],7],[-7,0,-4,2,8,[.3,.45,1],5],[0,9,0,8,8,[.75,.85,1],1.6],[1,-8,1,9,9,[.22,.3,.85],1.9],[3.5,1,8,3.4,4,[1,.86,.62],1.9],[-3,-3,8,3,2,[1,.8,.5],1.1],[-9,2,3,2,6,[1,.9,.75],1.9]],[.03,.05,.2])});
const {scene,cam,mob}=st;
const key=new T.DirectionalLight(0xfff1df,3.1);key.position.set(-4.5,5.5,5);key.castShadow=true;key.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);Object.assign(key.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:1,far:20});key.shadow.radius=4;key.shadow.bias=-.0005;key.shadow.normalBias=.018;scene.add(key);
const rim=new T.DirectionalLight(0x6f8cff,2.0);rim.position.set(6,2,-6);scene.add(rim);
const glow=new T.PointLight(0xffa530,0,7,1.6);scene.add(glow);
/* a tiling 3D noise volume gives the marble its veins at any angle */
const vol=(()=>{const n=mob?32:64,d=new Uint8Array(n**3),lat=(f,sd)=>{const g=new Float32Array(f**3);let s=sd;for(let i=0;i<g.length;i++){s=(s*16807)%2147483647;g[i]=s/2147483647}return(x,y,z)=>{const X=x*f,Y=y*f,Z=z*f,i=X|0,j=Y|0,k=Z|0,u=X-i,v=Y-j,w=Z-k,e=t=>t*t*(3-2*t),at=(a,b,c)=>g[((a%f)*f+(b%f))*f+c%f],U=e(u),V=e(v),W=e(w);return lerp(lerp(lerp(at(i,j,k),at(i+1,j,k),U),lerp(at(i,j+1,k),at(i+1,j+1,k),U),V),lerp(lerp(at(i,j,k+1),at(i+1,j,k+1),U),lerp(at(i,j+1,k+1),at(i+1,j+1,k+1),U),V),W)}};
  const a=lat(4,11),b=lat(8,29),c=lat(16,71);let q=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++)d[q++]=255*(a(x/n,y/n,z/n)*.56+b(x/n,y/n,z/n)*.29+c(x/n,y/n,z/n)*.15);
  const t=new T.Data3DTexture(d,n,n,n);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t})();
const G={value:0},PU={value:0};
const marble=(tint=[1,1,1],goldInside=true)=>{const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.42,metalness:0,clearcoat:.18,clearcoatRoughness:.25});const home={value:new T.Vector3()};m.userData.home=home;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{vol:{value:vol},uH:home,uG:G,uP:PU,tint:{value:new T.Vector3(...tint)}});
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute float inner;varying float vI;varying vec3 vO;uniform vec3 uH;`).replace('#include <begin_vertex>','#include <begin_vertex>\nvI=inner;vO=position+uH;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vI;varying vec3 vO;uniform highp sampler3D vol;uniform float uG,uP;uniform vec3 tint;
     float nz(vec3 p){return texture(vol,p).r;}`).replace('#include <color_fragment>',`#include <color_fragment>
     vec3 q=vO*.17;q+=(vec3(nz(q*1.3),nz(q*1.3+.37),nz(q*1.3+.71))-.5)*.42;float a=nz(q),b=nz(q*2.7+.2),c=nz(q*7.+.4);
     float vein=pow(1.-min(1.,abs(a-.5)*13.),3.)*.75+pow(1.-min(1.,abs(b-.5)*10.),4.)*.33;
     vec3 mar=mix(vec3(.90,.895,.88),vec3(.74,.76,.80),smoothstep(.42,.7,b));mar=mix(mar,vec3(.26,.30,.42),clamp(vein,0.,.85));mar*=.95+.1*c;mar*=tint;
     float gi=step(.5,vI);float leaf=smoothstep(.42,.6,c);vec3 gold=mix(vec3(1.,.74,.30),vec3(1.,.86,.52),leaf);diffuseColor.rgb=mix(mar,gold,gi);`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor+.12*(b-.5),.16+.26*c,gi);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=gi;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(gi>.5){vec3 f=vO*.62;vec3 g1=vec3(nz(f),nz(f+.33),nz(f+.67))-.5,g2=vec3(nz(f*3.1),nz(f*3.1+.33),nz(f*3.1+.67))-.5;normal=normalize(normal+g1*.9+g2*.6);}`)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gi*vec3(1.,.42,.06)*(.055+uG*1.1);')};return m};
const root=new T.Group();scene.add(root);const col=new T.Group();root.add(col);
let P=[],core,chips,cd=[],ready=false;
const load=async()=>{const b=Uint8Array.from(atob((await import('./column.js')).default),c=>c.charCodeAt(0)).buffer,L=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L))),o=4+L,vp=new Int16Array(b,o,h.n*4),vn=new Int8Array(b,o+h.n*8,h.n*4),ix=new Uint16Array(b,o+h.n*12,h.k);
  let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*R();const off=.215; // centre the column on the origin
  h.p.forEach((p,i)=>{const[v0,vc]=p.v,[i0,ic]=p.i,g=new T.BufferGeometry(),pos=new Float32Array(vc*3),nor=new Float32Array(vc*3),inn=new Float32Array(vc);for(let k=0;k<vc;k++){const a=(v0+k)*4;pos[k*3]=vp[a]*h.s;pos[k*3+1]=vp[a+1]*h.s;pos[k*3+2]=vp[a+2]*h.s;inn[k]=vp[a+3];const m=Math.hypot(vn[a],vn[a+1],vn[a+2])||1;nor[k*3]=vn[a]/m;nor[k*3+1]=vn[a+1]/m;nor[k*3+2]=vn[a+2]/m}
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('inner',new T.BufferAttribute(inn,1));g.setIndex(new T.BufferAttribute(ix.slice(i0,i0+ic),1));
    const m=marble();m.userData.home.value.set(...p.c);const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;col.add(o);const c=new T.Vector3(p.c[0],p.c[1]+off,p.c[2]),a=Math.atan2(c.x,c.z)+rr(-.5,.5),d=rr(.6,1.62);
    const sc=new T.Vector3(Math.sin(a)*d+rr(-.2,.2),c.y*1.18+rr(-.5,.5),Math.cos(a)*d*.8+rr(-.2,.2));
    P.push({o,h:c,s:sc,e:new T.Vector3(rr(-1.5,1.5),rr(-1.5,1.5),rr(-1.5,1.5)),d:(c.y+2.4)/4.8*.42+rr(0,.1),f:rr(0,6.28),r:p.r,off:new T.Vector3(),v:new T.Vector3()})});
  // gold core: only seen as light through the seams
  const pr=[[.0,-2.36],[.93,-2.36],[.9,-2.02],[.76,-1.86],[.6,-1.66],[.555,-1.5],[.50,1.7],[.47,1.94],[.56,2.16],[.74,2.33],[.0,2.36]].map(q=>new T.Vector2(q[0]*.965,q[1]));
  core=new T.Mesh(new T.LatheGeometry(pr,96),new T.MeshBasicMaterial({color:new T.Color(3.2,1.45,.28)}));col.add(core);
  const N=mob?90:220,cg=new T.TetrahedronGeometry(1,0);cg.setAttribute('inner',new T.BufferAttribute(new Float32Array(cg.attributes.position.count),1));const cm=marble();cm.flatShading=true;chips=new T.InstancedMesh(cg,cm,N);chips.castShadow=true;chips.frustumCulled=false;root.add(chips);
  for(let i=0;i<N;i++){const a=rr(0,6.28),y=rr(-2.3,2.3),d=.9+Math.pow(R(),1.6)*3.1;cd.push({h:new T.Vector3(Math.sin(a)*.5,y,Math.cos(a)*.5),s:new T.Vector3(Math.sin(a)*d,y*1.25+rr(-.4,.4),Math.cos(a)*d),z:Math.pow(R(),3)*.085+.012,k:rr(.55,1.5),e:rr(0,6),f:rr(0,6.28),w:rr(.2,.8)})}
  ready=true};
/* four drums for the settlement calculator */
const drums=(()=>{const n=mob?144:216,fl=18,ring=y=>{const o=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,u=(i%(n/fl))/(n/fl);const r=.60-.055*Math.pow(Math.sin(PI*u),.75);o.push([Math.sin(a)*r,y,Math.cos(a)*r])}return o};
  const g=new T.BufferGeometry(),v=[],ix=[],A=ring(0),B=ring(1);for(const p of A)v.push(...p);for(const p of B)v.push(...p);const m=n+1;for(let i=0;i<n;i++)ix.push(i,i+1,m+i,i+1,m+i+1,m+i);let k=v.length/3;for(const[y,R,f]of[[0,A,-1],[1,B,1]]){v.push(0,y,0);const c=k++;const s=k;for(const p of R){v.push(...p);k++}for(let i=0;i<n;i++)f>0?ix.push(c,s+i,s+i+1):ix.push(c,s+i+1,s+i)}
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const inn=new Float32Array(v.length/3);for(let i=2*m;i<inn.length;i++)inn[i]=1;g.setAttribute('inner',new T.BufferAttribute(inn,1));
  const grp=new T.Group();root.add(grp);const tint=[[1.02,1.02,1.02],[.30,.42,1.05],[.10,.17,.62],[.04,.06,.2]];const ms=tint.map((t,i)=>{const m=marble(t);m.userData.home.value.set(i*1.7,i*.9,0);const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;grp.add(o);return o});
  const cap=(y0,y1,r0,r1)=>{const s=new T.LatheGeometry([[0,y0],[r0,y0],[r0+.02,y0+(y1-y0)*.12],[r1,y1-(y1-y0)*.3],[r1+.03,y1-.02],[r1,y1],[0,y1]].map(p=>new T.Vector2(...p)),96);s.setAttribute('inner',new T.BufferAttribute(new Float32Array(s.attributes.position.count),1));const o=new T.Mesh(s,marble());o.castShadow=o.receiveShadow=true;o.material.side=T.DoubleSide;grp.add(o);return o};
  const top=cap(0,.34,.6,.92),bot=cap(0,.34,.6,.92);bot.scale.y=-1;return{grp,ms,top,bot,h:[.6,.2,.1,.1]}})();
/* gold dust */
const dust=(()=>{const n=mob?160:420,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=.4+Math.pow(Math.random(),.7)*3.6;p.set([Math.sin(a)*r,(Math.random()*2-1)*3.2,Math.cos(a)*r],i*3);s[i]=.6+Math.pow(Math.random(),4)*3}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0},t:{value:0},d:{value:1},pull:{value:0}},vertexShader:'attribute float s;uniform float t,d,pull;varying float a;void main(){vec3 q=position;q.y+=mod(t*.12*s+q.x*3.,.8)-.4;q.xz*=mix(1.,.35,pull);float an=t*.08*s;q.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*q.xz;vec4 p=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*d*11./-p.z*1.4;a=.4+.6*sin(t*s+position.y*9.);}',fragmentShader:'uniform float o;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(2.4,1.35,.4,smoothstep(.5,.05,r)*a*o);}'});const x=new T.Points(g,m);x.frustumCulled=false;scene.add(x);return x})();
/* ---------- poses: k = how whole the column is ---------- */
const base={az:0,el:4,D:5.4,fov:28,roll:0,par:8,at:[0,0,0],k:0,cut:0,dust:.8,turn:0};
const poses={hero:{az:-14,el:6,D:5.6,roll:-3,k:.06},gather:{az:18,el:-8,D:4.4,roll:5,k:.0,at:[0,.2,0],par:12},build:{az:-28,el:10,D:5.2,k:.66,roll:-3},stand:{az:8,el:-9,D:5.5,k:1,par:6,dust:1},keep:{az:-24,el:13,D:4.35,k:1,cut:1,par:6,dust:0},end:{az:30,el:-14,D:4.2,roll:-4,k:1,at:[0,.6,0],dust:1},page:{az:-40,el:-6,D:4.3,roll:8,k:.42},results:{az:12,el:-16,D:4.4,k:1,roll:4,at:[0,.4,0]},how:{az:-24,el:12,D:5.2,k:.7},people:{az:60,el:4,D:3.4,k:.86,roll:-6},c:i=>({az:-60+i*47,el:[8,-12,16,-6,12,-14][i],D:[4.2,3.9,4.5,4.0,4.2,4.6][i],roll:[8,-7,5,-9,6,-3][i],k:[.12,.22,.32,.4,.18,.62][i],at:[0,[.5,-.7,.2,.9,-.4,.3][i],0]})};
const dir=director(st,poses,base);
let mx=0,my=0,last=0,t=0,hold=0,holdV=0,flash=0,kk=0,intro=0,live=true,was=0;const ray=new T.Raycaster(),pl=new T.Plane(),hit=new T.Vector3(),n2=new T.Vector2(),V=new T.Vector3(),Q=new T.Quaternion(),Q0=new T.Quaternion(),E=new T.Euler(),M=new T.Matrix4(),W=new T.Vector3();let hasP=false;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;hasP=e.pointerType!=='touch'},{passive:true});
const step=dt=>{const o=dir.update(dt,mob?0:mx,mob?0:my);if(!o)return false;const p=o.P;t+=dt;intro=Math.min(1,intro+dt/1.6);const I=1-Math.pow(1-intro,3);S.sky?.(o);
  hold=damp(hold,S.hold2?1:0,S.hold2?1.5:.9,dt);S.held=hold;const k=clamp(Math.max(p.k,hold*(1-p.cut)));kk=damp(kk,k,9,dt);
  if(kk>.985&&was<=.985)flash=1;was=kk;flash=damp(flash,0,1.3,dt);G.value=.18+flash*2.2+hold*.9*(1-ss(.9,1,kk))+.12*Math.sin(t*1.4);
  root.rotation.y=t*.05*(1-p.cut)+p.turn;const cut=ss(.0,1,p.cut);
  if(ready){if(hasP){n2.set(mx,-my);ray.setFromCamera(n2,cam);cam.getWorldDirection(V);pl.setFromNormalAndCoplanarPoint(V,root.position);ray.ray.intersectPlane(pl,hit);root.worldToLocal(hit)}
    let done=1;for(const q of P){const a=ss(q.d,q.d+.46,kk*.98+.02),b=1-a;done=Math.min(done,a);V.copy(q.s).multiplyScalar(lerp(1.35,1,I));V.y+=Math.sin(t*.55+q.f)*.05;V.x+=Math.cos(t*.4+q.f)*.04;
      if(hasP&&b>.05){W.copy(q.s).add(q.off).sub(hit);const d=W.length();if(d<1.25&&d>.001)q.v.addScaledVector(W.multiplyScalar(1/d),(1.25-d)*dt*7*b)}
      q.v.addScaledVector(q.off,-dt*9);q.v.multiplyScalar(Math.exp(-3.4*dt));q.off.addScaledVector(q.v,dt);
      const arc=Math.sin(a*PI)*.32;V.addScaledVector(q.off,b);q.o.position.copy(q.h).lerp(V,b);q.o.position.x+=Math.sin(q.f)*arc;q.o.position.z+=Math.cos(q.f)*arc;
      E.set(q.e.x*b+Math.sin(t*.3+q.f)*.12*b+q.off.y*.5*b,q.e.y*b+t*.06*Math.sin(q.f)*b,q.e.z*b+q.off.x*.5*b);q.o.quaternion.setFromEuler(E);
      const s=1-cut;q.o.scale.setScalar(Math.max(.0001,s));q.o.visible=s>.01}
    core.visible=done>.6&&cut<.5;core.scale.setScalar(lerp(.86,1,ss(.6,1,done)));const g=1+flash*3;core.material.color.setRGB(2.0*g,.86*g,.14*g);
    chips.visible=cut<.6;for(let i=0;i<cd.length;i++){const q=cd[i],a=ss(q.w*.6,q.w*.6+.4,kk),b=1-a;V.copy(q.s).multiplyScalar(lerp(1.4,1,I));V.y+=Math.sin(t*.4+q.f)*.08;V.lerp(q.h,a);E.set(q.e+t*.2*b,q.f+t*.13,q.e);const s=q.z*(1-ss(.6,1,a))*(1-cut);M.compose(V,Q.setFromEuler(E),W.set(s,s*q.k,s*.8));chips.setMatrixAt(i,M)}chips.instanceMatrix.needsUpdate=true}
  // calculator drums
  drums.grp.visible=cut>.02;if(drums.grp.visible){const sh=S.keep||[.6,.2,.1,.1],H=3.55,gap=.075*cut;let y=-H/2-gap*1.5;for(let i=3;i>=0;i--){drums.h[i]=damp(drums.h[i],sh[i],9,dt);const h=Math.max(.0008,drums.h[i]*H),m=drums.ms[i];m.position.y=y*cut;m.scale.set(1,h,1);m.visible=drums.h[i]>.002;m.rotation.y=t*.08*(i%2?1:-1);y+=h+gap}drums.top.position.y=(y+.0)*cut;drums.bot.position.y=(-H/2-gap*2.5)*cut;drums.grp.scale.setScalar(lerp(.6,1,cut))}
  glow.intensity=flash*26+hold*8;dust.material.uniforms.o.value=p.dust*(S.light?0:1)*I;dust.material.uniforms.t.value=t;dust.material.uniforms.d.value=st.dpr;dust.material.uniforms.pull.value=Math.max(hold,ss(.5,1,kk)*.5);
  st.fin.bl.value=lerp(.2,.08,p.cut)+flash*.35+hold*.12;st.fin.op.value=ready?I:0;if(!ready)intro=0;
  if(S.tags)S.tags({n:P.length,at:i=>{const q=P[i];q.o.getWorldPosition(V);V.project(cam);return[(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]}},o,kk);return true};
const vis=()=>{for(const e of document.querySelectorAll('[data-see]')){const r=e.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<innerHeight)return true}return false};
st.onslow=()=>{live=false;document.documentElement.className='flat';S.light=false;dispatchEvent(new Event('scroll'))};
const loop=n=>{if(!live)return;requestAnimationFrame(loop);const ms=n-last,dt=Math.min(.05,ms/1000||.016);last=n;if(document.hidden||!vis())return;if(step(dt)){st.draw();st.govern(ms)}};
st.size();dir.scan(S.route);addEventListener('resize',()=>st.size());S.scan=()=>dir.scan(S.route);
load().then(()=>{document.documentElement.classList.add('gl');window.__t={step:(n=1,dt=.05)=>{live=false;for(let i=0;i<n;i++)step(dt);st.draw();return st.r.info.render.triangles},st,dir};if(!S.hold)requestAnimationFrame(loop)}).catch(e=>{console.warn('3D off:',e.message);document.documentElement.className='flat'});
