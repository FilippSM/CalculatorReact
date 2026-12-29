import { test, expect } from '@playwright/test'

const DATA_TABLE = 'Данные температуры текучести ГОСТ 20287'

test.describe('Pour point GOST 20287 method A', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных температуры текучести видна.
   * Opens the CalcX protocol and verifies that the pour point data table is visible.
   */
  test('shows pour point data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(page.getByRole('table', { name: DATA_TABLE })).toBeVisible()
  })

  /**
   * Для данных протокола показывает температуру текучести −21 °C.
   * Поля r и tср только для чтения.
   */
  test('shows pour point for protocol test data', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0: t₁; 1: t₂; 2: r; 3: tср
    await expect(inputs.nth(0)).toHaveValue('-21')
    await expect(inputs.nth(1)).toHaveValue('-21')
    await expect(inputs.nth(2)).toHaveValue('0')
    await expect(inputs.nth(3)).toHaveValue('-21')

    await expect(inputs.nth(2)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(3)).toHaveAttribute('readonly', '')
  })

  /**
   * Вводит температуру двух измерений и проверяет повторяемость и среднее.
   */
  test('calculates average after entering pour point measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('-21')
    await inputs.nth(1).fill('-24')

    await expect(inputs.nth(2)).toHaveValue('3')
    await expect(inputs.nth(3)).toHaveValue('-22')
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test('shows repeatability error when difference exceeds the limit', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('-21')
    await inputs.nth(1).fill('-28')

    await expect(inputs.nth(2)).toHaveValue('7 > r=6 (Error)')
    await expect(inputs.nth(3)).toHaveValue('-24')
  })
})
