// Ties the 3D subject to real page elements: every [data-pose] box says where the subject sits and how big it is.
import {clamp,lerp,ss,damp,mix} from './engine.js';
export function director(st,poses,base){
  const R=Math.PI/180;let list=[],cur=null,from=null,ft=1,key='';
  const get=n=>({...base,...(poses[n]||(()=>{const m=/^(\D+)(\d+)$/.exec(n);return m&&poses[m[1]]?typeof poses[m[1]]=='function'?poses[m[1]](+m[2]):poses[m[1]]:{}})())});
  const scan=k=>{list=[...document.querySelectorAll('[data-pose]')].filter(e=>e.offsetParent!==null||e.getClientRects().length).map(e=>({e,s:e.closest('[data-see]')||e,p:get(e.dataset.pose),n:e.dataset.pose}));if(k!==key){if(cur){from=cur;ft=0}key=k}};
  const box=a=>{const r=a.e.getBoundingClientRect();return{cx:(r.left+r.width/2)/innerWidth,cy:(r.top+r.height/2)/innerHeight,px:Math.max(40,Math.min(r.width,r.height))/innerHeight}};
  let ex=0,ey=0;
  const update=(dt,mx,my)=>{
    if(!list.length)return null;const vh=innerHeight,mid=vh*.5;let i=0;const rs=list.map(a=>a.s.getBoundingClientRect());
    const bound=k=>{const g=rs[k+1].top-rs[k].bottom;return g>vh*.5?rs[k].bottom+vh:(rs[k].bottom+rs[k+1].top)/2};
    while(i<list.length-1&&bound(i)-mid<-vh*.38)i++;
    let P={...list[i].p,...box(list[i])},A=list[i].n,B=A,u=0;
    if(i<list.length-1){u=ss(vh*.38,-vh*.38,bound(i)-mid);if(u>0){P=mix(P,{...list[i+1].p,...box(list[i+1])},u);B=list[i+1].n}}
    if(ft<1){ft=Math.min(1,ft+dt/1.25);const e=1-Math.pow(1-ft,3.2);P=mix(from,P,e)}
    cur=P;ex=damp(ex,mx,3,dt);ey=damp(ey,my,3,dt);
    const c=st.cam;c.fov=P.fov;const D=P.D/(2*Math.tan(P.fov*R/2)*P.px),az=(P.az+ex*P.par)*R,el=clamp(P.el-ey*P.par*.6,-88,88)*R;
    c.position.set(P.at[0]+D*Math.sin(az)*Math.cos(el),P.at[1]+D*Math.sin(el),P.at[2]+D*Math.cos(az)*Math.cos(el));c.up.set(Math.sin(P.roll*R),Math.cos(P.roll*R),0);c.lookAt(P.at[0],P.at[1],P.at[2]);
    c.near=Math.max(.05,D*.02);c.far=D+40;c.setViewOffset(1000*c.aspect,1000,(.5-P.cx)*1000*c.aspect,(.5-P.cy)*1000,1000*c.aspect,1000);c.updateProjectionMatrix();
    return{P,A,B,u,flying:ft<1}};
  return{scan,update,get cur(){return cur}};
}
