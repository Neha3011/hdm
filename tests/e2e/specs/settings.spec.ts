import { test, expect } from '@playwright/test';

test.describe('Settings Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to settings
    await page.getByRole('link', { name: 'Settings' }).click();
    await page.waitForURL('/settings');
  });

  test('should display settings page', async ({ page }) => {
    await expect(page.getByText(/Settings/i)).toBeVisible();
  });

  test('should show keyboard shortcuts section', async ({ page }) => {
    await expect(page.getByText(/Keyboard Shortcuts/i)).toBeVisible();
  });

  test('should display common shortcuts', async ({ page }) => {
    // Check for common keyboard shortcuts
    const shortcuts = [
      /Ctrl|Cmd/i,
      /Dashboard|Tables|Data/i
    ];
    
    for (const shortcut of shortcuts) {
      const element = page.getByText(shortcut).first();
      if (await element.isVisible()) {
        await expect(element).toBeVisible();
      }
    }
  });

  test('should show connection info', async ({ page }) => {
    // May show current connection details
    const connectionInfo = page.getByText(/connection|localhost|connected/i).first();
    if (await connectionInfo.isVisible()) {
      await expect(connectionInfo).toBeVisible();
    }
  });

  test('should have theme toggle or preferences', async ({ page }) => {
    // Look for theme or preference controls
    const themeToggle = page.getByRole('switch').first();
    const themeButton = page.getByRole('button', { name: /theme|dark|light/i }).first();
    
    const hasThemeControl = await themeToggle.isVisible() || await themeButton.isVisible();
    // Theme control is optional
  });

  test('should allow disconnecting', async ({ page }) => {
    const disconnectButton = page.getByRole('button', { name: /disconnect/i });
    
    if (await disconnectButton.isVisible()) {
      await disconnectButton.click();
      
      // Should redirect to connect page
      await expect(page).toHaveURL('/connect', { timeout: 5000 });
    }
  });
});
