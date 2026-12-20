import { expect, test } from '@playwright/test';

test('validates pointer lighting, theme transition, navigation and screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/visual-reference');
  await expect(page.locator('[data-visual-ready="true"]')).toBeVisible();
  await page.screenshot({ path: '../.ci-local-reports/etapa-20-premium-refinement/dashboard-dark-1440.png', fullPage: true });
  const panel = page.locator('.wealth-panel').first();
  const box = await panel.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + 4, box!.y + box!.height / 2);
  const left = await panel.evaluate(element => ({ x: element.style.getPropertyValue('--mouse-x'), y: element.style.getPropertyValue('--mouse-y') }));
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  const center = await panel.evaluate(element => element.style.getPropertyValue('--mouse-x'));
  await page.mouse.move(box!.x + box!.width - 4, box!.y + box!.height / 2);
  const right = await panel.evaluate(element => element.style.getPropertyValue('--mouse-x'));
  expect(left.x).not.toBe(center); expect(center).not.toBe(right);
  await page.mouse.move(2, 2);
  await page.getByRole('button', { name: /Alternar para tema claro/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.screenshot({ path: '../.ci-local-reports/etapa-20-premium-refinement/dashboard-light-1440.png', fullPage: true });
  await page.getByRole('button', { name: /Alternar para tema escuro/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: /Recolher navegação/i }).click();
  await expect(page.locator('nav[aria-label="Menu principal"]')).toBeHidden();
  await page.getByRole('button', { name: /Abrir navegação/i }).click();
  await expect(page.locator('nav[aria-label="Menu principal"]')).toBeVisible();
});

test('captures the theme reveal while the new theme expands from the click', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/visual-reference');
  await expect(page.locator('[data-visual-ready="true"]')).toBeVisible();
  const toggle = page.getByRole('button', { name: /Alternar para tema claro/i });
  await toggle.click({ noWaitAfter: true });
  await page.screenshot({ path: '../.ci-local-reports/etapa-20-premium-refinement/theme-reveal-mid.png', fullPage: false });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('supports mobile layout and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/visual-reference');
  await expect(page.locator('[data-visual-ready="true"]')).toBeVisible();
  await page.screenshot({ path: '../.ci-local-reports/etapa-20-premium-refinement/dashboard-mobile-390.png', fullPage: true });
  await expect(page.locator('.wealth-main')).toBeVisible();
});
