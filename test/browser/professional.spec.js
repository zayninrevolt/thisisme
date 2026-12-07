import { test, expect } from '@playwright/test';
for(const width of [320,390,768,1440]) test(`professional identity remains in About at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('https://**/*',r=>r.fulfill({contentType:r.request().resourceType()==='script'?'application/javascript':'text/plain',body:r.request().url().includes('decapi.me')?'zaynonfire is offline':''}));
 await page.goto('/');await page.locator('#startBtn').click();await page.getByRole('menuitem',{name:'About ZayninRevolt…'}).click();
 await expect(page.locator('#aboutDialog')).toContainText('gas building surveyor specialising in renewable technology');
 await expect(page.locator('#win a').filter({hasText:'LinkedIn'})).toHaveAttribute('href','https://uk.linkedin.com/in/richard-chamberlain-577043230');
 await page.getByRole('button',{name:'OK',exact:true}).click();await expect(page.locator('#startBtn')).toBeFocused();
});
