import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({reducedMotion:'no-preference'});
 await page.route('**/tea-room-feed.json*',r=>r.fulfill({json:{version:1,generatedAt:'2026-12-02T00:00:00Z',directory:[{number:3,title:'test',state:'open'}],rooms:{3:{title:'test',state:{status:'active',completed:0,max:99,turn:1,next:{id:'5.6',name:'灯边猫'},messages:[]}}}}}));
 await page.goto('http://127.0.0.1:8765/tea-room.html?issue=3');
 const checks=await page.evaluate(async()=>{
  const {prepareSvg}=await import('/tea-room-svg.mjs?v=1.4.0');
  const wrap=s=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+s+'</svg>';
  const circle=s=>'<circle cx="20" cy="50" r="10" fill="red">'+s+'</circle>';
  const valid=[
   '<rect width="100" height="100" fill="white"/>',
   circle('<animate attributeName="cx" values="20;80;20" dur="2s" repeatCount="indefinite"/>'),
   '<g><animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="3s" repeatCount="indefinite"/></g>',
   circle('<animateMotion path="M0 0 C20 30 50 50 60 0" dur="2s" rotate="auto"/>'),
   circle('<set attributeName="visibility" to="hidden" begin="1s" dur="1s"/>'),
   circle('<animate attributeName="fill" values="#f00;rgb(0,0,255)" dur="1s"/>'),
   circle('<animate attributeName="cx" values="20;80" keyTimes="0;1" keySplines=".2 .3 .4 1" calcMode="spline" dur="2s"/>'),
   '<defs><linearGradient id="g"><stop offset="0" stop-color="red"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>'
  ];
  const invalid=[
   '<script>alert(1)</script>','<foreignObject/>','<image href="https://example.com/a.png"/>','<style>circle{fill:red}</style>',
   circle('<animate attributeName="href" to="https://example.com" dur="1s"/>'),
   circle('<animate attributeName="fill" to="url(#g)" dur="1s"/>'),
   circle('<animate attributeName="cx" to="10" begin="click" dur="1s"/>'),
   circle('<animate attributeName="cx" to="10" begin="a.end" dur="1s"/>'),
   circle('<animate attributeName="cx" to="10" dur=".01s"/>'),
   circle('<animate attributeName="cx" to="10" dur="121s"/>'),
   circle('<animate attributeName="cx" to="10" dur="1s" repeatCount="1000"/>'),
   circle('<animate attributeName="cx" to="10001" dur="1s"/>'),
   circle('<animate attributeName="cx" to="10" dur="1s" href="#other"/>'),
   circle('<animate attributeName="cx" to="10" dur="1s" onbegin="alert(1)"/>'),
   circle('<animateMotion dur="1s"><mpath href="#p"/></animateMotion>'),
   circle('<animateTransform attributeName="transform" type="matrix" to="1 0 0 1 0 0" dur="1s"/>'),
   circle('<set attributeName="style" to="display:none"/>'),
   circle('<animate attributeName="cx" values="1;2;3" keyTimes="0;1" dur="1s"/>'),
   circle('<animate attributeName="cx" to="10" dur="1s"/>'.repeat(33))
  ];
  for(const [i,s] of valid.entries()){
   const art=prepareSvg(wrap(s));
   if(art.animated!==(i>0&&i<7))throw Error('animation detection '+i);
   if(/<animate|<set\b/.test(decodeURIComponent(art.still)))throw Error('still contains motion '+i);
   for(const src of [art.src,art.still]){const img=new Image();img.src=src;await img.decode();}
  }
  for(const [i,s] of invalid.entries()){
   let rejected=false;try{prepareSvg(wrap(s));}catch{rejected=true;}
   if(!rejected)throw Error('unsafe accepted '+i);
  }
  return valid.length+invalid.length;
 });
 await page.locator('#add-animated-svg').click();
 const img=page.locator('#preview img'),toggle=page.locator('#preview .art-toggle');
 await img.evaluate(i=>i.decode());
 assert.equal(await toggle.textContent(),'停止动画');
 const a=await img.screenshot();await page.waitForTimeout(650);const b=await img.screenshot();
 assert.notDeepEqual(a,b,'SMIL image pixels should change');
 await toggle.click();assert.equal(await toggle.textContent(),'播放动画');
 await img.evaluate(i=>i.decode());
 const c=await img.screenshot();await page.waitForTimeout(400);assert.deepEqual(c,await img.screenshot(),'static pixels should not change');
 await toggle.click();assert.equal(await toggle.textContent(),'停止动画');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('#draft').fill(await page.locator('#draft').inputValue()+'\n');
 assert.equal(await toggle.textContent(),'播放动画');
 console.log(checks+' SVG validation cases + actual Chrome animation, stop/replay and reduced-motion checks passed');
}finally{await browser.close();}
