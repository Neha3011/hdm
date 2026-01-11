import { test, expect } from '@playwright/test';

test.describe('Tables Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to tables
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
  });

  test('should display tables list', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Tables' })).toBeVisible();
    
    // Should show mock tables
    await expect(page.getByText('users')).toBeVisible();
    await expect(page.getByText('events')).toBeVisible();
  });

  test('should filter tables by search', async ({ page }) => {
    await page.getByPlaceholder('Search tables...').fill('users');
    
    // Should only show users table
    await expect(page.getByText('users')).toBeVisible();
    await expect(page.getByText('events')).not.toBeVisible();
  });

  test('should filter tables by namespace', async ({ page }) => {
    await page.locator('select').selectOption('analytics');
    
    // Should only show analytics tables
    await expect(page.getByText('metrics')).toBeVisible();
    await expect(page.getByText('users')).not.toBeVisible();
  });

  test('should navigate to table detail', async ({ page }) => {
    await page.getByText('users').first().click();
    
    await expect(page).toHaveURL(/\/tables\/default\/users/);
    await expect(page.getByText('Column Families')).toBeVisible();
  });

  test('should open create table modal', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Table' }).click();
    
    await expect(page.getByRole('heading', { name: 'Create Table' })).toBeVisible();
    await expect(page.getByPlaceholder('my_table')).toBeVisible();
  });

  test('should create a new table', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Table' }).click();
    
    // Fill form
    await page.getByPlaceholder('my_table').fill('test_table');
    await page.locator('input[placeholder="cf1"]').first().fill('data');
    
    // Submit
    await page.getByRole('button', { name: 'Create Table' }).last().click();
    
    // Should show success message
    await expect(page.getByText('Table created')).toBeVisible({ timeout: 5000 });
  });
});
