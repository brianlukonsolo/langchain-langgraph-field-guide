import {test,expect} from '@playwright/test';
import {lessons} from '../../src/course.js';
import {sources} from '../../src/sources.js';

test('bright default and theme choices persist across reloads', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  const picker=page.getByRole('combobox',{name:'Colour theme'});
  await expect(picker).toHaveValue('light');
  for(const theme of ['paper','dark','light']) {
    await picker.selectOption(theme);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    await expect(picker).toHaveValue(theme);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.evaluate(()=>localStorage.setItem('bl-field-guide-theme','invalid'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('overview loads without errors and fits the viewport',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Build agents. Understand the system.'})).toBeVisible();
  await page.getByRole('link',{name:'Start the field guide'}).click();
  await expect(page.getByRole('heading',{name:'What an enterprise agent actually is'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('search covers course content and handles no results',async({page})=>{
  await page.goto('/#curriculum');
  await expect(page.locator('.lesson-row')).toHaveCount(24);
  await page.getByRole('searchbox').fill('idempotent');
  await expect(page.locator('.lesson-row')).not.toHaveCount(0);
  await page.getByRole('searchbox').fill('xyz-no-such-topic');
  await expect(page.getByRole('heading',{name:'No matching lessons'})).toBeVisible();
});

test('terminal copy preserves executable source',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/#lesson/state');
  await page.getByRole('button',{name:'Copy code from state.py'}).click();
  await expect(page.locator('.terminal .copy')).toHaveText('Copied ✓');
  const copied=await page.evaluate(()=>navigator.clipboard.readText());
  // Windows clipboard normalises line endings; Python accepts either form.
  expect(copied.replace(/\r\n/g,'\n')).toBe(lessons.find(l=>l.slug==='state').code);
});

test('quiz feedback, solution, and progress persist across reload',async({page})=>{
  await page.goto('/#lesson/systems');
  await page.getByRole('button',{name:'B The model, based on its confidence'}).click();
  await expect(page.locator('.quiz-feedback')).toContainText('Try again.');
  await page.getByRole('button',{name:'A The application using verified identity and policy'}).click();
  await expect(page.locator('.quiz-feedback')).toContainText('Correct.');
  await page.locator('summary').click();
  await expect(page.locator('details')).toHaveAttribute('open','');
  await page.getByRole('button',{name:'Mark lesson complete'}).click();
  await page.reload();
  await expect(page.locator('#complete')).toContainText('Completed');
  await expect(page.locator('.quiz-feedback')).toContainText('Correct.');
  await page.locator('#complete').click();
  await expect(page.locator('#complete')).toContainText('Mark lesson complete');
});

test('architecture simulates approval, rejection and missing evidence',async({page})=>{
  await page.goto('/#architecture');
  await expect(page.locator('#sim-approve')).toBeDisabled();
  await page.getByRole('button',{name:'Start trace'}).click();
  await expect(page.locator('#sim-outcome')).toContainText('PAUSED');
  await page.getByRole('button',{name:'Approve ✓',exact:true}).click();
  await expect(page.locator('#sim-outcome')).toContainText('COMPLETED');
  await expect(page.locator('#sim-approve')).toBeDisabled();
  await page.getByRole('button',{name:'Start trace'}).click();
  await page.getByRole('button',{name:'Reject ×',exact:true}).click();
  await expect(page.locator('#sim-outcome')).toContainText('REJECTED');
  await page.getByRole('checkbox').uncheck();
  await page.getByRole('button',{name:'Start trace'}).click();
  await expect(page.locator('#sim-outcome')).toContainText('ESCALATED');
  await expect(page.locator('#sim-outcome')).toContainText('effects: 0');
  const download=await page.request.get('/architecture.svg');
  expect(download.ok()).toBe(true);
  expect(await download.text()).toContain('Enterprise AI agents');
});

test('all lesson routes render exercises, knowledge checks and sources',async({page})=>{
  for(const lesson of lessons){
    await page.goto('/#lesson/'+lesson.slug);
    await expect(page.getByRole('heading',{name:lesson.title,exact:true})).toBeVisible();
    await expect(page.locator('.exercise')).toBeVisible();
    await expect(page.locator('.quiz-option')).toHaveCount(3);
    expect(await page.locator('pre code').textContent()).toBe(lesson.code);
    await expect(page.locator('.lesson-sources a').first()).toHaveAttribute('href',/^https:\/\//);
  }
});

test('mobile menu and source register work',async({page,isMobile})=>{
  await page.goto('/');
  if(isMobile){await page.getByRole('button',{name:'Toggle course navigation'}).click();await expect(page.locator('#menu')).toHaveAttribute('aria-expanded','true');}
  await page.locator('[data-nav="sources"]').click();
  await expect(page.getByRole('heading',{name:'Primary sources. Explicit assumptions.'})).toBeVisible();
  await expect(page.locator('.source-list a')).toHaveCount(sources.length);
  expect((await page.request.get('/source-register.md')).ok()).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
