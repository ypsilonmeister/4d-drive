const {chromium}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try {
  for(const viewport of [{width:390,height:844},{width:320,height:568},{width:1366,height:768}]){
   const page=await browser.newPage({viewport,hasTouch:viewport.width<700,isMobile:viewport.width<700});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('file://'+process.cwd()+'/index.html');
   assert.equal(await page.evaluate(()=>state.course),'xyz');
   assert.equal(await page.locator('#mission').textContent(),'CHECKPOINT 1 / 3');
   assert.equal(await page.locator('#routeInfo').isVisible(),false);
   // Exercise real input + default learning route.
   if(viewport.width>700){await page.keyboard.down('w');await page.waitForTimeout(1000);await page.keyboard.up('w');assert(await page.evaluate(()=>state.gate>=1))}
   const finish=async(path)=>page.evaluate(path=>{
    for(const [a,target] of path){
     for(let i=0;i<1500&&!state.complete&&Math.abs(state.p[a]-target)>.001;i++){
      const v=[0,0,0,0];v[a]=Math.sign(target-state.p[a]);state=advance(state,v,Math.min(.05,Math.abs(state.p[a]-target)/3.2));
     }
    }
    clearInput();update();return {complete:state.complete,gate:state.gate,hits:state.hits};
   },path);
   const s=await finish([[2,-4],[0,2.8],[2,-1],[1,3.4],[2,2]]);assert(s.complete);assert.equal(s.hits,0);
   assert(await page.locator('#finish').isVisible());
   assert.match(await page.locator('#finishCourse').textContent(),/1 \/ 4/);
   await page.locator('#nextCourse').click();
   assert.equal(await page.evaluate(()=>state.course),'wall');
   assert.equal(await page.locator('#mission').textContent(),'CHECKPOINT 1 / 4');
   assert.match(await page.locator('#routeState').textContent(),/このWでは接触/);
   // Check the difference between disappearance and finite-size clearance.
   await page.evaluate(()=>{state.p=[0,1.5,-4,1];update()});
   assert.equal(await page.evaluate(()=>sliceBox(OBSTACLES[0],state.p[3])),false);
   assert.match(await page.locator('#routeState').textContent(),/このWでは接触/);
   await page.evaluate(()=>{state.p[3]=1.15;update()});
   assert.match(await page.locator('#routeState').textContent(),/通過可能/);
   await page.locator('#reset').click();
   assert.equal(await page.evaluate(()=>state.course),'wall');
   assert.equal(await page.evaluate(()=>state.gate),0);
   const layout=await page.evaluate(()=>({pageWidth:document.documentElement.scrollWidth,canvas:el("view").getBoundingClientRect().toJSON(), controls:document.querySelector(".controls").getBoundingClientRect().toJSON(),nav:el("courseNav").getBoundingClientRect().toJSON()}));
   assert(layout.pageWidth<=viewport.width+1);
   assert(layout.canvas.height>=240);
   assert(layout.controls.width>200);assert(layout.nav.width>200);
   const w=await finish([[2,-4],[3,2.15],[2,2],[2,5],[3,0]]);assert(w.complete);assert.equal(w.hits,0);
   await page.locator('#nextCourse').click();
   assert.equal(await page.evaluate(()=>state.course),'sphere');
   assert.match(await page.locator('#sliceInfo').textContent(),/1\.65/);
   await page.evaluate(()=>{state.p[3]=1.7;update()});
   assert.match(await page.locator('#sliceInfo').textContent(),/0\.00/);
   assert.match(await page.locator('#routeState').textContent(),/このWでは接触/);
   await page.locator('#reset').click();
   const b=await finish([[2,-3.8],[3,-2.15],[2,0],[2,4],[3,0]]);assert(b.complete);assert.equal(b.hits,0);
   await page.locator('#nextCourse').click();assert.equal(await page.evaluate(()=>state.course),'original');
   const o=await finish([[2,-4],[3,2.15],[2,1.4],[1,3.5],[0,3.2],[2,3.2],[3,-2.15],[0,-2.7],[2,5.3],[0,0],[2,7],[3,0],[1,1.5]]);
   assert(o.complete);assert.equal(await page.locator('#nextCourse').isVisible(),false);
   assert.match(await page.locator('#finishCourse').textContent(),/4 \/ 4/);
   await page.reload();assert.equal(await page.locator('#courseNav .done-mark').count(),4);
   await page.locator('[data-course=wall]').click();assert.equal(await page.evaluate(()=>state.course),'wall');
   assert.deepEqual(errors,[]);
   console.log('PASS all 4 courses, contact margin, navigation, save+reload, camera/controls layout',viewport, 'canvas',layout.canvas.height,'controls bottom',layout.controls.bottom);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
