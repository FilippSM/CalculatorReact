import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { CrystallizationStartTestItem } from "../CrystallizationStartTestItem"

/**
 * Пустые исходные значения — до ввода.
 * Empty source values — before input.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  crystallizationStartFirstT: "",
  crystallizationStartSecondT: "",
}

/**
 * Рендерит CrystallizationStartTestItem с управляемым formData для RTL-тестов.
 * Renders CrystallizationStartTestItem with controlled formData for RTL tests.
 */
const renderCrystallizationStart = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <CrystallizationStartTestItem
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
 * 0: tн.к.1, 1: tн.к.2, 2: повторяемость, 3: среднее.
 * Input indexes in the data table:
 * 0: tн.к.1, 1: tн.к.2, 2: repeatability, 3: average.
 */
const getTableInputs = (table: ReturnType<typeof within>) => {
  const inputs = table.getAllByRole("textbox")
  return {
    firstT: inputs[0],
    secondT: inputs[1],
    repeatability: inputs[2],
    average: inputs[3],
  }
}

const fillMeasurements = async (
  user: ReturnType<typeof userEvent.setup>,
  table: ReturnType<typeof within>,
  measurements: [string, string],
) => {
  const { firstT, secondT } = getTableInputs(table)

  await user.type(firstT, measurements[0])
  await user.type(secondT, measurements[1])
}

describe("CrystallizationStartTestItem", () => {
  /**
   * При пустых исходных значениях результаты расчёта пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const table = renderCrystallizationStart()
    const { repeatability, average } = getTableInputs(table)

    expect(screen.getByDisplayValue(initialTestData.crystallizationStartTestName)).toBeInTheDocument()

    for (const field of [repeatability, average]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /**
   * После ввода температуры показывает повторяемость и среднее.
   */
  test("shows calculated results after typing measurements", async () => {
    const user = userEvent.setup()
    const table = renderCrystallizationStart()

    await fillMeasurements(user, table, ["-20,0", "-20,6"])

    await waitFor(() => {
      expect(getTableInputs(table).average).toHaveValue("-20,3")
    })
    expect(getTableInputs(table).repeatability).toHaveValue("0,6")
  })

  /**
   * Показывает повторяемость в пределах нормы r=2.
   */
  test("shows repeatability within the limit", async () => {
    const user = userEvent.setup()
    const table = renderCrystallizationStart()

    await fillMeasurements(user, table, ["-20,0", "-22,0"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("2,0")
    })
    expect(getTableInputs(table).average).toHaveValue("-21,0")
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderCrystallizationStart()

    await fillMeasurements(user, table, ["-20,0", "-22,5"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("2,5 > r=2 (Error)")
    })
  })
})
