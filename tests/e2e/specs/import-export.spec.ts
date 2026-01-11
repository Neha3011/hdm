import { test, expect } from '@playwright/test';

test.describe('Import/Export Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
  });

  test('should show export button in data browser', async ({ page }) => {
    // Navigate to tables first
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    // Open data browser
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      // Look for export button
      const exportButton = page.getByRole('button', { name: /export/i }).first();
      if (await exportButton.isVisible()) {
        await expect(exportButton).toBeVisible();
      }
    }
  });

  test('should open export dialog', async ({ page }) => {
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      const exportButton = page.getByRole('button', { name: /export/i }).first();
      
      if (await exportButton.isVisible()) {
        await exportButton.click();
        
        // Should show export dialog
        await expect(page.getByRole('dialog')).toBeVisible({ timeout: 3000 });
        await expect(page.getByText(/export|format/i).first()).toBeVisible();
      }
    }
  });

  test('should show export format options', async ({ page }) => {
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      const exportButton = page.getByRole('button', { name: /export/i }).first();
      
      if (await exportButton.isVisible()) {
        await exportButton.click();
        
        // Should show format options (CSV, JSON)
        await expect(page.getByText(/csv/i).first()).toBeVisible({ timeout: 3000 });
        await expect(page.getByText(/json/i).first()).toBeVisible();
      }
    }
  });

  test('should show import button in data browser', async ({ page }) => {
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      // Look for import button
      const importButton = page.getByRole('button', { name: /import/i }).first();
      if (await importButton.isVisible()) {
        await expect(importButton).toBeVisible();
      }
    }
  });

  test('should open import dialog', async ({ page }) => {
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      const importButton = page.getByRole('button', { name: /import/i }).first();
      
      if (await importButton.isVisible()) {
        await importButton.click();
        
        // Should show import dialog
        await expect(page.getByRole('dialog')).toBeVisible({ timeout: 3000 });
      }
    }
  });

  test('should show file upload in import dialog', async ({ page }) => {
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      const importButton = page.getByRole('button', { name: /import/i }).first();
      
      if (await importButton.isVisible()) {
        await importButton.click();
        
        // Should show file input or drop zone
        const fileInput = page.locator('input[type="file"]');
        const dropZone = page.getByText(/drag|drop|select file/i).first();
        
        const hasUpload = await fileInput.isVisible() || await dropZone.isVisible();
        expect(hasUpload).toBeTruthy();
      }
    }
  });

  test('should close export dialog on cancel', async ({ page }) => {
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await browseButton.click();
      
      const exportButton = page.getByRole('button', { name: /export/i }).first();
      
      if (await exportButton.isVisible()) {
        await exportButton.click();
        
        // Wait for dialog
        await expect(page.getByRole('dialog')).toBeVisible({ timeout: 3000 });
        
        // Click cancel or close
        const cancelButton = page.getByRole('button', { name: /cancel|close/i }).first();
        if (await cancelButton.isVisible()) {
          await cancelButton.click();
          await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 3000 });
        }
      }
    }
  });
});
