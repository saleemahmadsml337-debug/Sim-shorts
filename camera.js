import * as T from 'three';
// start, end, camera from, camera to, look from, look to, fov from, fov to, follow explorer
const shots=[
[0,3,[14,24,40],[8,13,33],[0,-6,0],[0,-5,0],58,52],
[3,5,[3,2,6],[2,1.8,4.5],[0,1.4,0],[0,1.4,0],50,44,1],
[5,9,[-18,3.5,11],[-16,2.5,9],[-11,1.4,2],[-12,1.6,3.5],50,42],
[9,11,[-6,5,15],[-7,4,13],[-12,2,4],[-14,.5,4],52,52],
[11,14.5,[-13,7,13],[-12,5,9],[-6,1,0],[-7,1,0],54,48],
[14.5,17,[13,2,9],[11,4,12],[7,1.5,0],[7,1,0],52,52],
[17,22,[-13,8,16],[3,11,26],[-4,0,0],[-1,-3,0],55,55],
[22,26,[12,3,11],[9,6,17],[1,-.5,0],[2,-1,0],54,54],
[26,31,[2,-6,27],[-2,4,29],[0,-2,0],[0,-2,0],54,54],
[31,34.5,[-7,2.8,1.2],[-5.5,2.3,.6],[0,1,0],[0,1,0],60,54,1],
[34.5,38,[3,-7,21],[-3,-3,23],[0,-1,0],[0,0,0],52,52],
[38,41,[5,2.5,6],[2,2,7],[0,1.4,0],[0,1.4,0],46,46,1],
[41,44,[17,6,12],[10,16,38],[9,1,0],[0,-5,0],48,58]];
const a=new T.Vector3(),b=new T.Vector3();
export function cinema(C,t,now,man,shake){
 const s=shots.find(s=>t<s[1])||shots.at(-1),k=(t-s[0])/(s[1]-s[0]),e=k*k*(3-2*k)*.7+k*.3;
 C.position.fromArray(s[2]).lerp(b.fromArray(s[3]),e);a.fromArray(s[4]).lerp(b.fromArray(s[5]),e);
 if(s[8]){C.position.add(man.position);a.add(man.position)}
 C.position.x+=Math.sin(now*.9)*.1+(Math.random()-.5)*shake;C.position.y+=Math.sin(now*1.3)*.07+(Math.random()-.5)*shake;
 C.fov=s[6]+(s[7]-s[6])*e;C.updateProjectionMatrix();C.lookAt(a)}
