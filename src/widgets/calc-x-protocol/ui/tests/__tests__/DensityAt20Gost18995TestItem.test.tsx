import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { DensityAt20Gost18995TestItem } from "../DensityAt20Gost18995TestItem"

/**
 * Пустые исходные значения — до ввода.
 * Empty source values — before input.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  densityAt20Gost18995FirstRho: "",
  densityAt20Gost18995SecondRho: "",
}

/**
 * Рендерит DensityAt20Gost18995TestItem с управляемым formData для RTL-тестов.
 * Renders DensityAt20Gost18995TestItem with controlled formData for RTL tests.
 */
const renderDensityAt20Gost18995 = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <DensityAt20Gost18995TestItem
        number={1}
        formData={formData}
        updateTestData={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
      />
    )
  }

  render(<Wrapper />)
  return within(screen.getByRole("table"))
}

/**
 * Индексы input в таблице данных:
 * 0: ρ₁, 1: ρ₂, 2: повторяемость, 3: среднее.
 * Input indexes in the data table:
 * 0: ρ₁, 1: ρ₂, 2: repeatability, 3: average.
 */
const getTableInputs = (table: ReturnType<typeof within>) => {
  const inputs = table.getAllByRole("textbox")
  return {
    firstRho: inputs[0],
    secondRho: inputs[1],
    repeatability: inputs[2],
    average: inputs[3],
  }
}

const fillMeasurements = async (
  user: ReturnType<typeof userEvent.setup>,
  table: ReturnType<typeof within>,
  measurements: [string, string],
) => {
  const { firstRho, secondRho } = getTableInputs(table)

  await user.type(firstRho, measurements[0])
  await user.type(secondRho, measurements[1])
}

describe("DensityAt20Gost18995TestItem", () => {
  /**
   * При пустых исходных значениях результаты расчёта пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const table = renderDensityAt20Gost18995()
    const { repeatability, average } = getTableInputs(table)

    expect(screen.getByDisplayValue(initialTestData.densityAt20Gost18995TestName)).toBeInTheDocument()

    for (const field of [repeatability, average]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /**
   * После ввода плотности показывает повторяемость и среднее.
   */
  test("shows calculated results after typing measurements", async () => {
    const user = userEvent.setup()
    const table = renderDensityAt20Gost18995()

    await fillMeasurements(user, table, ["1,071", "1,071"])

    await waitFor(() => {
      expect(getTableInputs(table).average).toHaveValue("1,071")
    })
    expect(getTableInputs(table).repeatability).toHaveValue("0,000")
  })

  /**
   * Показывает повторяемость в пределах нормы r=0,001.
   */
  test("shows repeatability within the limit", async () => {
    const user = userEvent.setup()
    const table = renderDensityAt20Gost18995()

    await fillMeasurements(user, table, ["1,070", "1,071"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("0,001")
    })
    expect(getTableInputs(table).average).toHaveValue("1,071")
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderDensityAt20Gost18995()

    await fillMeasurements(user, table, ["1,071", "1,073"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("0,002 > r=0,001 (Error)")
    })
  })
})
