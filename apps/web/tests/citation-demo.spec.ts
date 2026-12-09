import { expect, test } from '@playwright/test';

test('signed-out visitors verify an answer, compare source versions, and see an unsupported question', async ({ page }) => {
  await page.route('**/api/v1/**', async route => {
    if (route.request().url().includes('/capabilities')) {
      return route.fulfill({ json: {
        cloud: true, generation: 'disabled', semantic_search: false, max_upload_bytes: 3_145_728,
      }});
    }
    return route.fulfill({ status: 401, json: { error: 'Sign in required' } });
  });
  await page.goto('/');
  const entry = page.getByRole('link', { name: 'Try the sample citation walkthrough' });
  await expect(entry).toBeVisible();

  const apiRequests: string[] = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
  });
  await entry.click();
  await expect(page).toHaveURL(/\?demo=citations$/);
  await expect(page.getByRole('heading', { name: 'Follow the answer to its source.' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Up to $150');
  const source = page.getByRole('button', { name: /open source passage/i });
  await expect(source).toHaveAttribute('aria-expanded', 'false');
  await source.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /hide source passage/i })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('blockquote')).toContainText('$150');
  await expect(page.getByText('March 2026 (v2) · Page 4 · Reimbursement')).toBeVisible();

  await page.getByRole('combobox', { name: 'Source version' }).selectOption('v1');
  await expect(page.getByRole('status')).toContainText('Up to $100');
  await expect(page.locator('blockquote')).toContainText('$100');
  await expect(page.getByText('September 2025 (v1) · Page 3 · Reimbursement')).toBeVisible();

  await page.getByRole('button', { name: 'Who approves a reimbursement?' }).click();
  await expect(page.getByRole('status')).toContainText('department manager');
  await expect(source).toHaveAttribute('aria-expanded', 'false');

  await page.getByRole('button', { name: 'When is reimbursement paid?' }).click();
  await expect(page.getByRole('status')).toContainText('Insufficient evidence');
  await expect(source).toHaveCount(0);
  await expect(page.getByText('Illustration only.')).toBeVisible();
  expect(apiRequests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
});
