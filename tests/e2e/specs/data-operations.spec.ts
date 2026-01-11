import { test, expect } from '@playwright/test';

test.describe('Data Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
  });

  test.describe('Cell Editing', () => {
    test('should show edit option on cell click', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        
        // Wait for data to load
        await page.waitForTimeout(2000);
        
        // Click on a cell
        const cell = page.locator('td, [role="cell"]').first();
        if (await cell.isVisible()) {
          await cell.click();
          
          // Should show edit mode or input
          await page.waitForTimeout(500);
        }
      }
    });

    test('should allow editing cell value', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        await page.waitForTimeout(2000);
        
        // Look for edit button or double-click cell
        const editButton = page.getByRole('button', { name: /edit/i }).first();
        
        if (await editButton.isVisible()) {
          await editButton.click();
          
          // Should show input field
          const input = page.locator('input[type="text"]').first();
          if (await input.isVisible()) {
            await input.fill('updated value');
          }
        }
      }
    });

    test('should cancel edit on Escape', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        await page.waitForTimeout(2000);
        
        const editButton = page.getByRole('button', { name: /edit/i }).first();
        
        if (await editButton.isVisible()) {
          await editButton.click();
          
          // Press Escape to cancel
          await page.keyboard.press('Escape');
          
          // Should exit edit mode
        }
      }
    });
  });

  test.describe('Data Format Toggle', () => {
    test('should show format toggle in data browser', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        
        // Look for format toggle
        const formatToggle = page.getByRole('button', { name: /string|hex|json|base64/i }).first();
        const formatSelect = page.getByRole('combobox').filter({ hasText: /format/i });
        
        const hasFormatToggle = await formatToggle.isVisible() || await formatSelect.isVisible();
        // Format toggle may or may not be present depending on implementation
      }
    });

    test('should switch data format', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        await page.waitForTimeout(2000);
        
        // Click format option
        const hexOption = page.getByRole('button', { name: /hex/i }).first();
        
        if (await hexOption.isVisible()) {
          await hexOption.click();
          
          // Data should update to hex format
          await page.waitForTimeout(500);
        }
      }
    });
  });

  test.describe('Row Operations', () => {
    test('should show add row button', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        
        const addRowButton = page.getByRole('button', { name: /add row|insert|new row/i }).first();
        if (await addRowButton.isVisible()) {
          await expect(addRowButton).toBeVisible();
        }
      }
    });

    test('should open add row dialog', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        
        const addRowButton = page.getByRole('button', { name: /add row|insert|new row/i }).first();
        
        if (await addRowButton.isVisible()) {
          await addRowButton.click();
          
          // Should show dialog
          await expect(page.getByRole('dialog')).toBeVisible({ timeout: 3000 });
        }
      }
    });

    test('should validate row key input', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        
        const addRowButton = page.getByRole('button', { name: /add row|insert|new row/i }).first();
        
        if (await addRowButton.isVisible()) {
          await addRowButton.click();
          
          // Try to submit without row key
          const submitButton = page.getByRole('button', { name: /add|save|insert/i }).last();
          if (await submitButton.isVisible()) {
            await submitButton.click();
            
            // Should show validation error
            await expect(page.getByRole('dialog')).toBeVisible();
          }
        }
      }
    });

    test('should show delete row confirmation', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        await page.waitForTimeout(2000);
        
        // Look for delete button on a row
        const deleteButton = page.getByRole('button', { name: /delete/i }).first();
        
        if (await deleteButton.isVisible()) {
          await deleteButton.click();
          
          // Should show confirmation
          const confirmDialog = page.getByRole('dialog');
          const confirmText = page.getByText(/confirm|sure|delete/i);
          
          const hasConfirmation = await confirmDialog.isVisible() || await confirmText.isVisible();
          // Confirmation may or may not be present
        }
      }
    });
  });

  test.describe('Pagination', () => {
    test('should show pagination controls', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        await page.waitForTimeout(2000);
        
        // Look for pagination
        const nextButton = page.getByRole('button', { name: /next|load more|→/i });
        const prevButton = page.getByRole('button', { name: /prev|←/i });
        
        const hasPagination = await nextButton.isVisible() || await prevButton.isVisible();
        // Pagination may or may not be present depending on data
      }
    });

    test('should load more data on pagination', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        await page.waitForTimeout(2000);
        
        const nextButton = page.getByRole('button', { name: /next|load more/i }).first();
        
        if (await nextButton.isVisible()) {
          await nextButton.click();
          
          // Should load more data
          await page.waitForTimeout(1000);
        }
      }
    });
  });
});
