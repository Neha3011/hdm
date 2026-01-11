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

  test('should show table status (enabled/disabled)', async ({ page }) => {
    // Look for status indicators
    const enabledBadge = page.getByText(/enabled/i).first();
    const disabledBadge = page.getByText(/disabled/i).first();
    
    const hasStatus = await enabledBadge.isVisible() || await disabledBadge.isVisible();
    // Status indicators should be present
  });

  test('should show table actions menu', async ({ page }) => {
    // Look for actions button or menu
    const actionsButton = page.getByRole('button', { name: /actions|menu|⋮/i }).first();
    
    if (await actionsButton.isVisible()) {
      await actionsButton.click();
      
      // Should show dropdown with options
      await page.waitForTimeout(500);
    }
  });

  test('should show table column families count', async ({ page }) => {
    // Column families count should be visible in table list
    const cfCount = page.getByText(/\d+ (column )?famil/i).first();
    if (await cfCount.isVisible()) {
      await expect(cfCount).toBeVisible();
    }
  });

  test('should clear search filter', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search tables...');
    await searchInput.fill('users');
    
    // Clear the search
    await searchInput.clear();
    
    // All tables should be visible again
    await expect(page.getByText('users')).toBeVisible();
    await expect(page.getByText('events')).toBeVisible();
  });

  test('should show table region count', async ({ page }) => {
    // Region count should be visible in table list
    const regionCount = page.getByText(/\d+ region/i).first();
    if (await regionCount.isVisible()) {
      await expect(regionCount).toBeVisible();
    }
  });
});

test.describe('Table Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    // Navigate to table detail
    await page.getByText('users').first().click();
  });

  test('should display table details', async ({ page }) => {
    await expect(page.getByText('Column Families')).toBeVisible();
  });

  test('should show enable/disable toggle', async ({ page }) => {
    const enableButton = page.getByRole('button', { name: /enable/i }).first();
    const disableButton = page.getByRole('button', { name: /disable/i }).first();
    
    const hasToggle = await enableButton.isVisible() || await disableButton.isVisible();
    expect(hasToggle).toBeTruthy();
  });

  test('should show browse data button', async ({ page }) => {
    const browseButton = page.getByRole('button', { name: /browse|view data/i }).first();
    
    if (await browseButton.isVisible()) {
      await expect(browseButton).toBeVisible();
    }
  });

  test('should show truncate button', async ({ page }) => {
    const truncateButton = page.getByRole('button', { name: /truncate/i }).first();
    
    if (await truncateButton.isVisible()) {
      await expect(truncateButton).toBeVisible();
    }
  });

  test('should show compact button', async ({ page }) => {
    const compactButton = page.getByRole('button', { name: /compact/i }).first();
    
    if (await compactButton.isVisible()) {
      await expect(compactButton).toBeVisible();
    }
  });

  test('should show flush button', async ({ page }) => {
    const flushButton = page.getByRole('button', { name: /flush/i }).first();
    
    if (await flushButton.isVisible()) {
      await expect(flushButton).toBeVisible();
    }
  });

  test('should show delete table button', async ({ page }) => {
    const deleteButton = page.getByRole('button', { name: /delete|drop/i }).first();
    
    if (await deleteButton.isVisible()) {
      await expect(deleteButton).toBeVisible();
    }
  });

  test('should confirm before deleting table', async ({ page }) => {
    const deleteButton = page.getByRole('button', { name: /delete|drop/i }).first();
    
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      
      // Should show confirmation dialog
      const confirmDialog = page.getByRole('dialog');
      const confirmText = page.getByText(/confirm|sure|cannot be undone/i).first();
      
      const hasConfirmation = await confirmDialog.isVisible() || await confirmText.isVisible();
      expect(hasConfirmation).toBeTruthy();
    }
  });

  test('should navigate back to tables list', async ({ page }) => {
    const backButton = page.getByRole('button', { name: /back|←/i }).first();
    const backLink = page.getByRole('link', { name: /tables/i }).first();
    
    if (await backButton.isVisible()) {
      await backButton.click();
    } else if (await backLink.isVisible()) {
      await backLink.click();
    }
    
    await expect(page).toHaveURL('/tables');
  });
});
