const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});for(const viewport of [{width:390,height:844},{width:1366,height:768},{width:320,height:568}]){
const page=await browser.newPage({viewport,hasTouch:viewport.width<700,isMobile:viewport.width<700});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+process.cwd()+'/index.html');await page.waitForTimeout(250);await page.locator('[data-course=original]').click();assert.equal(await page.locator('#goalTitle').textContent(),'離陸ゲート');const initial=await page.evaluate(()=>({width:document.documentElement.scrollWidth, canvas:document.querySelector('canvas').getBoundingClientRect().toJSON(),pos:state.p.slice()}));assert(initial.width<=viewport.width+1,JSON.stringify(initial));assert(initial.canvas.height>=240);

const saved=await page.evaluate(()=>({camera:{...camera},p:state.p.slice(),gate:state.gate,project:project([2,1,3])}));
const canvas=page.locator('#view'),bounds=await canvas.boundingBox(),mx=bounds.x+bounds.width*.55,my=bounds.y+bounds.height*.58;
if(viewport.width===390){
  const cdp=await page.context().newCDPSession(page);
  const touch=async(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  await touch('touchStart',[{x:mx,y:my,id:1}]);await touch('touchMove',[{x:mx+45,y:my+20,id:1}]);await touch('touchEnd',[]);
  assert.notEqual(await page.evaluate(()=>camera.yaw),saved.camera.yaw);
  const before=await page.evaluate(()=>({...camera}));
  await touch('touchStart',[{x:mx-25,y:my-10,id:1},{x:mx+25,y:my+10,id:2}]);
  await touch('touchMove',[{x:mx-40,y:my+4,id:1},{x:mx+60,y:my+29,id:2}]);await touch('touchEnd',[]);
  assert(await page.evaluate(()=>camera.zoom)>before.zoom+.15);
  assert(Math.abs(await page.evaluate(()=>camera.panX)-before.panX)>1||Math.abs(await page.evaluate(()=>camera.panY)-before.panY)>1);
}
if(viewport.width===1366){
  await page.mouse.move(mx,my);await page.mouse.down();await page.mouse.move(mx+60,my+25,{steps:4});await page.mouse.up();
  assert.notEqual(await page.evaluate(()=>camera.yaw),saved.camera.yaw);
  assert.notEqual(await page.evaluate(()=>camera.pitch),saved.camera.pitch);
  const before=await page.evaluate(()=>({...camera}));
  await page.mouse.move(mx,my);await page.mouse.wheel(0,-250);await page.waitForTimeout(150);assert(await page.evaluate(()=>camera.zoom)>before.zoom);
  const pan=await page.evaluate(()=>[camera.panX,camera.panY]);await page.keyboard.down('Shift');await page.mouse.move(mx,my);await page.mouse.down();await page.mouse.move(mx+50,my+35,{steps:3});await page.mouse.up();await page.keyboard.up('Shift');
  assert(Math.abs((await page.evaluate(()=>camera.panX))-pan[0]-50)<1);
  assert(Math.abs((await page.evaluate(()=>camera.panY))-pan[1]-35)<1);
}
await page.locator('[data-camera=zoomIn]').click();assert(await page.evaluate(()=>camera.zoom)>1);
await page.locator('[data-camera=left]').click();assert.notDeepEqual(await page.evaluate(()=>project([2,1,3])),saved.project);
assert.deepEqual(await page.evaluate(()=>state.p.slice()),saved.p);assert.equal(await page.evaluate(()=>state.gate),saved.gate);
await page.locator('#cameraReset').click();assert.deepEqual(await page.evaluate(()=>({...camera})),saved.camera);assert.deepEqual(await page.evaluate(()=>project([2,1,3])),saved.project);

if(viewport.width===390){const forward=page.locator('button[data-axis="2"][data-dir="1"]');await forward.scrollIntoViewIfNeeded();const rect=await forward.boundingBox();const cdp=await page.context().newCDPSession(page);const touch=async (b,ms)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});await page.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};await touch(rect,1250);assert(await page.evaluate(()=>state.gate>=1));const w=page.locator('button[data-axis="3"][data-dir="1"]'),wr=await w.boundingBox();await touch(wr,650);assert(await page.evaluate(()=>state.p[3]>1));assert(await page.evaluate(()=>!sliceBox(OBSTACLES[0],state.p[3])));await page.locator('#ghostToggle').click();assert.equal(await page.locator('#ghostToggle').getAttribute('aria-pressed'),'false');await page.locator('#reset').click();assert.equal(await page.evaluate(()=>state.p[3]),0);}
if(viewport.width===1366){await page.keyboard.down('w');await page.waitForTimeout(1100);await page.keyboard.up('w');assert(await page.evaluate(()=>state.gate>=1));await page.keyboard.down('e');await page.waitForTimeout(700);await page.keyboard.up('e');assert(await page.evaluate(()=>state.p[3]>1));}
assert.deepEqual(errors,[]);console.log('PASS camera + flight',viewport,initial.canvas.width,initial.canvas.height,'no JS errors');await page.close()}
await browser.close()})().catch(e=>{console.error(e);process.exitCode=1});