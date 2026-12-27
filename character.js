import * as T from 'three';
export function makeExplorer(scene){
const m=c=>new T.MeshStandardMaterial({color:c,roughness:.75});
const skin=m(0xd99a6c),shirt=m(0x2f6f9f),vest=m(0xff6a13),tape=m(0xf4f7a1),pants=m(0x39434f),boot=m(0x4a2c17),hat=m(0xffc928),black=m(0x171210),pack=m(0x556b2f),wood=m(0xc28a4a),steel=m(0xaab4bd);
const add=(p,g,mt,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
const grp=(p,x,y,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const capsule=(r,l)=>new T.CapsuleGeometry(r,l,4,12),ball=r=>new T.SphereGeometry(r,16,12),box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,16);
const man=grp(scene,0,0),torso=grp(man,0,.98);
add(torso,capsule(.23,.3),shirt,0,.32).scale.z=.75;
add(torso,cyl(.255,.24,.46),vest,0,.32).scale.z=.78;
for(const y of[.22,.4])add(torso,cyl(.262,.26,.045),tape,0,y).scale.z=.79;
add(torso,cyl(.24,.24,.09),boot,0,.05).scale.z=.8;
add(torso,box(.34,.42,.18),pack,0,.37,-.26);
add(torso,cyl(.09,.09,.42),vest,0,.63,-.27).rotation.z=Math.PI/2;
const head=grp(torso,0,.8);
add(head,ball(.2),skin,0,.05);
add(head,ball(.2),black,0,.08,-.035);
for(const x of[-.07,.07])add(head,ball(.028),black,x,.08,.19);
add(head,ball(.035),skin,0,.02,.205);
add(head,box(.08,.015,.02),black,0,-.06,.185);
add(head,new T.SphereGeometry(.23,16,8,0,Math.PI*2,0,Math.PI/2),hat,0,.14);
add(head,cyl(.27,.27,.025),hat,0,.14);
const limb=(p,x,y,a,b,r,len,end)=>{const top=grp(p,x,y);add(top,capsule(r,len-.14),a,0,-len/2);const low=grp(top,0,-len);add(low,capsule(r*.85,len-.14),b,0,-len/2+.02);end(low);return[top,low]};
const L=[-.13,.13].map(x=>limb(man,x,.98,pants,pants,.1,.45,k=>add(k,box(.18,.16,.31),boot,0,-.45,.05)));
const A=[-.33,.33].map(x=>limb(torso,x,.52,shirt,skin,.072,.34,e=>add(e,ball(.075),boot,0,-.34)));
const axe=grp(A[1][1],0,-.34);add(axe,box(.05,.05,.6),wood,0,0,.25);add(axe,box(.05,.25,.18),steel,0,.03,.52);
const carry=add(torso,cyl(.12,.12,1.3),wood,0,.25,.45);carry.rotation.z=Math.PI/2;
man.scale.setScalar(1.15);
const legs=L.map(l=>l[0]),arms=A.map(a=>a[0]);
function pose(now){L.forEach(([h,k])=>k.rotation.x=Math.max(0,h.rotation.x)*1.3);
 A.forEach(([s,e])=>e.rotation.x=-.25+Math.min(0,s.rotation.x)*.25);
 torso.position.y=.98+Math.abs(legs[0].rotation.x)*.04;torso.scale.y=1+Math.sin(now*2.5)*.012;head.rotation.y=Math.sin(now*.8)*.15}
return{man,legs,arms,axe,carry,pose}}
