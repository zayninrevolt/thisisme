import { expect, test } from '@playwright/test';
const tools=[['Heat loss survey','https://heatloss.justzayn.com/'],['Pipe sizing','/pipe/'],['Cylinder sizing','/cylinder/'],['QR generator','/qr-generator/']];
test.beforeEach(async({page})=>{
 await page.route('https://gc.zgo.at/**',r=>r.fulfill({contentType:'application/javascript',body:''}));
 await page.route('https://decapi.me/**',r=>r.fulfill({contentType:'text/plain',body:'zaynonfire is offline'}));
 await page.emulateMedia({reducedMotion:'reduce'});
});
for(const [width,height] of [[320,568],[390,844],[430,932],[768,1024],[844,390],[1280,1000],[1440,1000]]) {
 test(`restored homepage and all app links fit at ${width}x${height}`,async({page},testInfo)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.setViewportSize({width,height});await page.goto('/');
  await expect(page.locator('#win')).toBeVisible();await expect(page.locator('#boot')).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('img').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
  for(const [label,href] of tools){
   const a=page.locator('#tools').getByRole('link',{name:label,exact:true});
   await expect(a).toHaveAttribute('href',href);await a.scrollIntoViewIfNeeded();await a.click({trial:true});
   const r=await a.boundingBox(),bar=await page.locator('.taskbar').boundingBox();expect(r.y+r.height).toBeLessThanOrEqual(bar.y);
  }
  await page.locator('#win .window-body').evaluate(el=>el.scrollTop=0);
  if(width===390||width===1280) await page.screenshot({path:testInfo.outputPath(`retro-${width}.png`),animations:'disabled'});
  expect(errors).toEqual([]);
 });
}
for (const [width,height] of [[320,568],[390,844],[430,932],[844,390]]) {
 test(`shortcut icons and labels align in one swipe row at ${width}x${height}`,async({browser})=>{
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try {
   const page=await context.newPage();
   await page.route('https://gc.zgo.at/**',r=>r.fulfill({contentType:'application/javascript',body:''}));
   await page.route('https://decapi.me/**',r=>r.fulfill({contentType:'text/plain',body:'zaynonfire is offline'}));
   for (const route of ['/','/desktop/']) {
    await page.goto(route);
    await expect(page.locator('#boot')).toBeHidden();
    const shortcuts=page.locator('.icons .icon-link');
    await expect(shortcuts.getByText('DokkaDoki',{exact:true})).toBeVisible();
    const positions=await shortcuts.evaluateAll(items=>items.map(item=>({
     label:item.querySelector('.icon span').textContent,
     imageTop:item.querySelector('.icon img').getBoundingClientRect().top,
     labelTop:item.querySelector('.icon span').getBoundingClientRect().top
    })));
    const [first]=positions;
    expect(positions.filter(item=>item.imageTop!==first.imageTop||item.labelTop!==first.labelTop),route).toEqual([]);
    for (const shortcut of await shortcuts.all()) await shortcut.click({trial:true,timeout:3000});
   }
  } finally { await context.close(); }
 });
}
test('homepage windows, keyboard Start menu and game remain interactive',async({page})=>{
 await page.goto('/');await page.locator('#msIconLink').click();await expect(page.locator('#msWin')).toBeFocused();await expect(page.locator('#msGrid .ms-cell')).toHaveCount(81);
 await page.keyboard.press('Escape');await expect(page.locator('#msWin')).toBeHidden();
 await page.locator('#startBtn').click();await page.keyboard.press('Enter');await expect(page.locator('#aboutDialog')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.locator('#aboutDialog')).toBeHidden();
});
test('all app shortcuts open their destination pages in a new tab',async({page})=>{
 await page.route('https://heatloss.justzayn.com/**',r=>r.fulfill({contentType:'text/html',body:'<h1>Heat loss destination fixture</h1>'}));
 await page.goto('/');
 for(const [label,href] of tools){
  const popupPromise=page.waitForEvent('popup');await page.locator('#tools').getByRole('link',{name:label,exact:true}).click();const popup=await popupPromise;await popup.waitForLoadState();
  expect(popup.url()).toBe(new URL(href,page.url()).href);
  if(!href.startsWith('https:')) await expect(popup.getByRole('heading',{level:1})).toBeVisible();
  await popup.close();
 }
});
test('restored homepage, desktop alias and simple links retain apps without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:568}});const page=await context.newPage();
 for(const route of ['/','/desktop/','/links/']){
  await page.goto(route);for(const [label,href] of tools){const a=page.locator(route==='/links/'?'nav[aria-label="Web apps"]':'#tools').getByRole('link',{name:label,exact:true});await expect(a).toHaveAttribute('href',href);await a.click({trial:true});}
 }
 await context.close();
});
