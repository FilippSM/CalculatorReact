import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { DensityAt20TestItem } from "../DensityAt20TestItem"

/**
 * Пустые исходные значения — до ввода.
 * Empty source values — before input.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  densityAt20FirstRho: "",
  densityAt20FirstT: "",
  densityAt20SecondRho: "",
  densityAt20SecondT: "",
}

/**
 * Рендерит DensityAt20TestItem с управляемым formData для RTL-тестов.
 * Renders DensityAt20TestItem with controlled formData for RTL tests.
 */
const renderDensityAt20 = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <DensityAt20TestItem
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
 * 0–1: ρ₁/t₁, 2–3: рассчитанные значения первой параллели,
 * 4–5: ρ₂/t₂, 6–7: рассчитанные значения второй параллели,
 * 8: повторяемость, 9: среднее.
 * Input indexes in the data table:
 * 0–1: ρ₁/t₁, 2–3: calculated values of the first parallel,
 * 4–5: ρ₂/t₂, 6–7: calculated values of the second parallel,
 * 8: repeatability, 9: average.
 */
const fillMeasurements = async (
  user: ReturnType<typeof userEvent.setup>,
  table: ReturnType<typeof within>,
  measurements: [string, string, string, string],
) => {
  const inputs = table.getAllByRole("textbox")
  const measurementIndexes = [0, 1, 4, 5] as const

  for (const [i, index] of measurementIndexes.entries()) {
    await user.type(inputs[index], measurements[i])
  }
}

describe("DensityAt20TestItem", () => {
  /**
   * При пустых исходных значениях результаты расчёта пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const table = renderDensityAt20()

    expect(screen.getByDisplayValue(initialTestData.densityAt20TestName)).toBeInTheDocument()

    const calculatedFields = [
      table.getByPlaceholderText(initialTestData.densityAt20FirstRhoAt20),
      table.getByPlaceholderText(initialTestData.densityAt20FirstRhoAt20Corrected),
      table.getByPlaceholderText(initialTestData.densityAt20SecondRhoAt20),
      table.getByPlaceholderText(initialTestData.densityAt20SecondRhoAt20Corrected),
      table.getByPlaceholderText(initialTestData.densityAt20Repeatability),
      table.getByPlaceholderText(initialTestData.densityAt20Average),
    ]

    for (const field of calculatedFields) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /**
   * После ввода плотности и температуры показывает пересчёт к 20 °C, поправку и среднее.
   */
  test("shows calculated results after typing measurements", async () => {
    const user = userEvent.setup()
    const table = renderDensityAt20()

    await fillMeasurements(user, table, ["863,0", "21,0", "863,0", "21,0"])

    await waitFor(() => {
      expect(table.getByPlaceholderText(initialTestData.densityAt20FirstRhoAt20)).toHaveValue(
        "863,7",
      )
    })
    expect(
      table.getByPlaceholderText(initialTestData.densityAt20FirstRhoAt20Corrected),
    ).toHaveValue("865,1")
    expect(table.getByPlaceholderText(initialTestData.densityAt20SecondRhoAt20)).toHaveValue(
      "863,7",
    )
    expect(
      table.getByPlaceholderText(initialTestData.densityAt20SecondRhoAt20Corrected),
    ).toHaveValue("865,1")
    expect(table.getByPlaceholderText(initialTestData.densityAt20Repeatability)).toHaveValue("0,0")
    expect(table.getByPlaceholderText(initialTestData.densityAt20Average)).toHaveValue("865,1")
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderDensityAt20()

    await fillMeasurements(user, table, ["863,0", "21,0", "875,0", "22,0"])

    await waitFor(() => {
      expect(table.getByPlaceholderText(initialTestData.densityAt20Repeatability)).toHaveValue(
        "12,6 > r (Error)",
      )
    })
  })

  /**
   * Показывает повторяемость.
   * Shows .
   */
  test("shows repeatability", async () => {
    const user = userEvent.setup()
    const table = renderDensityAt20()

    await fillMeasurements(user, table, ["863,0", "21,0", "862,0", "22,0"])

    await waitFor(() => {
      expect(table.getByPlaceholderText(initialTestData.densityAt20Repeatability)).toHaveValue(
        "0,4",
      )
    })
  })
})
