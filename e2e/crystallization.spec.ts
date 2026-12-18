import { test, expect } from '@playwright/test'

test.describe('Crystallization GOST 18995.5', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных температуры кристаллизации видна.
   * Opens the CalcX protocol and verifies that the crystallization data table is visible.
   */
  test('shows crystallization data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(
      page.getByRole('table', { name: 'Данные температуры кристаллизации ГОСТ 18995.5' }),
    ).toBeVisible()
  })

  /**
   * Вводит температуру двух параллелей и проверяет среднее -14,8 и повторяемость 0,2.
   * Enters temperature for two measurements and verifies average -14,8 and repeatability 0,2.
   */
  test('calculates average after entering temperature measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', {
      name: 'Данные температуры кристаллизации ГОСТ 18995.5',
    })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0: tк.1; 1: tк.2; 2: повторяемость; 3: среднее
    // 0: tк.1; 1: tк.2; 2: repeatability; 3: average
    await inputs.nth(0).fill('-14,7')
    await inputs.nth(1).fill('-14,9')

    await expect(inputs.nth(2)).toHaveValue('0,2')
    await expect(inputs.nth(3)).toHaveValue('-14,8')
  })
})
