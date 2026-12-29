import { usePourPointStore } from "@/features/pour-point"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { PourPointTestItem } from "../PourPointTestItem"

/**
 * Пустые исходные значения — до ввода.
 * Empty source values — before input.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  pourPointFirstT1: "",
  pourPointSecondT2: "",
}

/**
 * Рендерит PourPointTestItem с управляемым formData для RTL-тестов.
 * Renders PourPointTestItem with controlled formData for RTL tests.
 */
const renderPourPoint = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <PourPointTestItem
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
 * 0: t₁, 1: t₂, 2: повторяемость, 3: среднее.
 * Input indexes in the data table:
 * 0: t₁, 1: t₂, 2: repeatability, 3: average.
 */
const getTableInputs = (table: ReturnType<typeof within>) => {
  const inputs = table.getAllByRole("textbox")
  return {
    firstT1: inputs[0],
    secondT2: inputs[1],
    repeatability: inputs[2],
    average: inputs[3],
  }
}

const fillMeasurements = async (
  user: ReturnType<typeof userEvent.setup>,
  table: ReturnType<typeof within>,
  measurements: [string, string],
) => {
  const { firstT1, secondT2 } = getTableInputs(table)

  await user.type(firstT1, measurements[0])
  await user.type(secondT2, measurements[1])
}

describe("PourPointTestItem", () => {
  beforeEach(() => {
    usePourPointStore.getState().clearStore()
  })

  /**
   * При пустых исходных значениях результаты расчёта пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const table = renderPourPoint()
    const { repeatability, average } = getTableInputs(table)

    expect(screen.getByDisplayValue(initialTestData.pourPointTestName)).toBeInTheDocument()

    for (const field of [repeatability, average]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /**
   * Для данных протокола показывает повторяемость и среднее.
   */
  test("shows calculated results for protocol test data", async () => {
    const user = userEvent.setup()
    const table = renderPourPoint()

    await fillMeasurements(user, table, ["-21", "-21"])

    await waitFor(() => {
      expect(getTableInputs(table).average).toHaveValue("-21")
    })
    expect(getTableInputs(table).repeatability).toHaveValue("0")
  })

  /**
   * После ввода температуры показывает повторяемость и среднее.
   */
  test("shows calculated results after typing measurements", async () => {
    const user = userEvent.setup()
    const table = renderPourPoint()

    await fillMeasurements(user, table, ["-21", "-24"])

    await waitFor(() => {
      expect(getTableInputs(table).average).toHaveValue("-22")
    })
    expect(getTableInputs(table).repeatability).toHaveValue("3")
  })

  /**
   * Показывает повторяемость в пределах нормы r=6.
   */
  test("shows repeatability within the limit", async () => {
    const user = userEvent.setup()
    const table = renderPourPoint()

    await fillMeasurements(user, table, ["-21", "-27"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("6")
    })
    expect(getTableInputs(table).average).toHaveValue("-24")
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderPourPoint()

    await fillMeasurements(user, table, ["-21", "-28"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("7 > r=6 (Error)")
    })
  })
})
