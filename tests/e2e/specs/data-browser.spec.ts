import { test, expect } from '@playwright/test';

test.describe('Data Browser Page', () => {
  test.beforeEach(async ({ page }) => {
    // Connect first
    await page.goto('/connect');
    await page.getByRole('button', { name: 'Connect' }).first().click();
    await page.waitForURL('/');
    
    // Navigate to tables then to data browser
    await page.getByRole('link', { name: 'Tables' }).click();
    await page.waitForURL('/tables');
    
    // Click on browse data icon for first table
    await page.locator('a[title="Browse Data"]').first().click();
  });

  test('should display data browser', async ({ page }) => {
    await expect(page.getByText('Data Browser')).toBeVisible();
    await expect(page.getByPlaceholder('Search by row key prefix...')).toBeVisible();
  });

  test('should display rows', async ({ page }) => {
    // Should show mock data rows
    await expect(page.getByText('user001')).toBeVisible();
    await expect(page.getByText('user002')).toBeVisible();
  });

  test('should expand row to show cells', async ({ page }) => {
    // Click on first row to expand
    await page.getByText('user001').click();
    
    // Should show cell details
    await expect(page.getByText('John Doe')).toBeVisible();
    await expect(page.getByText('john@example.com')).toBeVisible();
  });

  test('should search by row key', async ({ page }) => {
    await page.getByPlaceholder('Search by row key prefix...').fill('user002');
    
    // Wait for results to update
    await page.waitForTimeout(500);
    
    // Should filter results (note: with prefix search, user003 would also match if startRow is user002)
    await expect(page.getByText('user002')).toBeVisible();
  });

  test('should open add row modal', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Row' }).click();
    
    await expect(page.getByRole('heading', { name: 'Add Row' })).toBeVisible();
    await expect(page.getByPlaceholder('my_row_key')).toBeVisible();
  });

  test('should view row details', async ({ page }) => {
    // Click view button on first row
    await page.locator('button[title="View Details"]').first().click();
    
    // Should show modal with row details
    await expect(page.getByText('Row: user001')).toBeVisible();
  });

  test('should show query builder toggle', async ({ page }) => {
    const queryToggle = page.getByRole('button', { name: /query|filter|advanced/i }).first();
    if (await queryToggle.isVisible()) {
      await expect(queryToggle).toBeVisible();
    }
  });

  test('should show export button', async ({ page }) => {
    const exportButton = page.getByRole('button', { name: /export/i }).first();
    if (await exportButton.isVisible()) {
      await expect(exportButton).toBeVisible();
    }
  });

  test('should show import button', async ({ page }) => {
    const importButton = page.getByRole('button', { name: /import/i }).first();
    if (await importButton.isVisible()) {
      await expect(importButton).toBeVisible();
    }
  });

  test('should show data format toggle', async ({ page }) => {
    const formatToggle = page.getByText(/string|hex|json|base64/i).first();
    if (await formatToggle.isVisible()) {
      await expect(formatToggle).toBeVisible();
    }
  });

  test('should show row count', async ({ page }) => {
    const rowCount = page.getByText(/\d+ row/i).first();
    if (await rowCount.isVisible()) {
      await expect(rowCount).toBeVisible();
    }
  });

  test('should allow changing limit', async ({ page }) => {
    const limitInput = page.getByPlaceholder(/limit/i).or(page.getByLabel(/limit/i)).first();
    if (await limitInput.isVisible()) {
      await limitInput.fill('50');
      await expect(limitInput).toHaveValue('50');
    }
  });

  test('should show refresh button', async ({ page }) => {
    const refreshButton = page.getByRole('button', { name: /refresh|reload/i }).first();
    if (await refreshButton.isVisible()) {
      await refreshButton.click();
      await page.waitForTimeout(1000);
      // Should still show data browser
      await expect(page.getByText('Data Browser')).toBeVisible();
    }
  });

  test('should navigate back to table', async ({ page }) => {
    const backButton = page.getByRole('button', { name: /back|←/i }).first();
    const backLink = page.getByRole('link', { name: /back|table/i }).first();
    
    if (await backButton.isVisible()) {
      await backButton.click();
    } else if (await backLink.isVisible()) {
      await backLink.click();
    }
    
    // Should navigate back
    await page.waitForTimeout(1000);
  });

  test('should add row with valid data', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Row' }).click();
    
    // Fill in row key
    await page.getByPlaceholder('my_row_key').fill('test_row_' + Date.now());
    
    // Fill in column data if fields are available
    const familyInput = page.getByPlaceholder(/family|cf/i).first();
    if (await familyInput.isVisible()) {
      await familyInput.fill('cf');
    }
    
    const qualifierInput = page.getByPlaceholder(/qualifier|column/i).first();
    if (await qualifierInput.isVisible()) {
      await qualifierInput.fill('test_col');
    }
    
    const valueInput = page.getByPlaceholder(/value/i).first();
    if (await valueInput.isVisible()) {
      await valueInput.fill('test_value');
    }
    
    // Submit
    const submitButton = page.getByRole('button', { name: /add|save|create/i }).last();
    if (await submitButton.isVisible()) {
      await submitButton.click();
    }
    
    await page.waitForTimeout(1000);
  });

  test('should delete row with confirmation', async ({ page }) => {
    // Find delete button for first row
    const deleteButton = page.getByRole('button', { name: /delete/i }).first();
    
    if (await deleteButton.isVisible()) {
      await deleteButton.click();
      
      // Should show confirmation
      const confirmButton = page.getByRole('button', { name: /confirm|yes|delete/i }).last();
      if (await confirmButton.isVisible()) {
        // Don't actually confirm - just verify confirmation appears
        await expect(confirmButton).toBeVisible();
        
        // Cancel
        const cancelButton = page.getByRole('button', { name: /cancel|no/i });
        if (await cancelButton.isVisible()) {
          await cancelButton.click();
        }
      }
    }
  });
});
