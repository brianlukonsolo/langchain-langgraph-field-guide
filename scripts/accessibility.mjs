import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const browser=await chromium.launch();
const context=await browser.newContext();
const page=await context.newPage();
let failures=0;
const base=(process.env.COURSE_URL||'http://127.0.0.1:8080').replace(/\/?$/, '/');
for(const theme of ['light','paper','dark']){
  for(const route of ['overview','curriculum','lesson/systems','architecture','labs','sources']){
    await page.goto(new URL('#'+route,base).href);
    await page.getByRole('combobox',{name:'Colour theme'}).selectOption(theme);
    const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
    failures+=result.violations.length;
    console.log(JSON.stringify({theme,route,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}));
  }
}
await browser.close();process.exitCode=failures?1:0;
