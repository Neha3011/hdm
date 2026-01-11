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
});
