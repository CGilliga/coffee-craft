import { test, expect } from '@playwright/test';

test('customizes coffee, watches brew animation, and views summary', async ({ page }) => {
  await page.goto('/');

  // 1. Verify Configure screen & customize inputs
  await expect(page.getByRole('heading', { name: 'Brew Lab' })).toBeVisible();
  await page.getByRole('button', { name: /dark Roast/i }).click();

  // 2. Start brewing and verify animation stages appear
  await page.getByRole('button', { name: /Start Brewing/i }).click();
  await expect(page.getByText(/Grinding 18g/i)).toBeVisible();
  await expect(page.getByText(/Blooming grounds/i)).toBeVisible({ timeout: 3000 });

  // 3. Wait for the 6-second brew to complete and verify Summary Card
  await expect(page.getByText('Tasting Notes')).toBeVisible({ timeout: 6000 });
  await expect(page.getByRole('heading', { name: /dark Roast Ethiopia Yirgacheffe/i })).toBeVisible();

  // 4. Test resetting back to Configure
  await page.getByRole('button', { name: /Brew Another Cup/i }).click();
  await expect(page.getByRole('heading', { name: 'Brew Lab' })).toBeVisible();
});
