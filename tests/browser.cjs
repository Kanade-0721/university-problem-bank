// Optional offline smoke test using Playwright and an installed Edge browser.
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({channel:'msedge',headless:true});
  try {
    const page = await browser.newPage({offline:true,viewport:{width:1366,height:900}});
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => { console.log(e); errors.push(e.message) });
    page.on('requestfailed',r=>errors.push(r.url().slice(0,120)));
    await page.goto(pathToFileURL('university_problem_bank.html').href);
    const list = page.locator('#questionList');
    const first = list.locator('article').first();
    const click = css => page.locator(css).click();
    const shot = name => process.env.BANK_SCREENSHOTS ? page.screenshot({path:'tmp/'+name+'.png'}) : null;
    await shot('desktop');
    console.log(await page.locator('#resultCountText').innerText());
    await page.selectOption('#pageSizeSelect','all');
    const total = await page.evaluate(()=>getActiveCourse().questions.length);
    assert.equal(await list.locator('article').count(),total);
    assert.equal(await list.locator('details').count(),total);
    assert.equal(await list.locator('a[href*="#page="][href^="./"]').count(),total);
    assert.equal(await list.locator('.katex-error').count(),0);
    assert.ok(await list.locator('.katex').count()>200);
    await first.locator('[data-choice="0"]').click();
    assert.match(await first.locator('[role=status]').innerText(),/有误/);
    await first.locator('[data-choice="2"]').click();
    assert.match(await first.locator('[role=status]').innerText(),/正确/);
    await first.locator('summary').click();
    await first.locator('[data-action=bookmark]').click();
    await page.selectOption('#originSelect','习题改编');
    assert.equal(await list.locator('article').count(),await page.evaluate(()=>getActiveCourse().questions.filter(q=>q.origin==='习题改编').length));
    await page.selectOption('#originSelect','ALL');
    await click('[data-type="证明题"]');
    await click('[data-filter-unit="L22"]');
    assert.ok((await list.locator('article').count())>=1);
    await click('#btnModePractice');
    assert.match(await page.locator('#practiceStage article').innerText(),/证明题/);
    await click('#btnModeBrowse');
    await click('#btnResetFilters');
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(()=>scrollTo(0,0));
    await shot('mobile');
    console.log('Mobile width',await page.evaluate(()=>document.documentElement.scrollWidth));
    await page.reload();
    assert.equal(await first.locator('[data-action=bookmark]').getAttribute('title'),'取消收藏');
    await page.evaluate(()=>{
      const mechanics=appState.courses.find(c=>c.id.startsWith('theoretical'));
      localStorage.setItem(STORAGE_KEY,JSON.stringify({courses:[mechanics,{id:'sample',name:'测试课程',units:[],questions:[]}],activeCourseId:mechanics.id,progress:{'test':{note:'保留'}}}));
    });
    await page.reload();
    assert.equal(await page.locator('#courseSelect option').count(),3);
    assert.equal(await page.evaluate(()=>appState.progress.test.note),'保留');
    assert.match(await page.locator('#resultCountText').innerText(),/111/);
    await page.selectOption('#courseSelect','discrete-math-pku-l05-l22');
    assert.equal(await page.evaluate(()=>getActiveCourse().questions.length),total);
    assert.deepEqual(errors,[]);
    console.log('Offline browser checks passed');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1});
