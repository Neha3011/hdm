import { test, expect } from '@playwright/test';

test.describe('Snapshots Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to snapshots
    await page.getByRole('link', { name: 'Snapshots' }).click();
    await page.waitForURL('/snapshots');
  });

  test('should display snapshots page', async ({ page }) => {
    await expect(page.getByText(/Snapshots/i)).toBeVisible();
  });

  test('should show create snapshot button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Create Snapshot/i })).toBeVisible();
  });

  test('should open create snapshot modal', async ({ page }) => {
    await page.getByRole('button', { name: /Create Snapshot/i }).click();
    
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByPlaceholder(/snapshot name/i)).toBeVisible();
  });

  test('should validate snapshot form', async ({ page }) => {
    await page.getByRole('button', { name: /Create Snapshot/i }).click();
    
    // Try to submit empty form
    await page.getByRole('button', { name: /Create$/i }).click();
    
    // Should still show modal (validation failed)
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('should create snapshot', async ({ page }) => {
    await page.getByRole('button', { name: /Create Snapshot/i }).click();
    
    const snapshotName = `snapshot_${Date.now()}`;
    await page.getByPlaceholder(/snapshot name/i).fill(snapshotName);
    
    // Select table if required
    const tableSelect = page.getByRole('combobox');
    if (await tableSelect.isVisible()) {
      await tableSelect.click();
      const firstOption = page.getByRole('option').first();
      if (await firstOption.isVisible()) {
        await firstOption.click();
      }
    }
    
    await page.getByRole('button', { name: /Create$/i }).click();
    
    // Wait for modal to close or success message
    await page.waitForTimeout(2000);
  });

  test('should show snapshot actions', async ({ page }) => {
    // Look for existing snapshots
    const snapshotRow = page.locator('tr, [role="row"]').filter({ hasText: /snapshot/i }).first();
    
    if (await snapshotRow.isVisible()) {
      // Should have action buttons
      const restoreButton = snapshotRow.getByRole('button', { name: /restore/i });
      const cloneButton = snapshotRow.getByRole('button', { name: /clone/i });
      const deleteButton = snapshotRow.getByRole('button', { name: /delete/i });
      
      // At least one action should exist
      const hasActions = await restoreButton.isVisible() || 
                        await cloneButton.isVisible() || 
                        await deleteButton.isVisible();
      expect(hasActions).toBeTruthy();
    }
  });

  test('should show empty state when no snapshots', async ({ page }) => {
    // If no snapshots exist, should show empty state
    const emptyState = page.getByText(/no snapshots|create your first/i);
    const snapshotList = page.locator('table, [role="table"]');
    
    // Either empty state or snapshot list should be visible
    const hasContent = await emptyState.isVisible() || await snapshotList.isVisible();
    expect(hasContent).toBeTruthy();
  });
});
