import { useBoilingPointStore } from "@/features/boiling-point"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { BoilingPointTestItem } from "../BoilingPointTestItem"

/** Пустые исходные значения — до ввода. */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  boilingPointFirstX0: "",
  boilingPointSecondX0: "",
}

/**
 * Рендерит BoilingPointTestItem с управляемым formData для RTL-тестов.
 */
const renderBoilingPoint = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <BoilingPointTestItem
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
 * 0: X₀ первого измерения, 1: X₀ второго измерения, 2: повторяемость, 3: среднее.
 */
const getTableInputs = (table: ReturnType<typeof within>) => {
  const inputs = table.getAllByRole("textbox")
  return {
    firstX0: inputs[0],
    secondX0: inputs[1],
    repeatability: inputs[2],
    average: inputs[3],
  }
}

/** Вводит X₀ двух параллельных измерений. */
const fillMeasurements = async (
  user: ReturnType<typeof userEvent.setup>,
  table: ReturnType<typeof within>,
  measurements: [string, string],
) => {
  const { firstX0, secondX0 } = getTableInputs(table)

  await user.type(firstX0, measurements[0])
  await user.type(secondX0, measurements[1])
}

describe("BoilingPointTestItem", () => {
  beforeEach(() => {
    useBoilingPointStore.getState().clearStore()
  })

  /** При пустых исходных значениях повторяемость и среднее пустые и только для чтения. */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const table = renderBoilingPoint()
    const { repeatability, average } = getTableInputs(table)

    expect(screen.getByDisplayValue(initialTestData.boilingPointTestName)).toBeInTheDocument()

    for (const field of [repeatability, average]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /** Для данных протокола показывает повторяемость 0,19 и среднее 246,3. */
  test("shows calculated results for protocol test data", async () => {
    const user = userEvent.setup()
    const table = renderBoilingPoint()

    await fillMeasurements(user, table, ["246,21", "246,40"])

    await waitFor(() => {
      expect(getTableInputs(table).average).toHaveValue("246,3")
    })
    expect(getTableInputs(table).repeatability).toHaveValue("0,19")
  })

  /** Для табличных данных 120,00 и 120,01 показывает повторяемость 0,01 и среднее 120,0. */
  test("shows calculated results for 120,00 and 120,01 measurements", async () => {
    const user = userEvent.setup()
    const table = renderBoilingPoint()

    await fillMeasurements(user, table, ["120,00", "120,01"])

    await waitFor(() => {
      expect(getTableInputs(table).average).toHaveValue("120,0")
    })
    expect(getTableInputs(table).repeatability).toHaveValue("0,01")
  })

  /** После ввода температуры показывает повторяемость и среднее. */
  test("shows calculated results after typing measurements", async () => {
    const user = userEvent.setup()
    const table = renderBoilingPoint()

    await fillMeasurements(user, table, ["246,21", "246,30"])

    await waitFor(() => {
      expect(getTableInputs(table).average).toHaveValue("246,3")
    })
    expect(getTableInputs(table).repeatability).toHaveValue("0,09")
  })

  /** Показывает повторяемость в пределах нормы r=0,2. */
  test("shows repeatability within the limit", async () => {
    const user = userEvent.setup()
    const table = renderBoilingPoint()

    await fillMeasurements(user, table, ["246,21", "246,41"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("0,20")
    })
    expect(getTableInputs(table).average).toHaveValue("246,3")
  })

  /** При превышении нормы повторяемости показывает ошибку. */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderBoilingPoint()

    await fillMeasurements(user, table, ["246,21", "246,42"])

    await waitFor(() => {
      expect(getTableInputs(table).repeatability).toHaveValue("0,21 > r=0,2 (Error)")
    })
  })
})
