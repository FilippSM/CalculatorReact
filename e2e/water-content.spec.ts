import { test, expect } from '@playwright/test'

const DATA_TABLE = 'Данные содержания воды ГОСТ 2477'

test.describe('Water content GOST 2477', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных содержания воды видна.
   * Opens the CalcX protocol and verifies that the water content data table is visible.
   */
  test('shows water content data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(page.getByRole('table', { name: DATA_TABLE })).toBeVisible()
  })

  /**
   * Для данных протокола показывает нулевое содержание воды.
   * Поля X₁, X₂, r и Xср только для чтения.
   */
  test('shows water content for protocol test data', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0: образец 1; 1: V₀₁; 2: X₁; 3: образец 2; 4: V₀₂; 5: X₂; 6: r; 7: Xср
    await expect(inputs.nth(2)).toHaveValue('0,00')
    await expect(inputs.nth(5)).toHaveValue('0,00')
    await expect(inputs.nth(6)).toHaveValue('0,00')
    await expect(inputs.nth(7)).toHaveValue('0,00')

    await expect(inputs.nth(2)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(5)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(6)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(7)).toHaveAttribute('readonly', '')
  })

  /**
   * Вводит объём образца и воды двух параллелей и проверяет X₁, X₂, r и среднее.
   */
  test('calculates average after entering water content measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('100')
    await inputs.nth(1).fill('1,00')
    await inputs.nth(3).fill('100')
    await inputs.nth(4).fill('1,10')

    await expect(inputs.nth(2)).toHaveValue('1,00')
    await expect(inputs.nth(5)).toHaveValue('1,10')
    await expect(inputs.nth(6)).toHaveValue('0,10')
    await expect(inputs.nth(7)).toHaveValue('1,05')
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test('shows repeatability error when difference exceeds the limit', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('100')
    await inputs.nth(1).fill('1,00')
    await inputs.nth(3).fill('100')
    await inputs.nth(4).fill('1,11')

    await expect(inputs.nth(6)).toHaveValue('0,11 > r=0,10 (Error)')
    await expect(inputs.nth(7)).toHaveValue('1,06')
  })
})
