import { test, expect } from '@playwright/test'

const DATA_TABLE = 'Данные температуры застывания ГОСТ 20287'

test.describe('Freezing point GOST 20287 method B', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных температуры застывания видна.
   * Opens the CalcX protocol and verifies that the freezing point data table is visible.
   */
  test('shows freezing point data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(page.getByRole('table', { name: DATA_TABLE })).toBeVisible()
  })

  /**
   * Для данных протокола показывает температуру застывания −24 °C.
   * Поля r и tср только для чтения.
   */
  test('shows freezing point for protocol test data', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0: t₁; 1: t₂; 2: r; 3: tср
    await expect(inputs.nth(0)).toHaveValue('-24')
    await expect(inputs.nth(1)).toHaveValue('-24')
    await expect(inputs.nth(2)).toHaveValue('0')
    await expect(inputs.nth(3)).toHaveValue('-24')

    await expect(inputs.nth(2)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(3)).toHaveAttribute('readonly', '')
  })

  /**
   * Вводит температуру двух измерений и проверяет повторяемость и среднее.
   */
  test('calculates average after entering freezing point measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('-24')
    await inputs.nth(1).fill('-25')

    await expect(inputs.nth(2)).toHaveValue('1')
    await expect(inputs.nth(3)).toHaveValue('-24')
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test('shows repeatability error when difference exceeds the limit', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: DATA_TABLE })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    await inputs.nth(0).fill('-24')
    await inputs.nth(1).fill('-27')

    await expect(inputs.nth(2)).toHaveValue('3 > r=2 (Error)')
    await expect(inputs.nth(3)).toHaveValue('-25')
  })
})
