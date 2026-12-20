import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: '../.ci-local-reports/etapa-19.1' } });
const page = await context.newPage();
await page.goto(process.env.REACT_URL ?? 'http://127.0.0.1:4300/login');
if (process.env.TEST_EMAIL && process.env.TEST_PASSWORD) {
  await page.locator('input[autocomplete=email]').fill(process.env.TEST_EMAIL);
  await page.locator('input[autocomplete=current-password]').fill(process.env.TEST_PASSWORD);
  await Promise.all([page.waitForURL('**/visao-geral'), page.getByRole('button', { name: /Entrar/ }).click()]);
}
await page.locator('.metric-primary').waitFor();
const toggle = page.getByRole('button', { name: /Alternar para tema/ });
const box = await toggle.boundingBox();
await toggle.click();
let previous = 0;
for (const ms of [0, 100, 250, 450, 650, 900]) {
  if (ms > previous) await page.waitForTimeout(ms - previous);
  previous = ms;
  await page.screenshot({ path: `../.ci-local-reports/etapa-19.1/transition-${ms}.png`, fullPage: true });
}
const pseudo = await page.evaluate(() => { const s = getComputedStyle(document.documentElement, '::view-transition-new(root)'); return { name: s.animationName, duration: s.animationDuration, theme: document.documentElement.dataset.theme }; });
console.log(JSON.stringify({ box, pseudo }));
await context.close();
await browser.close();
