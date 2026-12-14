import { test, expect } from '@playwright/test';

test.describe('Checkout Flow', () => {
  test('Checkout form accepts customer info and proceeds to Overview', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('checkout').click();

    await page.getByTestId('firstName').fill('Jack');
    await page.getByTestId('lastName').fill('QA');
    await page.getByTestId('postalCode').fill('100000');

    await expect(page.getByTestId('lastName')).toHaveValue('QA');

    await page.getByTestId('continue').click();
    await expect(page.getByTestId('overview-panel')).toBeVisible();
  });
});
