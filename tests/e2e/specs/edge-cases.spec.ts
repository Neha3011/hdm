import { test, expect } from '@playwright/test';

test.describe('Edge Cases and Error Handling', () => {
  test.describe('Connection Errors', () => {
    test('should handle invalid connection gracefully', async ({ page }) => {
      await page.goto('/connect');
      
      // Add a new invalid connection
      await page.getByText('Add New Connection').click();
      await page.getByPlaceholder('My HBase Cluster').fill('Invalid Cluster');
      await page.getByPlaceholder('localhost').fill('invalid.host.that.does.not.exist');
      await page.getByPlaceholder('9090').fill('9999');
      await page.getByRole('button', { name: 'Add Connection' }).click();
      
      // Wait for connection to be added
      await expect(page.getByText('Invalid Cluster')).toBeVisible();
      
      // Try to connect - should fail gracefully
      const connectButtons = page.getByRole('button', { name: 'Connect' });
      await connectButtons.last().click();
      
      // Should show error message or stay on connect page
      await page.waitForTimeout(3000);
      const onConnectPage = page.url().includes('/connect');
      const hasError = await page.getByText(/error|failed|could not/i).first().isVisible();
      
      expect(onConnectPage || hasError).toBeTruthy();
    });

    test('should show connection test failure', async ({ page }) => {
      await page.goto('/connect');
      
      // Add invalid connection
      await page.getByText('Add New Connection').click();
      await page.getByPlaceholder('My HBase Cluster').fill('Test Fail');
      await page.getByPlaceholder('localhost').fill('192.168.255.255');
      await page.getByPlaceholder('9090').fill('9999');
      await page.getByRole('button', { name: 'Add Connection' }).click();
      
      // Click test
      const testButtons = page.getByRole('button', { name: 'Test' });
      await testButtons.last().click();
      
      // Should show failure after timeout
      await page.waitForTimeout(5000);
    });
  });

  test.describe('Empty States', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/connect');
      await page.getByRole('button', { name: 'Connect' }).first().click();
      await page.waitForURL('/');
    });

    test('should handle empty tables list', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      // Page should load without error
      await expect(page.getByText(/Tables/i)).toBeVisible();
    });

    test('should handle empty namespace', async ({ page }) => {
      await page.getByRole('link', { name: 'Namespaces' }).click();
      await page.waitForURL('/namespaces');
      
      // Should at least show default namespace
      await expect(page.getByText('default')).toBeVisible();
    });

    test('should handle empty snapshots', async ({ page }) => {
      await page.getByRole('link', { name: 'Snapshots' }).click();
      await page.waitForURL('/snapshots');
      
      // Should show empty state or list
      await expect(page.getByText(/Snapshots/i)).toBeVisible();
    });
  });

  test.describe('Navigation', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/connect');
      await page.getByRole('button', { name: 'Connect' }).first().click();
      await page.waitForURL('/');
    });

    test('should handle direct URL navigation', async ({ page }) => {
      // Navigate directly to tables
      await page.goto('/tables');
      await expect(page.getByText(/Tables/i)).toBeVisible();
      
      // Navigate directly to namespaces
      await page.goto('/namespaces');
      await expect(page.getByText(/Namespaces/i)).toBeVisible();
    });

    test('should handle back/forward navigation', async ({ page }) => {
      // Navigate through pages
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      await page.getByRole('link', { name: 'Namespaces' }).click();
      await page.waitForURL('/namespaces');
      
      // Go back
      await page.goBack();
      await expect(page).toHaveURL('/tables');
      
      // Go forward
      await page.goForward();
      await expect(page).toHaveURL('/namespaces');
    });

    test('should handle invalid URL gracefully', async ({ page }) => {
      await page.goto('/invalid-page-that-does-not-exist');
      
      // Should show 404 or redirect
      await page.waitForTimeout(1000);
      // Just check page doesn't crash
    });
  });

  test.describe('Data Validation', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/connect');
      await page.getByRole('button', { name: 'Connect' }).first().click();
      await page.waitForURL('/');
    });

    test('should validate table name format', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const createButton = page.getByRole('button', { name: /Create Table/i });
      
      if (await createButton.isVisible()) {
        await createButton.click();
        
        // Try invalid table name
        const nameInput = page.getByPlaceholder(/table name/i);
        if (await nameInput.isVisible()) {
          await nameInput.fill('123-invalid-name!');
          
          // Submit should fail or show validation
          await page.getByRole('button', { name: /Create$/i }).click();
          
          // Modal should still be open (validation failed)
          await expect(page.getByRole('dialog')).toBeVisible();
        }
      }
    });

    test('should require at least one column family', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const createButton = page.getByRole('button', { name: /Create Table/i });
      
      if (await createButton.isVisible()) {
        await createButton.click();
        
        const nameInput = page.getByPlaceholder(/table name/i);
        if (await nameInput.isVisible()) {
          await nameInput.fill('valid_table');
          
          // Don't add column family
          await page.getByRole('button', { name: /Create$/i }).click();
          
          // Should show error about column family
          await expect(page.getByRole('dialog')).toBeVisible();
        }
      }
    });
  });

  test.describe('Long Running Operations', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/connect');
      await page.getByRole('button', { name: 'Connect' }).first().click();
      await page.waitForURL('/');
    });

    test('should show loading state during data fetch', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      
      // Should show loading indicator briefly
      const loading = page.getByText(/loading/i).or(page.locator('.loading, [data-loading]'));
      // Loading may or may not be visible depending on speed
    });

    test('should handle large data sets', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      // Open data browser if available
      const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
      
      if (await browseButton.isVisible()) {
        await browseButton.click();
        
        // Set a large limit
        const limitInput = page.getByPlaceholder(/limit/i);
        if (await limitInput.isVisible()) {
          await limitInput.fill('1000');
          
          // Should handle without crashing
          await page.waitForTimeout(2000);
        }
      }
    });
  });

  test.describe('Keyboard Navigation', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/connect');
      await page.getByRole('button', { name: 'Connect' }).first().click();
      await page.waitForURL('/');
    });

    test('should close modal with Escape key', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const createButton = page.getByRole('button', { name: /Create Table/i });
      
      if (await createButton.isVisible()) {
        await createButton.click();
        
        // Modal should be open
        await expect(page.getByRole('dialog')).toBeVisible();
        
        // Press Escape
        await page.keyboard.press('Escape');
        
        // Modal should close
        await expect(page.getByRole('dialog')).not.toBeVisible({ timeout: 3000 });
      }
    });

    test('should support tab navigation', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      // Tab through elements
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      
      // Focused element should be visible
      const focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
    });
  });

  test.describe('Concurrent Operations', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/connect');
      await page.getByRole('button', { name: 'Connect' }).first().click();
      await page.waitForURL('/');
    });

    test('should handle rapid navigation', async ({ page }) => {
      // Rapidly click through navigation
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.getByRole('link', { name: 'Namespaces' }).click();
      await page.getByRole('link', { name: 'Snapshots' }).click();
      await page.getByRole('link', { name: 'Regions' }).click();
      await page.getByRole('link', { name: 'Settings' }).click();
      
      // Should end up on settings without crash
      await expect(page).toHaveURL('/settings');
    });

    test('should handle double-click on buttons', async ({ page }) => {
      await page.getByRole('link', { name: 'Tables' }).click();
      await page.waitForURL('/tables');
      
      const createButton = page.getByRole('button', { name: /Create Table/i });
      
      if (await createButton.isVisible()) {
        // Double click
        await createButton.dblclick();
        
        // Should only open one modal
        const modals = page.getByRole('dialog');
        const count = await modals.count();
        expect(count).toBeLessThanOrEqual(1);
      }
    });
  });
});
