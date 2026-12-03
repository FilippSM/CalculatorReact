import { test, expect } from '@playwright/test'

test.describe('Mechanical impurities GOST 6370', () => {
  /** Открывает протокол CalcX и проверяет, что таблица данных мех. примесей видна. */
  test('shows mechanical impurities data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(
      page.getByRole('table', { name: 'Данные механических примесей ГОСТ 6370' }),
    ).toBeVisible()
  })

  /** Вводит массы двух параллелей и проверяет среднее 0,0019. */
  test('calculates average after entering masses', async ({ page }) => {
    await page.goto('/#/calcX')

    const table = page.getByRole('table', { name: 'Данные механических примесей ГОСТ 6370' })
    await table.scrollIntoViewIfNeeded()

    const inputs = table.getByRole('textbox')
    // 0–2: m₁/m₂/m₃ первой параллели; 4–6: второй; 9: среднее Xср
    await inputs.nth(0).fill('47,0329')
    await inputs.nth(1).fill('47,0315')
    await inputs.nth(2).fill('100,00')
    await inputs.nth(4).fill('46,4218')
    await inputs.nth(5).fill('46,4194')
    await inputs.nth(6).fill('100,00')

    await expect(inputs.nth(9)).toHaveValue('0,0019')
  })
})
