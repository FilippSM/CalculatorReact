import { test, expect, type Page } from '@playwright/test'

const TEST_SECTION = '#calc-x-test-kinematicViscosity40'
const MEASUREMENTS_TABLE = 'Данные кинематической вязкости при 40°С ГОСТ 33'
const RESULTS_TABLE = 'Результаты кинематической вязкости при 40°С ГОСТ 33'
const VISCOMETER_OPTION = '3389, диаметр: 1.16'
const VISCOMETER_CONSTANT = '0.11222'

/** Выбирает вискозиметр 3389, чтобы постоянная была 0,11222 как в unit-тестах. */
const selectViscometerConstant = async (page: Page) => {
  const section = page.locator(TEST_SECTION)
  await section.scrollIntoViewIfNeeded()
  // 0: прецизионность; 1: вискозиметр. У combobox нет accessible name.
  await section.getByRole('combobox').nth(1).click()
  await page.getByRole('option', { name: VISCOMETER_OPTION }).click()

  const measurements = page.getByRole('table', { name: MEASUREMENTS_TABLE })
  await expect(measurements.getByRole('textbox').nth(3)).toHaveValue(VISCOMETER_CONSTANT)
  await expect(measurements.getByRole('textbox').nth(10)).toHaveValue(VISCOMETER_CONSTANT)
}

test.describe('Kinematic viscosity at 40 °C GOST 33', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблицы данных и результатов вязкости при 40 °C видны.
   * Opens the CalcX protocol and verifies that the 40 °C viscosity data and results tables are visible.
   */
  test('shows kinematic viscosity at 40 data tables', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(page.getByRole('table', { name: MEASUREMENTS_TABLE })).toBeVisible()
    await expect(page.getByRole('table', { name: RESULTS_TABLE })).toBeVisible()
  })

  /**
   * Вводит время истечения двух измерений и проверяет tср, ν, определяемость, среднее и повторяемость.
   * Enters flow times for two measurements and verifies averages, viscosity, determinability and repeatability.
   */
  test('calculates viscosity results after entering flow times', async ({ page }) => {
    await page.goto('/#/calcX')
    await selectViscometerConstant(page)

    const measurements = page.getByRole('table', { name: MEASUREMENTS_TABLE })
    const results = page.getByRole('table', { name: RESULTS_TABLE })
    await measurements.scrollIntoViewIfNeeded()

    const measurementInputs = measurements.getByRole('textbox')
    const resultInputs = results.getByRole('textbox')
    // 0–1: t₁/t₂ первого измерения; 2–3: номер/постоянная вискозиметра;
    // 4: d; 5: tср; 6: ν₁; 7–8: t₁/t₂ второго измерения; 11: d; 12: tср; 13: ν₂
    // 0–1: first t₁/t₂; 2–3: viscometer number/constant;
    // 4: d; 5: t average; 6: ν₁; 7–8: second t₁/t₂; 11: d; 12: t average; 13: ν₂
    await measurementInputs.nth(0).fill('327,90')
    await measurementInputs.nth(1).fill('327,91')
    await measurementInputs.nth(7).fill('327,81')
    await measurementInputs.nth(8).fill('328,02')

    await expect(measurementInputs.nth(5)).toHaveValue('327,90')
    await expect(measurementInputs.nth(12)).toHaveValue('327,91')
    await expect(measurementInputs.nth(6)).toHaveValue('36,7969')
    await expect(measurementInputs.nth(13)).toHaveValue('36,7981')
    await expect(measurementInputs.nth(4)).toHaveValue('0,00')
    await expect(measurementInputs.nth(11)).toHaveValue('0,06')
    await expect(resultInputs.nth(0)).toHaveValue('0,00')
    await expect(resultInputs.nth(1)).toHaveValue('36,80')
  })

  /**
   * Показывает повторяемость в пределах нормы r.
   * Shows repeatability within the r limit.
   */
  test('shows repeatability within the limit', async ({ page }) => {
    await page.goto('/#/calcX')
    await selectViscometerConstant(page)

    const measurements = page.getByRole('table', { name: MEASUREMENTS_TABLE })
    const results = page.getByRole('table', { name: RESULTS_TABLE })
    await measurements.scrollIntoViewIfNeeded()

    const measurementInputs = measurements.getByRole('textbox')
    await measurementInputs.nth(0).fill('327,90')
    await measurementInputs.nth(1).fill('327,91')
    await measurementInputs.nth(7).fill('327,81')
    await measurementInputs.nth(8).fill('328,02')

    await expect(results.getByRole('textbox').nth(0)).toHaveValue('0,00')
    await expect(results.getByRole('textbox').nth(1)).toHaveValue('36,80')
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   * Shows a repeatability error when the difference exceeds the limit.
   */
  test('shows repeatability error when difference exceeds the limit', async ({ page }) => {
    await page.goto('/#/calcX')
    await selectViscometerConstant(page)

    const measurements = page.getByRole('table', { name: MEASUREMENTS_TABLE })
    const results = page.getByRole('table', { name: RESULTS_TABLE })
    await measurements.scrollIntoViewIfNeeded()

    const measurementInputs = measurements.getByRole('textbox')
    await measurementInputs.nth(0).fill('327,90')
    await measurementInputs.nth(1).fill('327,91')
    await measurementInputs.nth(7).fill('340,00')
    await measurementInputs.nth(8).fill('340,00')

    await expect(results.getByRole('textbox').nth(0)).toHaveValue('3,62 > r=0,26 (Error)')
  })
})
