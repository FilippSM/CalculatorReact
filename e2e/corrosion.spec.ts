import { test, expect } from '@playwright/test'

const FIRST_TABLE = 'Первое измерение коррозии ГОСТ 28084'
const SECOND_TABLE = 'Второе измерение коррозии ГОСТ 28084'
const THIRD_TABLE = 'Третье измерение коррозии ГОСТ 28084'
const RESULTS_TABLE = 'Результаты коррозии ГОСТ 28084'

test.describe('Corrosion GOST 28084', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблицы коррозии видны.
   * Opens the CalcX protocol and verifies that the corrosion tables are visible.
   */
  test('shows corrosion data tables', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(page.getByRole('table', { name: FIRST_TABLE })).toBeVisible()
    await expect(page.getByRole('table', { name: SECOND_TABLE })).toBeVisible()
    await expect(page.getByRole('table', { name: THIRD_TABLE })).toBeVisible()
    await expect(page.getByRole('table', { name: RESULTS_TABLE })).toBeVisible()
  })

  /**
   * Для данных протокола показывает скорость коррозии меди 1,1 г/м²·сут.
   * Поля Δ, I, r и Iср только для чтения.
   */
  test('shows corrosion results for protocol test data', async ({ page }) => {
    await page.goto('/#/calcX')

    const first = page.getByRole('table', { name: FIRST_TABLE })
    const results = page.getByRole('table', { name: RESULTS_TABLE })
    await first.scrollIntoViewIfNeeded()

    const firstInputs = first.getByRole('textbox')
    const resultInputs = results.getByRole('textbox')
    // Медь, первое измерение: 0: t; 4: m₁; 5: m₂; 6: Δ; 7: I
    // Результаты меди: 0: t; 1: r; 2: Iср
    await expect(firstInputs.nth(0)).toHaveValue('74')
    await expect(firstInputs.nth(4)).toHaveValue('30,6999')
    await expect(firstInputs.nth(5)).toHaveValue('30,6987')
    await expect(firstInputs.nth(6)).toHaveValue('-0,0012')
    await expect(firstInputs.nth(7)).toHaveValue('1,1')
    await expect(resultInputs.nth(1)).toHaveValue('0,0')
    await expect(resultInputs.nth(2)).toHaveValue('1,1')

    await expect(firstInputs.nth(6)).toHaveAttribute('readonly', '')
    await expect(firstInputs.nth(7)).toHaveAttribute('readonly', '')
    await expect(resultInputs.nth(1)).toHaveAttribute('readonly', '')
    await expect(resultInputs.nth(2)).toHaveAttribute('readonly', '')
  })

  /**
   * Меняет массу меди после третьего измерения и проверяет I, повторяемость и среднее.
   */
  test('calculates average after entering corrosion measurements', async ({ page }) => {
    await page.goto('/#/calcX')

    const third = page.getByRole('table', { name: THIRD_TABLE })
    const results = page.getByRole('table', { name: RESULTS_TABLE })
    await third.scrollIntoViewIfNeeded()

    // Медь, третье измерение: 5: m₂; 7: I. Результаты меди: 1: r; 2: Iср
    await third.getByRole('textbox').nth(5).fill('30,6983')

    await expect(third.getByRole('textbox').nth(7)).toHaveValue('1,4')
    await expect(results.getByRole('textbox').nth(1)).toHaveValue('0,3')
    await expect(results.getByRole('textbox').nth(2)).toHaveValue('1,2')
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test('shows repeatability error when difference exceeds the limit', async ({ page }) => {
    await page.goto('/#/calcX')

    const third = page.getByRole('table', { name: THIRD_TABLE })
    const results = page.getByRole('table', { name: RESULTS_TABLE })
    await third.scrollIntoViewIfNeeded()

    await third.getByRole('textbox').nth(5).fill('30,6971')

    await expect(third.getByRole('textbox').nth(7)).toHaveValue('2,5')
    await expect(results.getByRole('textbox').nth(1)).toHaveValue('1,4 > r=0,8 (Error)')
    await expect(results.getByRole('textbox').nth(2)).toHaveValue('1,6')
  })
})
