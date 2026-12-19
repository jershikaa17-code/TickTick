import { test, expect } from '@playwright/test';

// Exercises the full signup -> authenticated app journey against a real
// database. Requires DATABASE_URL to point at a running Postgres instance
// (see docker-compose.yml) — this runs in CI against the Postgres service
// container, and locally once Docker is available.
test('a new user can sign up and lands on the authenticated task list', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`;

  await page.goto('/signup');
  await page.getByPlaceholder('Name').fill('E2E Test User');
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder(/Password/).fill('password123');
  await page.getByRole('button', { name: 'Sign up' }).click();

  await expect(page).toHaveURL(/\/app/);
  await expect(page.getByRole('heading', { name: 'All Tasks' })).toBeVisible();

  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login/);
});
