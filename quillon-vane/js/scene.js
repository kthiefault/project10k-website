import {T,stage,softbox,clamp,lerp,ss,damp} from './engine.js';
import {director} from './director.js';
const S=window.S,canvas=document.getElementById('gl');
const st=stage(canvas,{exposure:1.0,bloom:.2,grain:.022,env:T=>softbox(T,[[-5,6,5,8,5,[1,.99,.97],5],[7,2,3,1.6,9,[.86,.93,1],7],[-7,-1,-2,1.2,8,[.8,.9,1],5],[0,8,-3,11,3,[1,1,1],4.5],[2,-7,2,9,9,[.45,.58,.78],.9],[0,1,9,3.4,1.4,[1,1,1],2.6],[4,-2,-8,6,3,[.7,.84,1],2.6]],[.12,.15,.2])});
st.fin.ca.value.set(.0015,.0015); // no colour fringing on white
const {scene,cam,mob}=st,PI=Math.PI;
/* ---------- textures drawn at runtime ---------- */
const names=['Financial planning','Investment management','Retirement income','Tax planning','Estate and family','Business owners'],num=['I','II','III','IV','V','VI'];
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,rx=1,srgb=true)=>{const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.repeat.x=rx;t.anisotropy=st.r.capabilities.getMaxAnisotropy();if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const brush=(g,w,h,n)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()>.5?'255,255,255':'60,30,10'},${Math.random()*.05})`;g.fillRect(0,Math.random()*h,w,Math.random()*1.6)}};
const bandTex=(i,bg,fg)=>{const w=mob?2048:4096,h=mob?64:128,k=h/128,[c,g]=cv(w,h);g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textBaseline='middle';
  g.fillRect(0,5*k,w,2*k);g.fillRect(0,h-7*k,w,2*k);for(let x=0;x<180;x++){const L=x%5?7:14;g.fillRect(x/180*w,8*k,2*k,L*k);g.fillRect(x/180*w,h-(8+L)*k,2*k,L*k)}
  g.font=`500 ${66*k}px Bodoni,serif`;try{g.letterSpacing=20*k+'px'}catch{}const s=names[i].toUpperCase(),W=g.measureText(s).width,n=Math.max(1,Math.floor(w/(W+330*k)));for(let j=0;j<n;j++){const x=(j+.5)*w/n;g.textAlign='center';g.fillText(s,x,h/2+4*k);const y=(j+1)*w/n;g.beginPath();g.moveTo(y-14*k,h/2);g.lineTo(y,h/2-20*k);g.lineTo(y+14*k,h/2);g.lineTo(y,h/2+20*k);g.fill();if(j===n-1){g.beginPath();g.moveTo(-14*k,h/2);g.lineTo(0,h/2-20*k);g.lineTo(14*k,h/2);g.lineTo(0,h/2+20*k);g.fill()}}return c};
const A0=-145,SW=290,ageA=a=>(A0+(a-25)/75*SW)*PI/180; // 0 = nearest the viewer
const RO=3.42,dialTex=()=>{const N=mob?1024:2048,[c,g]=cv(N,N),k=N/2/RO;g.fillStyle='#f3f6fa';g.fillRect(0,0,N,N);g.translate(N/2,N/2);for(let i=0;i<900;i++){g.strokeStyle=`rgba(${Math.random()>.5?'255,255,255':'40,60,90'},${Math.random()*.05})`;g.beginPath();g.arc(0,0,(2.3+Math.random()*1.15)*k,0,7);g.stroke()}
  g.strokeStyle=g.fillStyle='#0b2545';g.lineWidth=.012*k;for(const r of[2.42,2.86,3.37]){g.beginPath();g.arc(0,0,r*k,0,7);g.stroke()}
  for(let a=25;a<=100;a++){const t=ageA(a),x=Math.sin(t),y=Math.cos(t),L=a%5?.07:.15;g.lineWidth=(a%5?.009:.018)*k;g.beginPath();g.moveTo(x*2.86*k,y*2.86*k);g.lineTo(x*(2.86+L)*k,y*(2.86+L)*k);g.stroke();
    if(a%10===0||a===25){g.save();g.rotate(-t);const fl=Math.abs(t)>1.75;if(fl){g.translate(0,3.17*k);g.rotate(Math.PI);g.translate(0,-3.17*k)}g.font=`500 ${.27*k}px Bodoni,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(a,0,3.17*k);g.restore()}}return c};
/* ---------- materials ---------- */
const brass=(o={})=>new T.MeshStandardMaterial({color:0xc4cdd8,metalness:1,roughness:.19,...o}),B0=brass(),dark=brass({color:0x8c9aac,roughness:.34});
const root=new T.Group();scene.add(root);
const key=new T.DirectionalLight(0xffffff,2.3);key.position.set(-4,7,5);key.castShadow=true;key.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:18});key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.02;scene.add(key);
const rim=new T.DirectionalLight(0xa9cbff,.9);rim.position.set(6,-1,-5);scene.add(rim);
const add=(g,m,p=root)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
/* ---------- rings ---------- */
const RR=[2.2,1.95,1.7,1.46,1.23,1.0],seg=mob?120:200;
const ringSolid=(R,w,t)=>{const b=.012,p=[[R-t,-w/2+b],[R-t+b,-w/2],[R-b,-w/2],[R,-w/2+b],[R,w/2-b],[R-b,w/2],[R-t+b,w/2],[R-t,w/2-b],[R-t,-w/2+b]],v=[];for(let i=0;i<p.length-1;i++){v.push(new T.Vector2(...p[i]),new T.Vector2(...p[i+1]))}
  const parts=[];for(let i=0;i<v.length;i+=2)parts.push(new T.LatheGeometry([v[i],v[i+1]],seg));return parts};
const merge=gs=>{const g=new T.BufferGeometry();for(const n of['position','normal','uv']){const a=gs.flatMap(x=>[...x.attributes[n].array]);g.setAttribute(n,new T.Float32BufferAttribute(a,n==='uv'?2:3))}const ix=[];let o=0;for(const x of gs){for(const i of x.index.array)ix.push(i+o);o+=x.attributes.position.count}g.setIndex(ix);return g};
const rings=RR.map((R,i)=>{const w=.17+.03*(R/2.2)*2,g=new T.Group(),m=brass(),map=tex(bandTex(i,'#123f7a','#f4f8fc'),2),mk=tex(bandTex(i,'#4a4a00','#5050ff'),2,false),bm=new T.MeshPhysicalMaterial({map,roughnessMap:mk,metalnessMap:mk,metalness:1,roughness:1,clearcoat:1,clearcoatRoughness:.08});
  add(merge(ringSolid(R,w,.05)),m,g);const band=new T.CylinderGeometry(R+.0015,R+.0015,w-.03,seg,1,true);add(band,bm,g).castShadow=false;
  const inn=new T.CylinderGeometry(R-.0515,R-.0515,w-.05,seg,1,true);inn.scale(1,1,1);const im=dark.clone();im.side=T.BackSide;add(inn,im,g).castShadow=false;
  for(const s of[-1,1]){const p=add(new T.SphereGeometry(.052,20,14),B0,g);p.position.set(s*(R+.03),0,0);const q=add(new T.CylinderGeometry(.018,.018,.24,12),B0,g);q.rotation.z=PI/2;q.position.set(s*(R-.11),0,0)}
  root.add(g);return{g,m,bm,im,R,ph:i*1.7,qi:new T.Quaternion(),lit:1}});
/* ---------- globe and vane ---------- */
const hub=new T.Group();root.add(hub);
add(new T.SphereGeometry(.5,64,48),new T.MeshPhysicalMaterial({color:0x0d3a78,metalness:.2,roughness:.3,clearcoat:1,clearcoatRoughness:.06}),hub);
for(let i=0;i<6;i++){const t=add(new T.TorusGeometry(.502,.0045,6,90),B0,hub);t.rotation.y=i*PI/6}for(const a of[-60,-30,0,30,60]){const t=add(new T.TorusGeometry(.502*Math.cos(a*PI/180),a?.0045:.011,6,90),B0,hub);t.rotation.x=PI/2;t.position.y=.502*Math.sin(a*PI/180)}
const vane=new T.Group();root.add(vane); // points along +Y at rest
add(new T.CylinderGeometry(.022,.022,5.5,16),B0,vane);{const tip=add(new T.ConeGeometry(.1,.42,4),B0,vane);tip.position.y=2.94;tip.rotation.y=PI/4;tip.scale.z=.35;const col=add(new T.SphereGeometry(.05,20,14),B0,vane);col.position.y=2.72;
  const f=new T.Shape();f.moveTo(0,0);f.bezierCurveTo(.2,.12,.27,.5,.2,.98);f.lineTo(.1,.86);f.lineTo(0,.9);f.lineTo(0,0);const fg=new T.ExtrudeGeometry(f,{depth:.008,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:16});for(let k=0;k<4;k++){const q=add(fg,B0,vane);q.position.y=-3.25;q.rotation.y=k*PI/2+PI/4}for(const y of[-2.1,2.1]){const s=add(new T.SphereGeometry(.045,16,12),B0,vane);s.position.y=y}}
/* ---------- planner dial ---------- */
const dial=new T.Group();root.add(dial);const dc=dialTex(),dg=new T.RingGeometry(2.36,RO,200,1);{const u=dg.attributes.uv,p=dg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+p.getX(i)/RO/2,.5+p.getY(i)/RO/2)}
const dm=brass({map:tex(dc),bumpMap:tex(dc,1,false),bumpScale:1.2,roughness:.42,color:0xe4eaf1});const face=add(dg,dm,dial);face.rotation.x=-PI/2;face.castShadow=false;
{const[a,b]=[2.36,RO],h=.1,p=[[a,0],[a,-h],[b,-h],[b+.03,-h+.03],[b+.03,-.03],[b,0]],v=[];for(let i=0;i<p.length-1;i++)v.push(new T.LatheGeometry([new T.Vector2(...p[i]),new T.Vector2(...p[i+1])],200));const m=brass();m.side=T.DoubleSide;add(merge(v),m,dial)}
const N=76,rods=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),new T.MeshPhysicalMaterial({metalness:.15,roughness:.34,clearcoat:.8,clearcoatRoughness:.15}),N);rods.castShadow=rods.receiveShadow=true;rods.frustumCulled=false;dial.add(rods);
const rh=new Float32Array(N),rc=Array.from({length:N},()=>new T.Color(0x1d57a8)),cT=new T.Color(0x1d57a8),cC=new T.Color(0x0a8a62),cN=new T.Color(0x0a1a2f),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),SC=new T.Vector3(),UP=new T.Vector3(0,1,0);
/* a soft shadow so the dial sits in the light section */
const sh=(()=>{const[c,g]=cv(256,256),r=g.createRadialGradient(128,128,20,128,128,128);r.addColorStop(0,'rgba(60,90,130,.55)');r.addColorStop(.55,'rgba(60,90,130,.26)');r.addColorStop(1,'rgba(60,90,130,0)');g.fillStyle=r;g.fillRect(0,0,256,256);const m=new T.Mesh(new T.PlaneGeometry(10.5,10.5),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,color:0xffffff}));m.rotation.x=-PI/2;m.position.set(.5,-.9,.6);root.add(m);return m})();
/* stars */
const stars=(()=>{const n=mob?500:1100,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.random()*6.283,z=Math.random()*2-1,r=Math.sqrt(1-z*z),R=9+Math.random()*9;p.set([r*Math.cos(a)*R,z*R,r*Math.sin(a)*R],i*3);s[i]=Math.pow(Math.random(),4)*3.2+.8}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0},t:{value:0},d:{value:1}},vertexShader:'attribute float s;uniform float t,d;varying float a;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=s*d*1.5;a=.55+.45*sin(t*(.4+s*.3)+position.x*9.);}',fragmentShader:'uniform float o;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.1,1.35,1.7),smoothstep(.5,.1,r)*a*o);}'});const x=new T.Points(g,m);x.frustumCulled=false;scene.add(x);return x})();
/* ---------- poses ---------- */
const base={az:0,el:8,D:5.6,fov:30,roll:0,par:9,at:[0,0,0],flat:0,svc:0,star:.0,dial:0,vz:-28,env:1,sel:-1,lt:0};
const poses={hero:{lt:1,az:-20,el:14,D:5.5,roll:-6,vz:-34,star:.12},rings:{az:0,el:14,D:5.5,svc:1,par:6,vz:-60,star:.25,at:[0,0,0]},plan:{lt:1,az:0,el:42,D:7.0,flat:1,dial:1,par:4,fov:24,vz:-90,env:1.12,at:[0,-.1,0]},end:{az:26,el:-24,D:4.9,roll:12,star:1,vz:-20},page:{lt:1,az:-42,el:20,D:4.9,roll:10,star:.3},people:{lt:1,az:64,el:6,D:4.4,roll:-14,star:.3},feesp:{lt:1,az:-30,el:62,D:7.4,flat:1,dial:1,star:.3,env:1},svc:i=>({az:0,el:15,D:5.9,svc:1,sel:i,par:7,vz:-60,star:.3})};
const dir=director(st,poses,base);
let mx=0,my=0,energy=1.6,sp=0,svc=0,last=0,intro=0,live=true;
addEventListener('pointermove',e=>{const x=e.clientX/innerWidth*2-1,y=e.clientY/innerHeight*2-1;energy=Math.min(3,energy+Math.hypot(x-mx,y-my)*.55);mx=x;my=y},{passive:true});
const E=new T.Euler(),q1=new T.Quaternion(),q2=new T.Quaternion(),cur6=new Float32Array(6);
const step=dt=>{
  const o=dir.update(dt,mob?0:mx,mob?0:my);if(!o)return false;const P=o.P;energy=damp(energy,0,1.1,dt);sp+=dt*(.11+energy*.75)*(1-P.flat*.9);intro=Math.min(1,intro+dt/1.8);const I=1-Math.pow(1-intro,3);
  svc=damp(svc,S.svc||0,7,dt);const act=P.sel>=0?P.sel:svc;S.sky?.(o);
  rings.forEach((r,i)=>{const w=P.svc*ss(.62,.18,Math.abs(act-i));cur6[i]=w;const k=1-P.svc;
    E.set(r.ph*.9+sp*(.5+i*.13)*(i%2?1:-1)+(1-I)*3*(i+1)*.4,sp*.35*(i%2?-1:1)+r.ph,r.ph*.6+sp*.21,'XYZ');r.g.quaternion.setFromEuler(E);
    q1.setFromEuler(E.set(.0,-act*1.1-sp*.55+i*.4+.6,.10*Math.sin(sp*.7+i)));if(w>0)r.g.quaternion.slerp(q1,ss(0,1,w));if(P.flat>0)r.g.quaternion.slerp(q2.setFromEuler(E.set(0,sp*.2*(i%2?1:-1)+i,0)),ss(.0,1,P.flat));
    const inner=lerp(1,.8,P.svc*(1-w));const s=lerp(inner,2.55/r.R,w*P.svc)*lerp(1,.985,P.flat);r.g.scale.set(s,lerp(s,s*.55,P.flat),s);r.g.position.y=-P.flat*.10;
    r.lit=damp(r.lit,lerp(1,lerp(.34,1.25,w),P.svc),8,dt);const L=r.lit*P.env;r.m.envMapIntensity=r.bm.envMapIntensity=L;r.im.envMapIntensity=L*.8;const c=clamp(r.lit,.5,1.04);r.bm.color.setScalar(c);r.m.color.setRGB(.55*c,.61*c,.69*c)});
  const L0=lerp(1,.5,P.svc)*P.env;B0.envMapIntensity=L0;dm.envMapIntensity=P.env*1.05;hub.rotation.y=sp*.4;const hs=lerp(lerp(1,.9,P.svc),1.05,P.flat);hub.scale.setScalar(hs);hub.position.y=-P.flat*.12;
  // the vane becomes the hand of the dial
  const pl=S.plan;q1.setFromEuler(E.set(.35,0,P.vz*PI/180));const ta=pl?ageA(vaneAge=damp(vaneAge,pl.ret,6,dt)):0;q2.setFromUnitVectors(UP,V.set(Math.sin(ta),0,Math.cos(ta)));vane.quaternion.copy(q1).slerp(q2,ss(0,1,P.flat));vane.scale.setScalar(lerp(1,.79,P.flat));vane.position.y=P.flat*.62;
  dial.visible=P.dial>.01;if(dial.visible){const d=ss(0,1,P.dial);dial.scale.set(lerp(.7,1,d),1,lerp(.7,1,d));dial.position.y=lerp(-3.2,0,d);dial.rotation.y=(1-d)*1.4;
    if(pl){const mxv=Math.max(...pl.v,1);for(let i=0;i<N;i++){const a=25+i,j=a-pl.age,v=j>=0&&j<pl.v.length?pl.v[j]:0,h=j<0?.0:Math.max(v>0?.05:0,v/mxv*2.3)*ss(.55,1,P.dial);rh[i]=damp(rh[i],h,9-(i/N)*4,dt);const t=ageA(a);rc[i].lerp(a===pl.ret?cN:a<pl.ret?cT:cC,1-Math.exp(-9*dt));rods.setColorAt(i,rc[i]);M.compose(V.set(Math.sin(t)*2.64,.002,Math.cos(t)*2.64),Q.setFromAxisAngle(UP,t),SC.set(rh[i]<.004?0:.092,Math.max(.0001,rh[i]*(a===pl.ret?1.12:1)),.27));rods.setMatrixAt(i,M)}rods.instanceMatrix.needsUpdate=true;rods.instanceColor.needsUpdate=true}}
  sh.visible=P.lt*P.dial>.02;sh.material.opacity=P.dial*P.lt*.7;
  stars.material.uniforms.o.value=P.star*(1-P.lt);stars.material.uniforms.t.value=sp*4;stars.material.uniforms.d.value=st.dpr*1.2;stars.visible=P.star*(1-P.lt)>.02;stars.rotation.y=sp*.03;
  st.fin.op.value=I;st.fin.bl.value=lerp(.2,.035,P.lt);return true};
let vaneAge=64;
const vis=()=>{for(const e of document.querySelectorAll('[data-see]')){const r=e.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<innerHeight)return true}return false};
st.onslow=()=>{live=false;document.documentElement.className='flat';S.light=false;dispatchEvent(new Event('scroll'))};
const loop=t=>{if(!live)return;requestAnimationFrame(loop);const ms=t-last,dt=Math.min(.05,ms/1000||.016);last=t;if(document.hidden||!vis())return;if(step(dt)){st.draw();st.govern(ms)}};
export const start=()=>{st.size();dir.scan(S.route);addEventListener('resize',()=>st.size());S.scan=()=>dir.scan(S.route);document.documentElement.classList.add('gl');
  window.__t={step:(n=1,dt=.05)=>{live=false;for(let i=0;i<n;i++)step(dt);st.draw();return st.r.info.render.triangles},st,dir};if(!S.hold)requestAnimationFrame(loop)};
start();
