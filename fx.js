import * as T from 'three';
export function makeFx(S){
const cv=document.createElement('canvas');cv.width=2;cv.height=256;
const g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
gr.addColorStop(0,'#2f74c8');gr.addColorStop(.55,'#a9d8ef');gr.addColorStop(1,'#ffdfae');g.fillStyle=gr;g.fillRect(0,0,2,256);
S.background=new T.CanvasTexture(cv);S.background.colorSpace=T.SRGBColorSpace;
const puff=new T.IcosahedronGeometry(1,1),white=new T.MeshStandardMaterial({color:0xffffff,emissive:0x556677,flatShading:true});
const clouds=[...Array(9)].map((_,i)=>{const c=new T.Group();for(let j=0;j<4;j++){const p=new T.Mesh(puff,white);p.position.set(j*1.7-2.5,j%2*.5,0);p.scale.set(2,1+j%2*.5,1.4);c.add(p)}c.position.set(i*37%90-45,13+i%3*3,-35-i*13%30);S.add(c);return c});
const wg=new T.BufferGeometry().setFromPoints([new T.Vector3(0,0,.15),new T.Vector3(.8,0,-.15),new T.Vector3(0,0,-.1)]),ink=new T.MeshBasicMaterial({color:0x22313f,side:T.DoubleSide});
const birds=[...Array(6)].map(()=>{const b=new T.Group();for(const s of[1,-1]){const w=new T.Mesh(wg,ink);w.scale.x=s;b.add(w)}S.add(b);return b});
const grass=new T.InstancedMesh(new T.ConeGeometry(.09,.45,3),new T.MeshStandardMaterial({color:0x86b83f}),1100),o=new T.Object3D();
for(let i=0;i<1100;i++){o.position.set((i%2?1:-1)*(7.3+Math.random()*20),.18,Math.random()*60-30);if(Math.abs(o.position.z)<1.8)o.position.z+=4;o.scale.setScalar(.6+Math.random());o.updateMatrix();grass.setMatrixAt(i,o.matrix)}
S.add(grass);
const bit=new T.IcosahedronGeometry(.11,0),parts=[...Array(180)].map(()=>{const p=new T.Mesh(bit,new T.MeshBasicMaterial({transparent:true}));p.visible=false;p.userData={v:new T.Vector3(),life:0};S.add(p);return p});
let n=0;
const fx={shake:0,
burst(x,y,z,color,count){for(let i=0;i<count;i++){const p=parts[n++%180];p.position.set(x,y,z);p.material.color.set(color);p.userData.v.set((Math.random()-.5)*3.5,Math.random()*3,(Math.random()-.5)*3.5);p.userData.life=1}fx.shake=.1},
update(dt,now){fx.shake*=Math.exp(-dt*9);
 for(const p of parts){const u=p.userData;u.life-=dt*1.3;p.visible=u.life>0;if(!p.visible)continue;u.v.y-=6*dt;p.position.addScaledVector(u.v,dt);p.material.opacity=u.life;p.scale.setScalar(2-u.life)}
 for(const c of clouds){c.position.x+=dt*.5;if(c.position.x>50)c.position.x=-50}
 birds.forEach((b,i)=>{const a=now*.25+i*.35;b.position.set(Math.cos(a)*(9+i),7+i*.4,Math.sin(a)*14-8);b.rotation.y=-a;b.children.forEach((w,j)=>w.rotation.z=(j?-1:1)*Math.sin(now*7+i)*.5)})}};
return fx}
