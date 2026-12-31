import { test, expect } from '@playwright/test'

const DATA_TABLE = 'Данные температуры кипения ГОСТ 18995.6'

test.describe('Boiling point GOST 18995.6', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных температуры кипения видна.
   */
  test('shows boiling point data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(page.getByRole('table', { name: DATA_TABLE })).toBeVisible()
  })

  /**
   * Для данных протокола показывает температуру кипения 246,3 °C.
   * Поля r и tср только для чтения.
   */
  test('shows boiling point for protocol test data', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0: X₀ первого измерения; 1: X₀ второго измерения; 2: r; 3: tср
    await expect(inputs.nth(0)).toHaveValue('246,21')
    await expect(inputs.nth(1)).toHaveValue('246,40')
    await expect(inputs.nth(2)).toHaveValue('0,19')
    await expect(inputs.nth(3)).toHaveValue('246,3')

    await expect(inputs.nth(2)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(3)).toHaveAttribute('readonly', '')
  })

  /**
   * Для табличных данных 120,00 и 120,01 показывает повторяемость 0,01 и среднее 120,0.
   */
  test('calculates average for 120,00 and 120,01 measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('120,00')
    await inputs.nth(1).fill('120,01')

    await expect(inputs.nth(2)).toHaveValue('0,01')
    await expect(inputs.nth(3)).toHaveValue('120,0')
  })

  /**
   * Вводит температуру двух измерений и проверяет повторяемость и среднее.
   */
  test('calculates average after entering boiling point measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('246,21')
    await inputs.nth(1).fill('246,30')

    await expect(inputs.nth(2)).toHaveValue('0,09')
    await expect(inputs.nth(3)).toHaveValue('246,3')
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test('shows repeatability error when difference exceeds the limit', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('246,21')
    await inputs.nth(1).fill('246,42')

    await expect(inputs.nth(2)).toHaveValue('0,21 > r=0,2 (Error)')
    await expect(inputs.nth(3)).toHaveValue('246,3')
  })
})
