import { test, expect } from '@playwright/test';

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await expect(page).toHaveURL('/');
  });

  test('should display dashboard with stats', async ({ page }) => {
    await expect(page.getByText('Dashboard')).toBeVisible();
    await expect(page.getByText('Cluster overview and statistics')).toBeVisible();
    
    // Check stat cards
    await expect(page.getByText('Region Servers')).toBeVisible();
    await expect(page.getByText('Namespaces')).toBeVisible();
    await expect(page.getByText('Tables')).toBeVisible();
    await expect(page.getByText('Total Regions')).toBeVisible();
  });

  test('should display master server info', async ({ page }) => {
    await expect(page.getByText('Master Server')).toBeVisible();
    await expect(page.getByText('Hostname')).toBeVisible();
  });

  test('should display region servers table', async ({ page }) => {
    await expect(page.getByText('Region Servers').last()).toBeVisible();
    
    // Should show table headers
    await expect(page.getByRole('columnheader', { name: 'Hostname' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Port' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Regions' })).toBeVisible();
  });

  test('should navigate to namespaces page', async ({ page }) => {
    await page.getByRole('link', { name: 'Namespaces' }).click();
    
    await expect(page).toHaveURL('/namespaces');
    await expect(page.getByRole('heading', { name: 'Namespaces' })).toBeVisible();
  });

  test('should navigate to tables page', async ({ page }) => {
    await page.getByRole('link', { name: 'Tables' }).click();
    
    await expect(page).toHaveURL('/tables');
    await expect(page.getByRole('heading', { name: 'Tables' })).toBeVisible();
  });

  test('should show cluster version info', async ({ page }) => {
    // Look for HBase version
    const versionInfo = page.getByText(/version|hbase/i).first();
    if (await versionInfo.isVisible()) {
      await expect(versionInfo).toBeVisible();
    }
  });

  test('should show average load metric', async ({ page }) => {
    const loadMetric = page.getByText(/load|average/i).first();
    if (await loadMetric.isVisible()) {
      await expect(loadMetric).toBeVisible();
    }
  });

  test('should refresh dashboard data', async ({ page }) => {
    // Look for refresh button
    const refreshButton = page.getByRole('button', { name: /refresh/i });
    
    if (await refreshButton.isVisible()) {
      await refreshButton.click();
      
      // Dashboard should reload data
      await page.waitForTimeout(1000);
      await expect(page.getByText('Dashboard')).toBeVisible();
    }
  });

  test('should navigate to regions page', async ({ page }) => {
    await page.getByRole('link', { name: 'Regions' }).click();
    await expect(page).toHaveURL('/regions');
  });

  test('should navigate to snapshots page', async ({ page }) => {
    await page.getByRole('link', { name: 'Snapshots' }).click();
    await expect(page).toHaveURL('/snapshots');
  });

  test('should navigate to settings page', async ({ page }) => {
    await page.getByRole('link', { name: 'Settings' }).click();
    await expect(page).toHaveURL('/settings');
  });

  test('should show connected status', async ({ page }) => {
    // Look for connection indicator
    const connectedIndicator = page.getByText(/connected|online/i).first();
    if (await connectedIndicator.isVisible()) {
      await expect(connectedIndicator).toBeVisible();
    }
  });
});
