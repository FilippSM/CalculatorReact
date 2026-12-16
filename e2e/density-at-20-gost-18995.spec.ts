import { test, expect } from '@playwright/test'

test.describe('Density at 20 °C GOST 18995.1', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных плотности по ГОСТ 18995.1 видна.
   * Opens the CalcX protocol and verifies that the GOST 18995.1 density data table is visible.
   */
  test('shows density at 20 GOST 18995.1 data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(
      page.getByRole('table', { name: 'Данные плотности при 20 °C ГОСТ 18995.1' }),
    ).toBeVisible()
  })

  /**
   * Вводит плотность двух параллелей и проверяет среднее 1,071 и повторяемость 0,000.
   * Enters density for two measurements and verifies average 1,071 and repeatability 0,000.
   */
  test('calculates average after entering density measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: 'Данные плотности при 20 °C ГОСТ 18995.1' })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0: ρ₁; 1: ρ₂; 2: повторяемость; 3: среднее ρср
    // 0: ρ₁; 1: ρ₂; 2: repeatability; 3: average density
    await inputs.nth(0).fill('1,071')
    await inputs.nth(1).fill('1,071')

    await expect(inputs.nth(2)).toHaveValue('0,000')
    await expect(inputs.nth(3)).toHaveValue('1,071')
  })
})
