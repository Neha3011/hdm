import { test, expect } from '@playwright/test';

test.describe('Data Browser Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to tables then to data browser
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    // Click on browse data icon for first table
    await page.locator('a[title="Browse Data"]').first().click();
  });

  test('should display data browser', async ({ page }) => {
    await expect(page.getByText('Data Browser')).toBeVisible();
    await expect(page.getByPlaceholder('Search by row key prefix...')).toBeVisible();
  });

  test('should display rows', async ({ page }) => {
    // Should show mock data rows
    await expect(page.getByText('user001')).toBeVisible();
    await expect(page.getByText('user002')).toBeVisible();
  });

  test('should expand row to show cells', async ({ page }) => {
    // Click on first row to expand
    await page.getByText('user001').click();
    
    // Should show cell details
    await expect(page.getByText('John Doe')).toBeVisible();
    await expect(page.getByText('john@example.com')).toBeVisible();
  });

  test('should search by row key', async ({ page }) => {
    await page.getByPlaceholder('Search by row key prefix...').fill('user002');
    
    // Wait for results to update
    await page.waitForTimeout(500);
    
    // Should filter results (note: with prefix search, user003 would also match if startRow is user002)
    await expect(page.getByText('user002')).toBeVisible();
  });

  test('should open add row modal', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Row' }).click();
    
    await expect(page.getByRole('heading', { name: 'Add Row' })).toBeVisible();
    await expect(page.getByPlaceholder('my_row_key')).toBeVisible();
  });

  test('should view row details', async ({ page }) => {
    // Click view button on first row
    await page.locator('button[title="View Details"]').first().click();
    
    // Should show modal with row details
    await expect(page.getByText('Row: user001')).toBeVisible();
  });
});
