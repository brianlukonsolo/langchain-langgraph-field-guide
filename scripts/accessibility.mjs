import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const browser=await chromium.launch();
const context=await browser.newContext();
const page=await context.newPage();
let failures=0;
for(const route of ['overview','curriculum','lesson/systems','architecture','labs','sources']){
  await page.goto((process.env.COURSE_URL||'http://127.0.0.1:8080')+'/#'+route);
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  failures+=result.violations.length;
  console.log(JSON.stringify({route,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}));
}
await page.goto((process.env.COURSE_URL||'http://127.0.0.1:8080')+'/architecture.svg');
await page.setViewportSize({width:1600,height:1320});
await page.screenshot({path:'docs/architecture-preview.png',fullPage:true});
await browser.close();process.exitCode=failures?1:0;
