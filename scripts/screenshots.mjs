import {chromium} from '@playwright/test';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1600,height:1100},deviceScaleFactor:1});
await page.goto(process.env.COURSE_URL||'http://127.0.0.1:8080');
await page.screenshot({path:'docs/screenshot.png',fullPage:true,animations:'disabled'});
await page.setViewportSize({width:390,height:844});
await page.screenshot({path:'docs/mobile.png',fullPage:true,animations:'disabled'});
await browser.close();
console.log('Saved desktop and mobile screenshots.');
