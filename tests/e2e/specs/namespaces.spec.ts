import { test, expect } from '@playwright/test';

test.describe('Namespaces Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to namespaces
    await page.getByRole('link', { name: 'Namespaces' }).click();
    await page.waitForURL('/namespaces');
  });

  test('should display namespaces page', async ({ page }) => {
    await expect(page.getByText('Namespaces')).toBeVisible();
  });

  test('should show default namespace', async ({ page }) => {
    await expect(page.getByText('default')).toBeVisible();
  });

  test('should open create namespace modal', async ({ page }) => {
    await page.getByRole('button', { name: /Create Namespace/i }).click();
    
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByPlaceholder(/namespace name/i)).toBeVisible();
  });

  test('should validate namespace name', async ({ page }) => {
    await page.getByRole('button', { name: /Create Namespace/i }).click();
    
    // Try to submit empty form
    await page.getByRole('button', { name: /Create$/i }).click();
    
    // Should show validation error or not submit
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('should create new namespace', async ({ page }) => {
    await page.getByRole('button', { name: /Create Namespace/i }).click();
    
    const testNamespace = `test_ns_${Date.now()}`;
    await page.getByPlaceholder(/namespace name/i).fill(testNamespace);
    await page.getByRole('button', { name: /Create$/i }).click();
    
    // Should show success and close modal
    await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 5000 });
  });

  test('should show namespace details', async ({ page }) => {
    // Click on a namespace to see details
    await page.getByText('default').click();
    
    // Should show namespace info or tables
    await expect(page.getByText(/tables/i)).toBeVisible();
  });

  test('should filter namespaces by search', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/search/i);
    
    if (await searchInput.isVisible()) {
      await searchInput.fill('default');
      await expect(page.getByText('default')).toBeVisible();
      
      await searchInput.fill('nonexistent');
      // Should show no results or empty state
    }
  });
});
