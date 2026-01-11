import { test, expect } from '@playwright/test';

test.describe('Connection Page', () => {
  test('should display connection page initially', async ({ page }) => {
    await page.goto('/connect');
    
    await expect(page.getByText('Connect to HBase')).toBeVisible();
    await expect(page.getByText('Select a saved connection or add a new one')).toBeVisible();
  });

  test('should show default local connection', async ({ page }) => {
    await page.goto('/connect');
    
    await expect(page.getByText('Local HBase')).toBeVisible();
    await expect(page.getByText('localhost:9090')).toBeVisible();
  });

  test('should test connection successfully', async ({ page }) => {
    await page.goto('/connect');
    
    // Click test button on the first connection
    await page.getByRole('button', { name: 'Test' }).first().click();
    
    // Should show success toast
    await expect(page.getByText('Connection successful')).toBeVisible({ timeout: 5000 });
  });

  test('should connect and redirect to dashboard', async ({ page }) => {
    await page.goto('/connect');
    
    // Click connect button
    await page.getByRole('button', { name: 'Connect' }).first().click();
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Dashboard')).toBeVisible();
  });

  test('should open add connection modal', async ({ page }) => {
    await page.goto('/connect');
    
    await page.getByText('Add New Connection').click();
    
    await expect(page.getByRole('heading', { name: 'Add Connection' })).toBeVisible();
    await expect(page.getByPlaceholder('My HBase Cluster')).toBeVisible();
  });

  test('should add new connection', async ({ page }) => {
    await page.goto('/connect');
    
    await page.getByText('Add New Connection').click();
    
    // Fill form
    await page.getByPlaceholder('My HBase Cluster').fill('Test Cluster');
    await page.getByPlaceholder('localhost').fill('test.hbase.com');
    await page.getByPlaceholder('9090').fill('9091');
    
    // Submit
    await page.getByRole('button', { name: 'Add Connection' }).click();
    
    // Should show new connection
    await expect(page.getByText('Test Cluster')).toBeVisible();
    await expect(page.getByText('test.hbase.com:9091')).toBeVisible();
  });
});
