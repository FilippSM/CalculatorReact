import { test, expect } from '@playwright/test'

test.describe('Crystallization start GOST 28084', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных температуры начала кристаллизации видна.
   * Opens the CalcX protocol and verifies that the crystallization start data table is visible.
   */
  test('shows crystallization start data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(
      page.getByRole('table', { name: 'Данные температуры начала кристаллизации ГОСТ 28084' }),
    ).toBeVisible()
  })

  /**
   * Вводит температуру двух параллелей и проверяет среднее -20,3 и повторяемость 0,6.
   * Enters temperature for two measurements and verifies average -20,3 and repeatability 0,6.
   */
  test('calculates average after entering temperature measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', {
      name: 'Данные температуры начала кристаллизации ГОСТ 28084',
    })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0: tн.к.1; 1: tн.к.2; 2: повторяемость; 3: среднее
    // 0: tн.к.1; 1: tн.к.2; 2: repeatability; 3: average
    await inputs.nth(0).fill('-20,0')
    await inputs.nth(1).fill('-20,6')

    await expect(inputs.nth(2)).toHaveValue('0,6')
    await expect(inputs.nth(3)).toHaveValue('-20,3')
  })
})
