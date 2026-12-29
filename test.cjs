const fs=require("fs"), vm=require("vm"), assert=require("node:assert/strict");
const html=fs.readFileSync('index.html','utf8'), scripts=[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]);scripts.forEach(s=>new vm.Script(s));
const test = () => {
let s=start("original"); const {obstacles:OBSTACLES}=courseById("original");
function move(axis,d,target){let i=[0,0,0,0];i[axis]=d;for(let n=0;n<1000 && Math.abs(s.p[axis]-target)>.05;n++){if(s.complete)break;let remaining=Math.abs(s.p[axis]-target);s=advance(s,i,Math.min(.05,remaining/3.2));}return s;}
function goto(axis,target){return move(axis,Math.sign(target-s.p[axis]),target)}
goto(2,-4); assert.equal(s.gate,1); goto(2,1.4); assert(s.p[2]<-1.55); assert(s.hits>0);
goto(3,2.15);goto(2,1.4);assert.equal(s.gate,2);
goto(1,3.5);goto(0,3.2);goto(2,3.2);assert.equal(s.gate,3);
goto(3,-2.15);goto(0,-2.7);goto(2,5.3);assert.equal(s.gate,4);
goto(0,0);goto(2,7);goto(3,0);goto(1,1.5);assert.equal(s.gate,5);assert(s.complete);
assert(sliceRadius(OBSTACLES[2],0)>1.6);assert.equal(sliceRadius(OBSTACLES[2],2),0);
assert(collision([0,1.5,-1,0],OBSTACLES[0]));assert(!collision([0,1.5,-1,2.15],OBSTACLES[0]));
console.log("PASS: 5 checkpoints, W wall collision + bypass, 4-ball cross section and W collision",s);
};
vm.runInNewContext(scripts[0]+"\n("+test.toString()+")()",{assert,console});
const coursesTest=()=>{
 const go=(s,axis,target)=>{
  for(let i=0;i<2000&&!s.complete&&Math.abs(s.p[axis]-target)>.001;i++){
   const v=[0,0,0,0];v[axis]=Math.sign(target-s.p[axis]);s=advance(s,v,Math.min(.05,Math.abs(target-s.p[axis])/3.2));
  }
  return s;
 };
 const paths={
  xyz:[[2,-4],[0,2.8],[2,-1],[1,3.4],[2,2]],
  wall:[[2,-4],[3,2.15],[2,2],[2,5],[3,0]],
  sphere:[[2,-3.8],[3,-2.15],[2,0],[2,4],[3,0]]
 };
 for(const [id,path] of Object.entries(paths)){
  let s=start(id);for(const [a,t] of path)s=go(s,a,t);
  assert(s.complete,id+" finish");assert.equal(s.gate,courseById(id).goals.length);assert.equal(s.hits,0);
 }
 const wall=ORIGINAL_OBSTACLES[0], sphere=courseById("sphere").obstacles[0];
 assert.equal(sliceBox(wall,1),false);
 assert.equal(forwardBand([0,1.5,-4,1],wall).blocked,true);
 assert.equal(forwardBand([0,1.5,-4,1.15],wall).blocked,false);
 assert.equal(forwardBand([0,1.5,-4,-1.15],wall).blocked,false);
 assert.equal(forwardBand([0,1.5,2,0],wall),null);
 assert.equal(sliceRadius(sphere,1.7),0);
 assert.equal(forwardBand([0,1.5,-4,1.7],sphere).blocked,true);
 assert.equal(forwardBand([0,1.5,-4,1.9],sphere).blocked,false);
 // Independent closest-Z collision check across varied XYZ/W.
 let checked=0;
 for(const o of ORIGINAL_OBSTACLES)for(const x of [-4,-2,0,2,4])for(const y of [.35,1.5,3.4,5])for(const z of [-7,-1,2,5,8])for(const w of [-3,-2.15,-1.15,-1,0,1,1.15,2.15,3]){
  const p=[x,y,z,w], near=o.kind==="box"?(o.min[2]+o.max[2])/2:o.p[2];
  const at=[x,y,clamp(near,z,8),w];
  assert.equal(Boolean(forwardBand(p,o)?.blocked),collision(at,o),JSON.stringify({p,o}));
  checked++;
 }
 assert.equal(start().course,"xyz");
 assert.equal(courseById("original").goals.length,5);
 console.log("PASS XYZ, wall and 4D sphere courses without contacts; "+checked+" forward-band collision comparisons");
};
vm.runInNewContext(scripts[0]+"\n("+coursesTest.toString()+")()",{assert,console});
