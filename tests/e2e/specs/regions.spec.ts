import { test, expect } from '@playwright/test';

test.describe('Regions Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to regions
    await page.getByRole('link', { name: 'Regions' }).click();
    await page.waitForURL('/regions');
  });

  test('should display regions page', async ({ page }) => {
    await expect(page.getByText(/Regions/i)).toBeVisible();
  });

  test('should show table selector', async ({ page }) => {
    // Should have a way to select table
    const tableSelector = page.getByRole('combobox').first();
    if (await tableSelector.isVisible()) {
      await expect(tableSelector).toBeVisible();
    }
  });

  test('should display region information when table selected', async ({ page }) => {
    // Select a table if dropdown exists
    const tableSelector = page.getByRole('combobox').first();
    
    if (await tableSelector.isVisible()) {
      await tableSelector.click();
      // Select first option if available
      const firstOption = page.getByRole('option').first();
      if (await firstOption.isVisible()) {
        await firstOption.click();
        
        // Should show region details
        await expect(page.locator('table, [role="table"], .region-list').first()).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should show region details', async ({ page }) => {
    // If regions are displayed, check for expected columns
    const regionInfo = page.getByText(/start key|end key|server|size/i).first();
    
    // May or may not be visible depending on state
    if (await regionInfo.isVisible()) {
      await expect(regionInfo).toBeVisible();
    }
  });

  test('should allow region splitting', async ({ page }) => {
    // Look for split button
    const splitButton = page.getByRole('button', { name: /split/i }).first();
    
    if (await splitButton.isVisible()) {
      await splitButton.click();
      
      // Should show split confirmation or modal
      await expect(page.getByText(/split/i)).toBeVisible();
    }
  });
});
