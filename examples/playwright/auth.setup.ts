import { test as setup, expect } from '@playwright/test';

const authFile = '.auth/user.json';

setup('authenticate test user', async ({ page }) => {
  await page.goto('/login');
  await page.getByTestId('email-input').fill(process.env.TEST_USER_EMAIL ?? '');
  await page.getByTestId('password-input').fill(process.env.TEST_USER_PASSWORD ?? '');
  await page.getByTestId('login-submit').click();

  await expect(page.getByTestId('user-avatar')).toBeVisible();
  await page.context().storageState({ path: authFile });
});
