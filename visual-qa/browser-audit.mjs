import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const url = process.env.VISUAL_URL || 'http://127.0.0.1:4300/login';
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const out = path.resolve(process.env.VISUAL_AUDIT_DIR || '../.ci-local-reports/visual-audit');
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
for (const viewport of viewports) {
  const page = await browser.newPage({ viewport });
  const consoleErrors = [];
  const pageErrors = [];
  const failedCss = [];
  page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
  page.on('pageerror', err => pageErrors.push(String(err)));
  page.on('response', response => {
    if (response.request().resourceType() === 'stylesheet' && response.status() >= 400) failedCss.push(`${response.status()} ${response.url()}`);
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  const audit = await page.evaluate(() => {
    const selectors = ['button', 'input', 'select', 'textarea', '[role="button"]', '.wealth-metric', '.wealth-panel', '.auth-card'];
    return selectors.flatMap(selector => [...document.querySelectorAll(selector)].slice(0, 20).map(el => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return { selector, tag: el.tagName, text: (el.textContent || '').trim().slice(0, 80), width: rect.width, height: rect.height, display: style.display, color: style.color, background: style.backgroundColor, border: style.borderColor };
    }));
  });
  for (const selector of ['.wealth-metric', '.wealth-panel', 'tbody tr', '.auth-card']) {
    const target = page.locator(selector).first();
    if (await target.count()) {
      const box = await target.boundingBox();
      if (box) { await page.mouse.move(box.x + box.width * .25, box.y + box.height * .5); await page.mouse.move(box.x + box.width * .75, box.y + box.height * .5); }
    }
  }
  const name = `${viewport.width}x${viewport.height}`;
  await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
  results.push({ viewport, consoleErrors, pageErrors, failedCss, auditedElements: audit.length, audit });
  await page.close();
}
await browser.close();
await fs.writeFile(path.join(out, 'report.json'), JSON.stringify({ url, results }, null, 2));
console.log(JSON.stringify({ url, viewports: results.map(({ viewport, consoleErrors, pageErrors, failedCss, auditedElements }) => ({ viewport, consoleErrors, pageErrors, failedCss, auditedElements })) }, null, 2));
