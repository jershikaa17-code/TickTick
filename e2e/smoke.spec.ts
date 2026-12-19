import { test, expect } from '@playwright/test';

test('app boots and redirects to the task list', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/app/);
  await expect(page.getByRole('heading', { name: 'All Tasks' })).toBeVisible();
});

test('login page renders the login form', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
});
