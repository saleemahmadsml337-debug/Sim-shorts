import * as T from 'three';
import {makeExplorer} from './character.js';
import {makeFx} from './fx.js';
import {cinema} from './camera.js';
const stage=document.getElementById('stage'),cap=document.getElementById('cap');
const R=new T.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
stage.prepend(R.domElement);
const S=new T.Scene();S.fog=new T.Fog(0xc4e0ea,50,125);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const C=new T.PerspectiveCamera(56,9/16,.1,300);
function size(){const d=document.body,h=Math.min(d.clientHeight,d.clientWidth*16/9),w=h*9/16;stage.style.width=w+'px';stage.style.height=h+'px';R.setSize(w,h)}
addEventListener('resize',size);size();
S.add(new T.HemisphereLight(0xcfeaff,0x6b4a32,1.8));
const sun=new T.DirectionalLight(0xffe2b0,3);sun.position.set(18,28,14);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,far:90});
sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;S.add(sun);

const mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.9,flatShading:true},o));
function mesh(g,m,x=0,y=0,z=0,p=S){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=7)=>new T.CylinderGeometry(a,b,h,n);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;

const fx=makeFx(S);
/* canyon */
function off(z,y,s){const d=-y,n=Math.sin(z*.31+s*2)*1.1+Math.sin(z*.9+d*.5)*.5+Math.sin(z*2.3-d*1.7+s)*.25+(Math.floor(d/2.3)%2)*.55;
 return n*clamp(Math.abs(z)/4+d/5)-d*.2}
function surface(fn,nu,nv,color){let g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const v=fn(p.getX(i)+.5,p.getY(i)+.5);p.setXYZ(i,...v)}
 g=g.toNonIndexed();p=g.attributes.position;const col=[];
 for(let i=0;i<p.count;i+=3){const c=new T.Color(color((p.getY(i)+p.getY(i+1)+p.getY(i+2))/3));c.offsetHSL(0,0,(rnd()-.5)*.07);for(let k=0;k<3;k++)col.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
 mesh(g,mat(0xffffff,{vertexColors:true,side:T.DoubleSide}))}
const strata=[0xb5653a,0xc97f4a,0x9c4f32,0xd99a5f,0x8a4630];
for(const s of[-1,1]){
 surface((u,v)=>{const z=u*100-50,y=-v*16;return[s*(7+off(z,y,s)),y,z]},150,28,y=>y>-.5?0x7a9a3a:strata[Math.floor(-y/1.7)%5]);
 surface((u,v)=>{const z=u*100-50,e=7+off(z,0,s);return[s*lerp(e,55,v*v),v>0?Math.sin(z*.4)*Math.sin(v*20)*.25*v:0,z]},150,14,()=>0x6fa83c);
}

/* river */
const wg=new T.PlaneGeometry(22,110,30,150);wg.rotateX(-Math.PI/2);
const water=mesh(wg,mat(0x12c4c0,{roughness:.15,metalness:.35,transparent:true,opacity:.92,emissive:0x04494f}),0,-13,0);water.castShadow=false;
const foam=[];for(let i=0;i<70;i++){const f=mesh(box(.12,.03,.6+rnd()),mat(0xe8ffff),(rnd()-.5)*8,-12.75,rnd()*80-40);f.castShadow=false;foam.push(f)}

/* vegetation */
const trunkM=mat(0x6b4226),leaf=[mat(0x2f7d32),mat(0x43973a),mat(0x1f6b45)];
function tree(x,z,k){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(k);S.add(g);
 mesh(cyl(.18,.28,1.6),trunkM,0,.8,0,g);const m=leaf[Math.floor(rnd()*3)];
 for(let i=0;i<3;i++)mesh(new T.ConeGeometry(1.15-i*.27,1.3,7),m,0,1.8+i*.7,0,g);return g}
const trees=[];for(let i=0;i<110;i++){const s=i%2?1:-1,x=s*(10+rnd()*22),z=rnd()*80-40;if(Math.abs(z)<6&&Math.abs(x)<19)continue;trees.push(tree(x,z,.6+rnd()*.8))}
for(let i=0;i<160;i++){const s=i%2?1:-1,z=rnd()*60-30;if(Math.abs(z)<2)continue;
 mesh(new T.IcosahedronGeometry(.15+rnd()*.35),i%5?leaf[i%3]:mat(0x8d8578),s*(9+rnd()*10),.2,z)}
const target=tree(-12,4,1.25);

/* bridge */
const wood=mat(0xc28a4a),dark=mat(0x70451f),rope=mat(0xe8d3a0);
const posts=[];for(const x of[-7.6,7.6])for(const z of[-1.2,1.2])posts.push(mesh(cyl(.17,.22,3.4),dark,x,-4,z));
const sag=x=>-.55*Math.cos(clamp(x/7.6,-1,1)*Math.PI/2);
const planks=[];for(let i=0;i<24;i++){const x=-7.2+i*(14.4/23);planks.push(mesh(box(.54,.16,2.3),i%3?wood:dark,x,sag(x),0));planks[i].userData.x=x}
const ropes=[];for(const z of[-1.2,1.2]){
 for(const h of[1.5,.02]){const pts=[];for(let i=0;i<=30;i++){const x=-7.6+i*15.2/30;pts.push(new T.Vector3(x,sag(x)+h,z))}
  ropes.push(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.06,5),rope))}}
const ties=[];for(let i=1;i<23;i+=2){const x=planks[i].userData.x;for(const z of[-1.2,1.2])ties.push(mesh(cyl(.03,.03,1.5,4),rope,x,sag(x)+.75,z))}
const logs=[];for(let i=0;i<6;i++){const l=mesh(cyl(.2,.2,2.2),wood,-9.6-(i%3)*.45,.22+(i>2?.38:0),3);l.rotation.x=Math.PI/2;logs.push(l)}

const mallet=mesh(box(.75,.55,.75),mat(0x66707a,{metalness:.6,roughness:.4}));
const {man,legs,arms,axe,carry,pose}=makeExplorer(S);

/* campfire */
const fire=new T.Group();fire.position.set(11,0,2);S.add(fire);
for(let i=0;i<3;i++){const l=mesh(cyl(.1,.1,1.1),dark,0,.12,0,fire);l.rotation.set(0,i*1.05,Math.PI/2)}
const flames=[0xff5a00,0xffa000,0xffe066].map((c,i)=>mesh(new T.ConeGeometry(.4-i*.11,1.2-i*.25,6),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85}),i*.06,.65-i*.1,i*.08,fire));
const glow=new T.PointLight(0xff8020,0,12,1);glow.position.y=1;fire.add(glow);

/* story and camera */
const DUR=44;
const caps=[[0,'Stranded. No way across.'],[5,'Step 1: cut timber'],[11,'Step 2: set the anchor posts'],[17,'Step 3: lay the deck'],[26,'Step 4: tie the ropes'],[31,'Will it hold?'],[38,'Survived. Camp is set.']];
function walk(a,b,p,now){man.position.x=lerp(a[0],b[0],p);man.position.z=lerp(a[1],b[1],p);
 if(p>0&&p<1){man.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);const w=Math.sin(now*9)*.7;legs[0].rotation.x=w;legs[1].rotation.x=-w;arms[0].rotation.x=-w;arms[1].rotation.x=w}}
function update(t,now){
 legs.concat(arms).forEach(l=>l.rotation.set(0,0,0));carry.visible=false;axe.visible=t>=5&&t<11;man.position.y=0;
 if(t<5){walk([-17,0],[-8.6,0],t/4,now);if(t>4)man.rotation.y=Math.PI/2}
 else if(t<11){walk([-8.6,0],[-12,2.9],(t-5)/1.5,now);if(t>6.5){man.rotation.y=0;arms[1].rotation.x=t<9?-1.2+Math.sin(t*10):0}}
 else if(t<17){walk([-12,2.9],[-8.4,0],(t-11)/3,now);if(t>14){man.rotation.y=Math.PI/2;arms[0].rotation.x=arms[1].rotation.x=-2.4}}
 else if(t<26){const n=clamp((t-17)/8.5)*24,x=Math.max(-8.4,-7.2+(n-2)*.626);man.position.set(x,x>-7.4?sag(x)+.08:0,0);man.rotation.y=Math.PI/2;
  arms[0].rotation.x=arms[1].rotation.x=-1.3+Math.sin(now*8)*.4;carry.visible=true}
 else if(t<31){walk([6,0],[-8.6,0],(t-26)/3,now);if(t>29)man.rotation.y=Math.PI/2}
 else{walk([-8.6,0],[9.8,0],(t-31)/7,now);if(t>=38){man.rotation.y=.6;arms[0].rotation.z=-2.6;arms[1].rotation.z=2.6;man.position.y=Math.abs(Math.sin(now*5))*.3}}
 if((t>=26&&t<29)||(t>=31&&t<38)){const x=man.position.x;man.position.y=Math.abs(x)<7.6?sag(x)+.08:0}

 const fall=clamp((t-9)/1.6);target.rotation.z=fall*fall*1.52;target.visible=t<11.5;
 logs.forEach((l,i)=>l.visible=t>11.5+i*.12&&(t<17||i<6-Math.floor((t-17)/1.5)));
 mallet.visible=false;
 posts.forEach((p,i)=>{const s=12+i*.9,u=clamp((t-s)/1.2),f=u*3%1;p.visible=t>s;p.position.y=5.4-4*(Math.floor(u*3)+clamp(f*2.5)**2)/3;
  if(u>0&&u<1){mallet.visible=true;mallet.position.set(p.position.x,p.position.y+2+(f>.4?Math.sin((f-.4)/.6*Math.PI)*.9:0),p.position.z)}
  for(let j=0;j<3;j++)if(hit(s+.16+j*.4))fx.burst(p.position.x,.15,p.position.z,0xc9a27a,9)});
 planks.forEach((p,i)=>{const s=17+i*.35,k=clamp((t-s)/.7),x=p.userData.x,load=t>31&&t<38?Math.exp(-((man.position.x-x)**2))*.22:0;
  p.visible=k>0;p.position.set(lerp(-9.6,x,ease(k)),lerp(.7,sag(x),k)+Math.sin(k*Math.PI)*3-load,lerp(3,0,ease(k)));
  p.rotation.set((1-k)*Math.PI*2,(1-ease(k))*1.57,load*Math.sin(now*9)*.3);if(hit(s+.7))fx.burst(x,sag(x)+.2,0,0xe8c58a,7)});
 ropes.forEach((r,i)=>{const k=ease((t-26-(i%2)*1.2)/2.5);r.geometry.setDrawRange(0,Math.floor(k*90)*30);r.visible=k>0});
 ties.forEach((o,i)=>o.visible=t>28+i*.1);
 const f=ease(t-38);fire.visible=f>0;flames.forEach((o,i)=>o.scale.set(f,f*(1+Math.sin(now*11+i*2)*.2),f));glow.intensity=f*(7+Math.sin(now*13)*1.4);

 pose(now);
 for(let k=0;k<4;k++)if(hit(6.754+k*.628))fx.burst(-12,1.2,3.9,0xd9a066,8);
 if(hit(10.6))fx.burst(-14.5,.3,4,0xb9a58a,30);
 cinema(C,t,now,man,fx.shake);
 cap.textContent=caps.filter(c=>t>=c[0]).pop()[1];
 document.getElementById('bar').style.width=t/DUR*100+'%';
}
let t=0,now=0,last=null,paused=false,prevT=0;
const hit=a=>prevT<a&&t>=a;
const pb=document.getElementById('pause');
pb.onclick=()=>{paused=!paused;pb.textContent=paused?'Play':'Pause'};
document.getElementById('restart').onclick=()=>{t=0;paused=false;pb.textContent='Pause'};
function frame(ms){requestAnimationFrame(frame);
 const dt=last===null?0:Math.min((ms-last)/1000,.05);last=ms;
 prevT=t;if(!paused){t=(t+dt)%DUR;now+=dt;fx.update(dt,now);
  const p=wg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(z*1.1-now*3+x*.6)*.18+Math.sin(x*1.7+now*2)*.1)}
  p.needsUpdate=true;wg.computeVertexNormals();
  foam.forEach(f=>{f.position.z+=dt*4;if(f.position.z>40)f.position.z=-40});
  trees.forEach((g,i)=>g.rotation.x=Math.sin(now*1.3+i)*.02);}
 update(t,now);R.render(S,C)}
requestAnimationFrame(frame);
