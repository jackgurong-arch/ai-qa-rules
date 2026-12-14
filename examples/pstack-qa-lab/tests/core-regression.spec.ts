import { test, expect } from '@playwright/test';

test.describe('Core Regression Suite', () => {
  test('TC-01: Cart displays Sauce Labs Backpack and badge count 1', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('inventory-item-name')).toHaveText('Sauce Labs Backpack');
    await expect(page.getByTestId('inventory-item-price')).toHaveText('$29.99');
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  test('TC-02: Removing item clears cart badge and disables checkout', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('remove-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
    await expect(page.getByTestId('checkout')).toBeDisabled();
  });

  test('TC-03: Submitting empty checkout form shows First Name required error', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('checkout').click();
    await page.getByTestId('continue').click();
    await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
  });
});
