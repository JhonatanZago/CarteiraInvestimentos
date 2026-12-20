import { chromium } from 'playwright';

const url = process.env.REACT_URL ?? 'http://127.0.0.1:4300';
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: '../.ci-local-reports/etapa-19-themes' } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
await page.goto(`${url}/login`);
if (process.env.TEST_EMAIL && process.env.TEST_PASSWORD) {
  await page.locator('input[autocomplete=email]').fill(process.env.TEST_EMAIL);
  await page.locator('input[autocomplete=current-password]').fill(process.env.TEST_PASSWORD);
  await Promise.all([page.waitForURL('**/visao-geral'), page.getByRole('button', { name: /Entrar/ }).click()]);
}
const toggle = page.getByRole('button', { name: /Alternar para tema/ });
await toggle.waitFor();
const before = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, scrollY: window.scrollY }));
await toggle.click();
await page.waitForTimeout(100);
const reveal = await page.locator('.theme-reveal-layer').evaluate(layer => ({ clipPath: getComputedStyle(layer).clipPath, background: getComputedStyle(layer).backgroundImage }));
if (!reveal.clipPath.includes('circle') || !reveal.background.includes('gradient')) throw new Error(`Circular reveal missing: ${JSON.stringify(reveal)}`);
await page.waitForTimeout(800);
const light = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, saved: localStorage.getItem('ci-theme'), scrollY: window.scrollY }));
await page.reload();
await page.getByRole('button', { name: /Alternar para tema/ }).waitFor();
const persisted = await page.evaluate(() => document.documentElement.dataset.theme);
const reverseToggle = page.getByRole('button', { name: /Alternar para tema/ });
await reverseToggle.focus();
await page.keyboard.press('Enter');
await page.locator('.theme-reveal-layer').waitFor();
await page.waitForTimeout(900);
const dark = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, saved: localStorage.getItem('ci-theme') }));
if (before.theme !== 'dark' || light.theme !== 'light' || persisted !== 'light' || dark.theme !== 'dark' || light.scrollY !== before.scrollY || errors.length) throw new Error(JSON.stringify({ before, light, persisted, dark, errors }));
await context.close();
await browser.close();
console.log(JSON.stringify({ before, light, persisted, dark }));
