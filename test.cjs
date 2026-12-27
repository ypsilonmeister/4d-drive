const fs=require("fs"), vm=require("vm"), assert=require("node:assert/strict");
const html=fs.readFileSync('index.html','utf8'), scripts=[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]);scripts.forEach(s=>new vm.Script(s));
const test = () => {
let s=start();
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
