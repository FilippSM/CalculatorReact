import { test, expect } from '@playwright/test'

test.describe('Density at 20 °C GOST 3900', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных плотности видна.
   * Opens the CalcX protocol and verifies that the density data table is visible.
   */
  test('shows density at 20 data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(
      page.getByRole('table', { name: 'Данные плотности при 20 °C ГОСТ 3900' }),
    ).toBeVisible()
  })

  /**
   * Вводит плотность и температуру двух параллелей и проверяет среднее 865,1.
   * Enters density and temperature for two measurements and verifies that the average is 865,1.
   */
  test('calculates average after entering density measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: 'Данные плотности при 20 °C ГОСТ 3900' })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0–1: ρ₁/t₁; 4–5: ρ₂/t₂; 8: повторяемость; 9: среднее ρср
    // 0–1: ρ₁/t₁; 4–5: ρ₂/t₂; 8: repeatability; 9: average density
    await inputs.nth(0).fill('863,0')
    await inputs.nth(1).fill('21,0')
    await inputs.nth(4).fill('863,0')
    await inputs.nth(5).fill('21,0')

    await expect(inputs.nth(2)).toHaveValue('863,7')
    await expect(inputs.nth(3)).toHaveValue('865,1')
    await expect(inputs.nth(8)).toHaveValue('0,0')
    await expect(inputs.nth(9)).toHaveValue('865,1')
  })
})
