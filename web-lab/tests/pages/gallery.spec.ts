import { test, expect } from '@playwright/test';
import type { PublicCatalog, PublicDetail } from '../../pages/types';
import type { Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { featuredDemos } from '../../pages/curriculum';
import { readingNotes } from '../../pages/reading-notes';
import { fieldNotes } from '../../pages/field-notes';

async function screenshot(page: Page, name: string) {
  await page.evaluate(() => document.querySelectorAll('img').forEach(image => { image.loading = 'eager'; }));
  await expect.poll(() => page.evaluate(() => [...document.images].every(image => image.complete && image.naturalWidth > 0))).toBe(true);
  await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())));
  await page.screenshot({ path: `test-results/pages-${name}.png`, fullPage: true });
}

test('static project-site paths, chapter guide, search, gallery and image provenance work', async ({ page }) => {
  const errors: string[] = [], failed: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failed.push(response.url()); });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /PMTK3 实验与图示/ })).toBeVisible();
  await expect(page.locator('#chapters a')).toHaveCount(28);
  await page.locator('#river-sd').press('End');
  await expect(page.locator('#river-position')).toContainText('10.4 m');
  await expect(page.locator('.roadmap-svg .rm-node')).toHaveCount(28);
  await expect(page.locator('.demo-card')).toHaveCount(24);
  const catalog = await (await page.request.get('./catalog.json')).json() as PublicCatalog;
  expect(catalog.stats.runnable).toBe(563);
  expect(catalog.stats.reproductions).toBe(52);
  expect(catalog.stats.mapped).toBe(220);
  expect(catalog.chapters).toHaveLength(25);
  const notes = [...featuredDemos, ...readingNotes];
  expect(new Set(notes.map(n => n.id)).size).toBe(notes.length);
  expect(notes.length).toBeGreaterThanOrEqual(0.6 * catalog.stats.mapped);
  for (const note of notes) {
    const entry = catalog.entries.find(e => e.id === note.id);
    expect(entry?.chapters, note.id).toContain(note.chapter);
    expect(entry?.imageCount, note.id).toBeGreaterThan(0);
  }
  for (const lesson of Object.values(fieldNotes)) {
    if (lesson.figure) expect(catalog.entries.some(e => e.id === lesson.figure![1])).toBeTruthy();
  }
  await page.getByRole('button', { name: '贝叶斯推断主线' }).click();
  await expect(page.locator('.roadmap-svg .rm-node.is-in-track')).toHaveCount(9);
  await page.getByRole('button', { name: '全景体系' }).click();
  await screenshot(page, 'home');
  await page.locator('.skip').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.getByRole('button', { name: '下一页' }).click();
  await expect(page.locator('#pagination')).toContainText('第 2 /');
  await page.locator('#mode').selectOption('helper');
  await expect(page.locator('.demo-card')).toHaveCount(7);
  await page.locator('#mode').selectOption('reproduction');
  await expect(page.locator('#result-count')).toHaveText('52 个案例');
  await page.locator('#chapters a[href="#/chapter/6"]').click();
  await page.getByRole('searchbox').fill('linregPolyVsRegDemo');
  await expect(page.locator('.demo-card')).toHaveCount(1);
  await page.locator('#chapters a[href="#/chapter/12"]').click();
  await expect(page.getByRole('heading', { name: '潜在线性模型', exact: true })).toBeVisible();
  await expect(page.locator('.formula-box [role="math"]')).toContainText('Uᵣ');
  await expect(page.locator('.ilab-card')).toBeVisible();
  await expect(page.locator('.featured-card')).toHaveCount(2);
  await expect(page.locator('.demo-card')).toHaveCount(14);
  await page.getByRole('searchbox', { name: '搜索实验' }).fill('svdImageDemo');
  await expect(page.locator('.demo-card')).toHaveCount(1);
  await page.locator('.card-image').click();
  await expect(page.locator('.repro-notes')).toContainText('独立 TypeScript');
  await expect(page.locator('.code-panel')).toBeVisible();
  await expect(page.locator('.detail-workbench')).toHaveClass(/is-split/);
  await expect(page.locator('.figure-grid img').first()).toBeVisible();
  await expect.poll(() => page.locator('.figure-grid img').first().evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await screenshot(page, 'reproduction');
  await page.getByRole('button', { name: '仅看大图' }).click();
  await expect(page.locator('#detail-workbench')).not.toHaveClass(/is-split/);
  await page.getByRole('button', { name: '图码对照' }).click();
  await expect(page.locator('#detail-workbench')).toHaveClass(/is-split/);
  await page.locator('.figure-grid figure a').first().click();
  await expect(page.locator('#lightbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox')).toBeHidden();
  await page.reload();
  await expect(page.locator('.detail-hero code')).toHaveText('svdImageDemo');
  await page.goto('./#/demo/pcaDemo2d');
  await expect(page.locator('.detail-hero .badge')).toHaveText('原版 · Octave');
  await expect(page.locator('.provenance')).toContainText('实际 Octave 输出');
  await expect(page.locator('.code-panel .code-line.is-plot-line').first()).toBeVisible();
  await expect(page.locator('.figure-grid img').first()).toBeVisible();
  await page.locator('.fig-code-jump').first().click();
  await expect(page.locator('#source-code-body .code-line.is-jump-flash')).toHaveCount(1);
  const nonvisual = catalog.entries.find(entry => entry.kind === 'original' && entry.imageCount === 0)!;
  await page.goto(`./#/demo/${encodeURIComponent(nonvisual.id)}`);
  await expect(page.getByRole('heading', { name: '该实验无图形输出' })).toBeVisible();
  await expect(page.locator('.figure-grid img')).toHaveCount(0);
  await page.goto('./#/chapter/28');
  await expect(page.locator('.ilab-card[data-ilab="deeplearning"]')).toBeVisible();
  await expect(page.locator('.related-section .related-card')).toHaveCount(6);
  await expect(page.locator('.chapter-pager')).toBeVisible();
  await page.goto('./#/symbols');
  await expect(page.getByRole('heading', { name: '数学符号与读法指南' })).toBeVisible();
  await expect(page.locator('.sym-card').first()).toBeVisible();
  await page.goto('./#/highschool');
  await expect(page.getByRole('heading', { name: '从高中函数到概率学习' })).toBeVisible();
  await expect(page.locator('.hs-tab')).toHaveCount(8);
  await page.locator('#hs-prev').click();
  await expect(page.locator('#hs-step-badge')).toContainText('/');
  await page.locator('#hs-toggle-ch').click();
  await expect(page.locator('#hs-board svg')).toBeVisible();
  await page.goto('./#/seminars');
  await expect(page.getByRole('heading', { name: '研究生交互式深度精讲' })).toBeVisible();
  await expect(page.locator('.seminar-card')).toHaveCount(11);
  await page.locator('.seminar-card').first().locator('.sem-continue').first().click();
  await expect(page.locator('.seminar-card').first().locator('.sem-step.is-open')).toHaveCount(2);
  await page.goto('./#/roadmap');
  await expect(page.getByRole('heading', { name: '概率机器学习学习路径' })).toBeVisible();
  await expect(page.locator('.cmp-table')).toHaveCount(3);
  await page.goto('./#/lab');
  await expect(page.locator('.ilab-card')).toHaveCount(20);
  await page.goto('./#/chapter/unmapped');
  await expect(page.getByRole('heading', { name: '未归类实验', exact: true })).toBeVisible();
  await page.getByRole('searchbox').fill('does-not-exist-xyz');
  await expect(page.getByRole('heading', { name: '没有找到匹配的实验' })).toBeVisible();
  expect(errors).toEqual([]); expect(failed).toEqual([]);
});
test('bridge lessons, answer feedback, review and manual reading state survive navigation independently', async ({ page }) => {
  await page.goto('./#/roadmap');
  await page.locator('.rm-node[data-key="9"]').press('Enter');
  await expect(page.locator('.bc-answer')).toContainText('1.000 人/小时');
  await page.locator('.bc-switch button').nth(1).click();
  await expect(page.locator('.bc-answer')).toContainText('0.500');
  await page.locator('[data-scroll="chapter-test"]').click();
  await expect(page).toHaveURL(/#\/chapter\/9$/);
  await page.locator('#toggle-complete').click();
  await page.locator('#question-predict button').first().click();
  await expect(page.locator('.course-feedback.mistake:visible')).toContainText('再想');
  await page.goto('./#/roadmap');
  await page.locator('.review-list a').click();
  await expect(page.locator('#toggle-complete')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#sidebar-progress progress')).toHaveAttribute('value', '0');
  await page.locator('#question-predict button').nth(1).click();
  await page.locator('#question-transfer button').nth(2).click();
  await page.reload();
  await expect(page.locator('.course-score')).toContainText('自测通过');
  await expect(page.locator('#sidebar-progress progress')).toHaveAttribute('value', '1');
  await page.locator('[data-retry]').click();
  await expect(page.locator('#sidebar-progress progress')).toHaveAttribute('value', '0');
  await expect(page.locator('.chapter-pager .is-next')).toHaveAttribute('href', '#/chapter/10');
  await page.goto('./#/chapter/19');
  await page.locator('.chapter-pager .is-next').click();
  await expect(page.locator('.bc-answer')).toContainText('26.0%');
  await page.locator('.bc-controls input').first().press('Home');
  await expect(page.locator('.bc-answer')).toContainText('12.5%');
  await page.goto('./#/chapter/21');
  await page.locator('.chapter-pager .is-next').click();
  await expect(page.locator('.bc-answer')).toContainText('0.798');
  await expect(page.locator('.chapter-pager .is-next')).toHaveAttribute('href', '#/chapter/23');
});

test('interactive references, deep links and checked source anchors work on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/distributions');
  const node = page.locator('[data-node="gamma"]');
  await node.click();
  await expect(node).toHaveAttribute('aria-checked', 'true');
  await page.goto('./#/seminars/kernel-duality');
  await expect(page.locator('#sem-kernel-duality')).toBeInViewport();
  await page.goto('./#/lab/kalman-rts');
  await expect(page.locator('[data-method="kalman-rts"]')).toBeInViewport();
  await page.goto('./#/demo/kalmanTrackingDemo');
  await page.locator('#filter-plot-lines').click();
  const step = page.locator('[data-walk-start]').last();
  const start = Number(await step.getAttribute('data-walk-start'));
  const end = Number(await step.getAttribute('data-walk-end'));
  await step.press('Enter');
  await expect(page.locator('#filter-plot-lines')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.code-line.is-jump-flash')).toHaveCount(end - start + 1);
  await expect(page.locator('.code-line.is-jump-flash').first()).toHaveAttribute('data-line', String(start));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('all public metadata and current images exist, and exported data contains no local runtime paths', async ({ request }) => {
  test.setTimeout(300_000);
  const catalog = await (await request.get('./catalog.json')).json() as PublicCatalog;
  const allImages = new Set<string>();
  for (let i = 0; i < catalog.entries.length; i += 24) {
    await Promise.all(catalog.entries.slice(i, i + 24).map(async entry => {
      const response = await request.get(`./${entry.detail}`);
      expect(response.ok(), entry.id).toBe(true);
      const text = await response.text();
      expect(text).not.toMatch(/[A-Z]:\\\\Users\\\\|C:\/Users\/|api\/artifacts|runner_pid|\.demo-runtime/);
      const detail = JSON.parse(text) as PublicDetail;
      expect(detail.id).toBe(entry.id);
      expect(detail.images.length).toBe(entry.imageCount);
      detail.images.forEach(image => allImages.add(image.url));
      if (entry.kind === 'reproduction') expect(detail.reproduction?.checks.every(check => check.passed)).toBe(true);
    }));
  }
  const urls = [...allImages];
  expect(urls.length).toBe(catalog.stats.uniqueImages);
  if (!process.env.PAGES_TEST_URL) {
    for (const url of urls) {
      const bytes = await readFile(path.join('dist', 'pages', url));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(path.basename(url).split('.')[0]);
      if (url.endsWith('.png')) expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      else expect(bytes.toString()).toContain('not an original MATLAB execution');
    }
  }
  for (let i = 0; i < urls.length; i += 32) await Promise.all(urls.slice(i, i + 32).map(async url => {
    const response = await request.head(`./${url}`);
    expect(response.ok(), url).toBe(true);
    expect(response.headers()['content-type']).toMatch(/image\/(png|svg\+xml)/);
  }));
});
test('mobile chapter navigation, reading and honest about page remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /PMTK3 实验与图示/ })).toBeVisible();
  await page.getByRole('button', { name: /章节目录/ }).click();
  await page.locator('#chapters a[href="#/chapter/17"]').click();
  await expect(page.getByRole('heading', { name: '马尔可夫模型与 HMM', exact: true })).toBeVisible();
  await expect(page.locator('.formula-box [role="math"]')).toContainText('αₜ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await screenshot(page, 'mobile');
  await page.goto('./#/about');
  await expect(page.getByRole('heading', { name: '中文导读与公式说明' })).toBeVisible();
  await expect(page.locator('main')).toContainText('不复制或翻译书中段落');
  await expect(page.locator('main')).toContainText('9、20、22');
});
