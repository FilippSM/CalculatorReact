import { useWaterContentStore } from "@/features/water-content"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { WaterContentTestItem } from "../WaterContentTestItem"

/**
 * Пустые исходные значения — до ввода.
 * Empty source values — before input.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  waterContentFirstSampleMass: "",
  waterContentFirstWaterVolume: "",
  waterContentSecondSampleMass: "",
  waterContentSecondWaterVolume: "",
}

/**
 * Рендерит WaterContentTestItem с управляемым formData для RTL-тестов.
 * Renders WaterContentTestItem with controlled formData for RTL tests.
 */
const renderWaterContent = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <WaterContentTestItem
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
 * 0: образец 1, 1: V₀₁, 2: X₁,
 * 3: образец 2, 4: V₀₂, 5: X₂, 6: r, 7: Xср.
 */
const fillMeasurements = async (
  user: ReturnType<typeof userEvent.setup>,
  table: ReturnType<typeof within>,
  measurements: [string, string, string, string],
) => {
  const inputs = table.getAllByRole("textbox")
  const measurementIndexes = [0, 1, 3, 4] as const

  for (const [i, index] of measurementIndexes.entries()) {
    await user.type(inputs[index], measurements[i])
  }
}

const getCalculatedFields = (table: ReturnType<typeof within>) => {
  const inputs = table.getAllByRole("textbox")
  return {
    firstValue: inputs[2],
    secondValue: inputs[5],
    repeatability: inputs[6],
    average: inputs[7],
  }
}

describe("WaterContentTestItem", () => {
  beforeEach(() => {
    useWaterContentStore.getState().clearStore()
  })

  /**
   * При пустых исходных значениях X₁, X₂, повторяемость и среднее пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const table = renderWaterContent()
    const fields = getCalculatedFields(table)

    expect(screen.getByDisplayValue(initialTestData.waterContentTestName)).toBeInTheDocument()

    for (const field of [fields.firstValue, fields.secondValue, fields.repeatability, fields.average]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /**
   * После ввода объёма образца и воды показывает X₁, X₂, повторяемость и среднее.
   */
  test("shows calculated results after typing measurements", async () => {
    const user = userEvent.setup()
    const table = renderWaterContent()

    await fillMeasurements(user, table, ["100", "1,00", "100", "1,10"])

    await waitFor(() => {
      expect(getCalculatedFields(table).average).toHaveValue("1,05")
    })

    const fields = getCalculatedFields(table)
    expect(fields.firstValue).toHaveValue("1,00")
    expect(fields.secondValue).toHaveValue("1,10")
    expect(fields.repeatability).toHaveValue("0,10")
  })

  /**
   * Для данных протокола показывает нулевое содержание воды.
   */
  test("shows water content for protocol test data", async () => {
    const user = userEvent.setup()
    const table = renderWaterContent()

    await fillMeasurements(user, table, ["100", "0,00", "100", "0,00"])

    await waitFor(() => {
      expect(getCalculatedFields(table).average).toHaveValue("0,00")
    })

    const fields = getCalculatedFields(table)
    expect(fields.firstValue).toHaveValue("0,00")
    expect(fields.secondValue).toHaveValue("0,00")
    expect(fields.repeatability).toHaveValue("0,00")
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderWaterContent()

    await fillMeasurements(user, table, ["100", "1,00", "100", "1,11"])

    await waitFor(() => {
      expect(getCalculatedFields(table).repeatability).toHaveValue("0,11 > r=0,10 (Error)")
    })
    expect(getCalculatedFields(table).average).toHaveValue("1,06")
  })
})
