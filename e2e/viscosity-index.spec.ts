import { test, expect, type Page } from '@playwright/test'

const TEST_SECTION = '#calc-x-test-viscosityIndex'
const DATA_TABLE = 'Данные индекса вязкости ГОСТ 25371'
const MEASUREMENTS_TABLE_100 = 'Данные кинематической вязкости при 100°C ГОСТ 33'
const MEASUREMENTS_TABLE_40 = 'Данные кинематической вязкости при 40°С ГОСТ 33'

const PROTOCOL_VISCOSITY_100 = '7,333'
const PROTOCOL_VISCOSITY_40 = '36,83'
const PROTOCOL_VISCOSITY_INDEX = '169'

/** Индексы времени истечения в таблице измерений ГОСТ 33: 0–1 и 7–8. */
const FLOW_TIME_INDEXES = [0, 1, 7, 8] as const

const getViscosityIndexInputs = (page: Page) =>
  page.getByRole('table', { name: DATA_TABLE }).getByRole('textbox')

const clearFlowTimes = async (page: Page, tableName: string) => {
  const table = page.getByRole('table', { name: tableName })
  await table.scrollIntoViewIfNeeded()

  const inputs = table.getByRole('textbox')
  for (const index of FLOW_TIME_INDEXES) {
    await inputs.nth(index).fill('')
  }
}

test.describe('Viscosity index GOST 25371', () => {
  /**
   * Открывает протокол CalcX и проверяет, что таблица данных индекса вязкости видна.
   * Opens the CalcX protocol and verifies that the viscosity index data table is visible.
   */
  test('shows viscosity index data table', async ({ page }) => {
    await page.goto('/#/calcX')

    await expect(page.getByRole('table', { name: DATA_TABLE })).toBeVisible()
  })

  /**
   * Для данных протокола показывает ν₁₀₀, ν₄₀ и индекс вязкости.
   * Поля только для чтения.
   */
  test('shows viscosity index for protocol test data', async ({ page }) => {
    await page.goto('/#/calcX')

    const section = page.locator(TEST_SECTION)
    await section.scrollIntoViewIfNeeded()

    const inputs = getViscosityIndexInputs(page)
    // 0: ν₁₀₀; 1: ν₄₀; 2: ИВ
    await expect(inputs.nth(0)).toHaveValue(PROTOCOL_VISCOSITY_100)
    await expect(inputs.nth(1)).toHaveValue(PROTOCOL_VISCOSITY_40)
    await expect(inputs.nth(2)).toHaveValue(PROTOCOL_VISCOSITY_INDEX)

    await expect(inputs.nth(0)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(1)).toHaveAttribute('readonly', '')
    await expect(inputs.nth(2)).toHaveAttribute('readonly', '')
  })

  /**
   * Если очистить время истечения при 100 °C, индекс вязкости не считается.
   */
  test('keeps viscosity index empty when 100C viscosity is missing', async ({ page }) => {
    await page.goto('/#/calcX')
    await clearFlowTimes(page, MEASUREMENTS_TABLE_100)

    const inputs = getViscosityIndexInputs(page)
    await page.locator(TEST_SECTION).scrollIntoViewIfNeeded()

    await expect(inputs.nth(0)).toHaveValue('')
    await expect(inputs.nth(1)).toHaveValue(PROTOCOL_VISCOSITY_40)
    await expect(inputs.nth(2)).toHaveValue('')
  })

  /**
   * Если очистить время истечения при 40 °C, индекс вязкости не считается.
   */
  test('keeps viscosity index empty when 40C viscosity is missing', async ({ page }) => {
    await page.goto('/#/calcX')
    await clearFlowTimes(page, MEASUREMENTS_TABLE_40)

    const inputs = getViscosityIndexInputs(page)
    await page.locator(TEST_SECTION).scrollIntoViewIfNeeded()

    await expect(inputs.nth(0)).toHaveValue(PROTOCOL_VISCOSITY_100)
    await expect(inputs.nth(1)).toHaveValue('')
    await expect(inputs.nth(2)).toHaveValue('')
  })
})
