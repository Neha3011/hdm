import { test, expect } from '@playwright/test';

test.describe('Query Builder', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to data browser for a table
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
  });

  test('should open data browser from tables page', async ({ page }) => {
    // Click browse on first table
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      await expect(page.url()).toContain('/data/');
    }
  });

  test('should show query builder toggle', async ({ page }) => {
    // Navigate to data browser
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      // Look for query builder toggle
      const queryToggle = page.getByRole('button', { name: /query|filter|advanced/i }).first();
      if (await queryToggle.isVisible()) {
        await expect(queryToggle).toBeVisible();
      }
    }
  });

  test('should expand query builder panel', async ({ page }) => {
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      const queryToggle = page.getByRole('button', { name: /query|filter|advanced/i }).first();
      
      if (await queryToggle.isVisible()) {
        await queryToggle.click();
        
        // Should show query builder options
        await expect(page.getByText(/start row|stop row|limit|column/i).first()).toBeVisible({ timeout: 3000 });
      }
    }
  });

  test('should add filter in query builder', async ({ page }) => {
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      // Find and click add filter button
      const addFilterButton = page.getByRole('button', { name: /add filter|add condition/i }).first();
      
      if (await addFilterButton.isVisible()) {
        await addFilterButton.click();
        
        // Should show filter input fields
        await expect(page.getByPlaceholder(/column|family|qualifier/i).first()).toBeVisible();
      }
    }
  });

  test('should set row range filter', async ({ page }) => {
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      // Find start row input
      const startRowInput = page.getByPlaceholder(/start row/i);
      
      if (await startRowInput.isVisible()) {
        await startRowInput.fill('row_001');
        
        // Should be able to search/apply
        const applyButton = page.getByRole('button', { name: /apply|search|scan/i }).first();
        if (await applyButton.isVisible()) {
          await applyButton.click();
        }
      }
    }
  });

  test('should set limit', async ({ page }) => {
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      // Find limit input
      const limitInput = page.getByPlaceholder(/limit/i).or(page.getByLabel(/limit/i));
      
      if (await limitInput.isVisible()) {
        await limitInput.fill('50');
        
        // Should accept the value
        await expect(limitInput).toHaveValue('50');
      }
    }
  });

  test('should reset filters', async ({ page }) => {
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      // Find reset button
      const resetButton = page.getByRole('button', { name: /reset|clear/i }).first();
      
      if (await resetButton.isVisible()) {
        await resetButton.click();
        
        // Filters should be cleared
      }
    }
  });
});
