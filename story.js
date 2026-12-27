import * as T from 'three';
import {makeExplorer} from './character.js';
const W=location.search==='?hd'?1080:720,H=W*16/9,DUR=48,PI=Math.PI;
const stage=document.getElementById('stage'),out=document.createElement('canvas'),ctx=out.getContext('2d');
out.width=W;out.height=H;out.style.cssText='width:100%;height:100%';stage.prepend(out);
const R=new T.WebGLRenderer({antialias:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.toneMapping=T.ACESFilmicToneMapping;
function fit(){const d=document.body,h=Math.min(d.clientHeight,d.clientWidth*16/9);stage.style.width=h*9/16+'px';stage.style.height=h+'px'}
addEventListener('resize',fit);fit();
const S=new T.Scene(),C=new T.PerspectiveCamera(52,9/16,.1,200);S.background=new T.Color();S.fog=new T.Fog(0,18,60);
const hemi=new T.HemisphereLight(0xcfe4ff,0x55607a,1.5),sun=new T.DirectionalLight(0xffffff,2);
sun.position.set(8,14,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.normalBias=.05;S.add(hemi,sun);
const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.9,...o});
const M=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n),ball=r=>new T.SphereGeometry(r,12,9);
const cl=v=>Math.max(0,Math.min(1,v)),ez=v=>{v=cl(v);return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
const wood=mat(0x8a5a32),plank=mat(0xb07c48),dry=mat(0xb59a52),dark=mat(0x4a3020),white=mat(0xeef5ff),ice=mat(0xbfe6ff,{transparent:true,opacity:.55,roughness:.1}),water=mat(0x0e6f86,{roughness:.05,metalness:.4}),stone=mat(0x6d6f78),fishM=mat(0x8fa9bd,{metalness:.6,roughness:.3});

/* ground and diggable snow */
M(new T.PlaneGeometry(70,70).rotateX(-PI/2),mat(0x4b3b30),0,-1.02);
const sg=new T.PlaneGeometry(70,70,120,120).rotateX(-PI/2),snow=M(sg,white);snow.castShadow=false;
let dug=-1;function dig(rad){if(Math.abs(rad-dug)<.01)return;dug=rad;const p=sg.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=ez((rad-Math.hypot(x,z))/.8),lip=Math.exp(-((Math.hypot(x,z)-rad)**2)*3)*(rad>.2?.3:0);
  p.setY(i,(Math.sin(x*.9)*Math.cos(z*.7)*.1+lip)*(1-k)-1.08*k)}p.needsUpdate=true;sg.computeVertexNormals()}
/* snowy pines */
{const o=new T.Object3D(),layer=(g,m,dy,s)=>{const I=new T.InstancedMesh(g,m,70);for(let i=0;i<70;i++){const a=i*2.4,r=13+i*37%17,k=.8+i*13%9/10;let x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>4&&Math.abs(x)<14)z=-z;o.position.set(x,dy*k,z);o.scale.setScalar(k*s);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.castShadow=true;S.add(I)};
 layer(cyl(.25,.35,2),dark,1,1);const green=mat(0x1f4a3c);for(let j=0;j<3;j++){layer(new T.ConeGeometry(1.5-j*.35,1.7,8),green,2+j*.95,1);layer(new T.ConeGeometry((1.5-j*.35)*.55,.75,8),white,2.5+j*.95,1)}}

/* flying construction pieces */
const parts=[];function piece(g,m,x,y,z,at,from=[-3,0,2],rot=[0,0,0]){const o=M(g,m,x,y,z);o.rotation.set(...rot);parts.push({o,at,from,to:[x,y,z],rot,done:false});return o}
for(let i=0;i<4;i++)piece(cyl(.11,.13,2.5),wood,i%2?1.1:-1.1,.25,i<2?-1.1:1.1,14.3+i*.35);
const roof=[];for(let i=0;i<7;i++)roof.push(piece(box(.37,.14,2.6),plank,-1.14+i*.38,1.57,0,15.7+i*.25));
let n=0;for(let row=0;row<8;row++){const y=-.83+row*.33,log=(x,z,len,side)=>piece(cyl(.17,.17,len),row%2?wood:plank,x,y,z,20.3+n++*.11,[-3,-.6,3],side?[PI/2,0,0]:[0,0,PI/2]);
 log(0,-1.9,4.2);log(-1.9,0,4.2,1);log(1.9,0,4.2,1);log(-1.45,1.9,1.1);log(1.45,1.9,1.1)}
for(let i=0;i<110;i++){const side=i%3,u=(i*.618%1)*3.6-1.8,y=-.8+(i*.37%1)*2.2;
 piece(new T.ConeGeometry(.12,.55,4),i%4?dry:mat(0x6f7a35),side==0?u:side==1?-2.08:2.08,y,side==0?-2.08:u,27.2+i*.042,[-2.5,-.8,2.5],[i,i*2,1.2])}
[[0,-.48,.8],[-.65,0,.1],[.65,0,.1],[0,0,.9],[0,0,-.3],[0,.45,.1]].forEach((q,i)=>piece(box(i==0||i==5?1.4:i<3?.12:1.3,i==0||i==5?.12:.8,i<3?1:.12),plank,-3.9+q[0],.55+q[1],2+q[2]*.6-.1,i==5?41.5:36.2+i*.32,[-2,.5,4]));
for(let s of[1,-1])for(let i=0;i<9;i++)piece(box(.5,.14,2.7),i%2?dark:wood,-2+i*.5,2.25,s*1.05,40.2+i*.11+(s<0?.5:0),[4,0,4],[s*.55,0,0]);
for(let i=0;i<4;i++)piece(box(.6,.42,.6),stone,1.1,2.5+i*.4,-1,41.6+i*.2,[3,0,2]);

/* fire */
const fire=new T.Group();fire.position.set(0,-.95,0);S.add(fire);
for(let i=0;i<5;i++){const l=M(cyl(.08,.08,.9),dark,0,.08,0,fire);l.rotation.set(0,i*1.26,PI/2)}
for(let i=0;i<9;i++)M(ball(.12),stone,Math.cos(i*.7)*.6,.05,Math.sin(i*.7)*.6,fire);
const flames=[0xff4a00,0xff9500,0xffe680].map((c,i)=>M(new T.ConeGeometry(.33-i*.09,1-i*.22,7),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85}),0,.5-i*.09,i*.05,fire));
const glow=new T.PointLight(0xff8a2a,0,14,1);glow.position.set(0,-.2,.2);S.add(glow);
/* drip branch, pond, food */
const branch=new T.Group();branch.position.set(0,1.4,-.2);S.add(branch);
M(cyl(.07,.14,4),dark,-1.8,.1,0,branch).rotation.z=PI/2-.08;M(ball(.55),white,0,.2,0,branch).scale.set(1.4,.5,1);
const puddle=M(new T.CircleGeometry(1,24).rotateX(-PI/2),water,.3,-.99,.3);
M(new T.CircleGeometry(1.8,32).rotateX(-PI/2),ice,4.5,.14,3.5);
const hole=M(new T.CircleGeometry(.55,24).rotateX(-PI/2),water,4.5,.16,3.5),ring=M(new T.TorusGeometry(.57,.07,6,24).rotateX(PI/2),white,4.5,.17,3.5);
function fish(p){const g=new T.Group();p.add(g);M(ball(.2),fishM,0,0,0,g).scale.set(1.7,.8,.5);M(new T.ConeGeometry(.16,.25,4),fishM,-.42,0,0,g).rotation.z=-PI/2;return g}
const jump=[0,1,2].map(()=>fish(S));
/* explorer in winter clothes */
const {man,legs,arms,axe,carry,pose}=makeExplorer(S);
man.traverse(o=>{if(!o.isMesh)return;const c=o.material.color,h=c.getHex();if(h==0xffc928)c.set(0xb3262b);if(h==0xff6a13)c.set(0x8a3b22);if(h==0x2f6f9f)c.set(0x244a6b)});
man.rotation.order='YXZ';
const frozen=new T.Group();frozen.position.set(0,1.15,.62);man.add(frozen);M(box(.75,.45,.45),ice,0,0,0,frozen);fish(frozen);
const rod=M(cyl(.015,.03,1.8),dark,.1,1.3,1,man);rod.rotation.x=1.05;
/* particles: snow, drops, smoke, chips */
const flakes=new T.BufferGeometry(),fp=new Float32Array(3600).map((_,i)=>i%3==1?Math.random()*12:Math.random()*30-15);
flakes.setAttribute('position',new T.BufferAttribute(fp,3));S.add(new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.07})));
const pool=[...Array(220)].map(()=>{const o=new T.Mesh(ball(1),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));o.visible=false;o.userData={v:new T.Vector3(),l:0};S.add(o);return o});let pi=0;
function puff(x,y,z,col,size,life,vy,g=0,spread=.5){const o=pool[pi++%220];o.position.set(x,y,z);o.material.color.set(col);Object.assign(o.userData,{l:life,m:life,s:size,g});o.userData.v.set((Math.random()-.5)*spread,vy,(Math.random()-.5)*spread)}
const burst=(x,y,z,col,c=8)=>{for(let i=0;i<c;i++)puff(x,y,z,col,.07,.7,1+Math.random(),6,2.5)};

/* story */
const caps=[[0,'What if you woke up in a frozen forest'],[1.6,'with only a lighter and a small axe?'],[3,'You need somewhere warm, so you build a fire.'],[5.6,'But everything is under deep snow.'],[8,'So you dig down to the frozen ground.'],[10.2,'You finally start a fire.'],[11.6,'But melting snow is dripping on your flames!'],[14,'So you build a small wooden roof.'],[17.3,'But the wind is about to tear it away!'],[20,'So you build four strong wooden walls.'],[24.6,'But the walls alone can\u2019t keep you warm.'],[27,'So you insulate with grass, leaves and branches.'],[31,'Finally, you survive the night.'],[34,'But your food is frozen solid.'],[36,'So you build storage and a fishing hole.'],[40,'You don\u2019t have a temporary shelter anymore.'],[42,'You\u2019ve built an entire home.'],[43,'And the craziest part?'],[45,'It all started with one tiny fire.']];
/* end, from, to, look from, look to */
const shots=[[1.2,[.7,1.3,1.3],[1,1.8,2],[0,-.3,.4],[0,-.3,.5]],[3,[1,2.5,4],[0,8,10],[0,0,1],[0,0,0]],[8,[-7,1.4,6],[1,2,7],[-3,0,1],[0,0,0]],[11,[4,3.5,5],[2,2,3.6],[0,-.6,0],[0,-.7,0]],[14,[1.8,.8,4],[1,.1,2.8],[0,0,0],[0,-.4,0]],[17.3,[-5,2.5,6],[-3.5,1.6,6],[0,.2,0],[0,.4,0]],[20,[3.5,-.3,5.5],[4.5,0,6],[0,1,0],[0,1.2,0]],[24.5,[-8,5,7],[2,4,9],[0,0,0],[0,0,0]],[27,[.8,.8,6],[.5,.4,4.6],[.5,-.1,0],[.6,0,0]],[31,[7,3,7],[3,2,9],[0,0,0],[0,0,0]],[34,[0,.8,7],[0,.3,4.6],[.3,-.4,0],[.5,-.5,0]],[36,[1.6,1,6],[.8,.5,4.8],[0,.2,2.4],[0,.2,2.4]],[38,[-8,3,8],[-6.5,2.5,7],[-3,0,2],[-3,0,2]],[40.3,[10,3.5,9],[8,2.5,9],[3,.3,3],[4,.2,3.3]],[43,[7,6,13],[-8,6,13],[0,.5,1],[0,1,0]],[45.3,[.5,-.2,2.8],[.3,-.4,1.9],[0,-.6,0],[0,-.65,0]],[48,[.3,-.3,3],[13,10,21],[0,-.5,0],[0,.6,0]]];
/* end, sky, sun strength */
const sky=[[0,0x7f9ab5,1.6],[11,0x6f86a3,1.5],[18,0x55657f,1.2],[26,0x2c4470,.7],[31,0x0b1530,.25],[34,0xf4a86a,1.8],[40,0x8fc4ee,2.2],[43,0x4b4a80,1],[48,0x101d45,.5]];
/* time, x, z: walking path */
const path=[[0,0,2],[3,0,2],[5,-4,1],[8,-1.5,1],[9,0,1.3],[11,.9,.7],[20,.9,.7],[21,-.9,.9],[25,-.9,.9],[26.5,.6,.5],[27.5,.6,.9],[34,.6,.9],[35,0,2.5],[36,0,2.5],[37,-2.7,2.3],[38,-2.7,2.3],[38.8,3.4,3.5],[41,3.4,3.5],[42,1,3.6],[48,1,3.6]];
let t=0,prev=0,paused=false,rec=null,last=null;const hit=a=>prev<a&&t>=a;
const a=new T.Vector3(),b=new T.Vector3(),c1=new T.Color(),c2=new T.Color();
function update(dt){
 const rad=3.6*ez((t-8)/2.4);dig(rad);
 let i=1;while(i<path.length-1&&t>=path[i][0])i++;const p=path[i-1],q=path[i],k=cl((t-p[0])/(q[0]-p[0])),x=mix(p[1],q[1],k),z=mix(p[2],q[2],k),moving=Math.hypot(q[1]-p[1],q[2]-p[2])>.05&&k<1;
 man.position.set(x,Math.hypot(x,z)<rad-.3?-1:-.5,z);
 [...legs,...arms].forEach(l=>l.rotation.set(0,0,0));man.rotation.set(0,Math.atan2(-x,-z),0);
 const s=Math.sin(t*9);
 if(moving){man.rotation.y=Math.atan2(q[1]-p[1],q[2]-p[2]);legs[0].rotation.x=s*.7;legs[1].rotation.x=-s*.7;arms[0].rotation.x=-s*.6;arms[1].rotation.x=s*.6;man.position.y+=Math.abs(s)*.05}
 const work=(t>14&&t<17.3)||(t>20.3&&t<24.8)||(t>27&&t<31)||(t>36&&t<38);
 if(!moving&&work){arms[1].rotation.x=-1.4+Math.sin(t*11)*.9;arms[0].rotation.x=-1.1}
 if(t>8&&t<10.4){man.rotation.x=.5;arms[0].rotation.x=arms[1].rotation.x=-1+s*.8;if(Math.random()<.5)burst(x*.4,man.position.y+.2,z-.6,0xffffff,3)}
 if(t>10.4&&t<11.4){man.rotation.x=.55;arms[0].rotation.x=arms[1].rotation.x=-1.1;if(Math.random()<.3)burst(0,-.7,.1,0xffd060,2)}
 if(t>24.6&&t<27){man.position.x+=Math.sin(t*50)*.025;arms[0].rotation.set(-1,0,.7);arms[1].rotation.set(-1,0,-.7);if(Math.random()<.15)puff(x,.75,z+.3,0xdde8ff,.1,1,.2)}
 const asleep=t>31.3&&t<33.5,waking=t<2.6;
 if(asleep){man.rotation.set(-PI/2,0,0);man.position.set(1.1,-.75,1.1)}
 if(waking){const u=ez((t-1.2)/1.4);man.rotation.set(-PI/2*(1-u),0,0);man.position.y=mix(.3,-.5,u)}
 if(t>34&&t<36){man.rotation.y=.2;arms[0].rotation.x=arms[1].rotation.x=-1.2}
 if(t>38.8&&t<41){man.rotation.y=PI/2;arms[0].rotation.x=arms[1].rotation.x=-1+Math.sin(t*5)*.25}
 if(t>45.5){arms[1].rotation.z=2.5;arms[1].rotation.x=0;man.rotation.y=0}
 pose(t);axe.visible=t<8||work;carry.visible=false;frozen.visible=t>34&&t<36;rod.visible=t>38.8&&t<41;

 for(const e of parts){const u=cl((t-e.at)/.6);e.o.visible=u>0;e.o.position.set(mix(e.from[0],e.to[0],ez(u)),mix(e.from[1],e.to[1],u)+Math.sin(u*PI)*2,mix(e.from[2],e.to[2],ez(u)));
  e.o.rotation.set(e.rot[0]+(1-u)*4,e.rot[1]+(1-u)*2,e.rot[2]);if(hit(e.at+.6))burst(...e.to,0xd8b98a,3)}
 const wind=ez((t-17.3)/1)*(1-ez((t-20)/1));
 roof.forEach((o,j)=>{o.position.y+=wind*(Math.abs(Math.sin(t*13+j))*.35+j*.04);o.rotation.z+=wind*Math.sin(t*17+j)*.25});

 const lit=ez((t-10.8)/.8),drip=t>11.6&&t<15.7,weak=drip?1-.55*ez((t-11.6)/2):1,f=lit*weak;
 fire.visible=t>10.4;flames.forEach((o,j)=>o.scale.set(f,f*(1+Math.sin(t*14+j*2)*.2),f));glow.intensity=f*(14+Math.sin(t*17)*3)*(t>43?1.4:1);
 if(lit&&Math.random()<.2)puff(t>41?1.1:0,t>43?4:0,t>41?-1:0,0x9a9ca8,.14,2.2,.8);
 branch.visible=t>8&&t<15.7;if(drip&&Math.random()<.35){puff((Math.random()-.5)*.6,1.3,0,0x66ccff,.055,.65,-.5,8,0);puff(0,-.3,0,0xffffff,.1,.9,.9)}
 puddle.visible=t>11.6&&t<20;puddle.scale.setScalar(.1+ez((t-11.6)/4));
 const h=ez((t-38)/.9);hole.scale.setScalar(h*(1+Math.sin(t*6)*.03));ring.scale.setScalar(h);hole.visible=ring.visible=h>0;if(t>38&&t<38.9&&Math.random()<.5)burst(4.5,.2,3.5,0xcdeeff,3);
 jump.forEach((g,j)=>{const u=(t-39-j*.55)/.8;g.visible=u>0&&u<1;g.position.set(mix(4.5,-3.9,u),.2+Math.sin(cl(u)*PI)*4,mix(3.5,2,u));g.rotation.z=(.5-u)*3;if(hit(39-.01+j*.55))burst(4.5,.3,3.5,0x66ccff,14)});

 const gust=.4+wind*9;for(let j=0;j<3600;j+=3){fp[j]+=gust*dt;fp[j+1]-=(1+j%5*.2)*dt;if(fp[j+1]<-1)fp[j+1]=11;if(fp[j]>15)fp[j]=-15}flakes.attributes.position.needsUpdate=true;
 for(const o of pool){const u=o.userData;u.l-=dt;o.visible=u.l>0;if(!o.visible)continue;u.v.y-=u.g*dt;o.position.addScaledVector(u.v,dt);o.scale.setScalar(u.s*(u.g?1:2-u.l/u.m));o.material.opacity=Math.min(1,u.l/u.m)*.8}

 let j=1;while(j<sky.length-1&&t>=sky[j][0])j++;const m=sky[j-1],nx=sky[j],v=cl((t-m[0])/(nx[0]-m[0]));
 S.background.copy(c1.set(m[1]).lerp(c2.set(nx[1]),v));S.fog.color.copy(S.background);sun.intensity=mix(m[2],nx[2],v);hemi.intensity=.5+sun.intensity*.6;
 let n=0;while(n<shots.length-1&&t>=shots[n][0])n++;const sh=shots[n],st=n?shots[n-1][0]:0,e=ez((t-st)/(sh[0]-st))*.7+cl((t-st)/(sh[0]-st))*.3;
 C.position.fromArray(sh[1]).lerp(b.fromArray(sh[2]),e);a.fromArray(sh[3]).lerp(b.fromArray(sh[4]),e);
 C.position.x+=Math.sin(t*1.7)*.05+wind*Math.sin(t*31)*.06;C.lookAt(a);
}
function overlay(){
 ctx.drawImage(R.domElement,0,0,W,H);ctx.textAlign='center';ctx.lineJoin='round';ctx.font=`${W*.064}px Anton,Impact,sans-serif`;ctx.lineWidth=W*.014;ctx.strokeStyle='#000';
 const txt=caps.filter(c=>t>=c[0]).pop()[1],lines=[''];for(const w of txt.split(' ')){const l=lines.at(-1),n=l?l+' '+w:w;if(ctx.measureText(n).width>W*.86)lines.push(w);else lines[lines.length-1]=n}
 ctx.fillStyle=txt.startsWith('But')?'#ffd23f':'#fff';lines.forEach((l,i)=>{const y=H*.13+i*W*.085;ctx.strokeText(l,W/2,y);ctx.fillText(l,W/2,y)});
 if(t>24.5&&t<27){const s=Math.round(mix(-12,-34,(t-24.5)/2.5))+'\u00b0C';ctx.fillStyle='#8fd8ff';ctx.strokeText(s,W/2,H*.3);ctx.fillText(s,W/2,H*.3)}
}
const $=id=>document.getElementById(id);
$('pause').onclick=()=>{if(rec)return;paused=!paused;$('pause').textContent=paused?'Play':'Pause'};
const restart=()=>{t=prev=0;paused=false;$('pause').textContent='Pause';pool.forEach(o=>o.userData.l=0)};
$('restart').onclick=()=>{if(!rec)restart()};
$('rec').onclick=()=>{if(rec)return;if(!out.captureStream||!window.MediaRecorder){$('rec').textContent='Use screen recorder';return}
 const type=['video/mp4','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)),data=[];restart();
 rec=new MediaRecorder(out.captureStream(30),{mimeType:type,videoBitsPerSecond:8e6});rec.ondataavailable=e=>data.push(e.data);
 rec.onstop=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(data,{type}));l.download='frozen-forest.'+(type.includes('mp4')?'mp4':'webm');l.click();rec=null;$('rec').textContent='Record'};
 rec.start();$('rec').textContent='Recording\u2026'};
function frame(ms){requestAnimationFrame(frame);const dt=last===null?0:Math.min((ms-last)/1000,.05);last=ms;prev=t;
 if(!paused){t+=dt;if(t>=DUR){if(rec){t=DUR-.01;if(rec.state=='recording')rec.stop()}else restart()}}
 update(paused?0:dt);R.render(S,C);overlay()}
requestAnimationFrame(frame);
