import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const cssFailures = [];
const runtimeErrors = [];
page.on('response', response => { if (response.url().includes('styles.css') && response.status() >= 400) cssFailures.push(`${response.status()} ${response.url()}`); });
page.on('pageerror', error => runtimeErrors.push(error.message));
await page.goto(process.env.REACT_URL ?? 'http://127.0.0.1:5174/login');
await page.locator('.auth-card').waitFor();
const metrics = await page.locator('.auth-card').evaluate(card => {
  const style = getComputedStyle(card);
  const field = document.querySelector('.field');
  const button = document.querySelector('.button-primary');
  const fs = field && getComputedStyle(field);
  const bs = button && getComputedStyle(button);
  return { cardPadding: style.padding, cardBackground: style.backgroundImage, fieldHeight: fs?.height, fieldBorder: fs?.border, buttonHeight: bs?.height, buttonBackground: bs?.backgroundImage, sheets: [...document.styleSheets].length };
});
if (metrics.cardPadding === '0px' || metrics.fieldHeight !== '48px' || metrics.buttonHeight !== '46px' || !metrics.buttonBackground.includes('gradient')) throw new Error(`Auth style regression: ${JSON.stringify(metrics)}`);
if (cssFailures.length || runtimeErrors.length) throw new Error(JSON.stringify({ cssFailures, runtimeErrors }));
await page.screenshot({ path: '../.ci-local-reports/etapa-18/login-regression.png', fullPage: true });
console.log(JSON.stringify(metrics));
await browser.close();
