import { useMechanicalImpuritiesStore } from "@/features/mechanical-impurities"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { MechanicalImpuritiesTestItem } from "../MechanicalImpuritiesTestItem"

/** Пустые массы — как в проде до ввода (демо-значения из initialTestData игнорируем). */
const EMPTY_MASSES: Partial<InitialTestData> = {
  mechanicalImpuritiesFirstM1: "",
  mechanicalImpuritiesFirstM2: "",
  mechanicalImpuritiesFirstM3: "",
  mechanicalImpuritiesSecondM1: "",
  mechanicalImpuritiesSecondM2: "",
  mechanicalImpuritiesSecondM3: "",
}

/**
 * Рендерит MechanicalImpuritiesTestItem с управляемым formData для RTL-тестов.
 * Renders MechanicalImpuritiesTestItem with controlled formData for RTL tests.
 */
const renderMechanicalImpurities = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MASSES,
      ...overrides,
    })

    return (
      <MechanicalImpuritiesTestItem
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
 * 0–2: m₁/m₂/m₃ первой параллели, 3: X₁,
 * 4–6: m₁/m₂/m₃ второй параллели, 7: X₂, 8: r, 9: Xср.
 */
const fillMasses = async (
  user: ReturnType<typeof userEvent.setup>,
  table: ReturnType<typeof within>,
  masses: [string, string, string, string, string, string],
) => {
  const inputs = table.getAllByRole("textbox")
  const massIndexes = [0, 1, 2, 4, 5, 6] as const

  for (const [i, index] of massIndexes.entries()) {
    await user.type(inputs[index], masses[i])
  }
}

describe("MechanicalImpuritiesTestItem", () => {
  beforeEach(() => {
    useMechanicalImpuritiesStore.getState().clearStore()
  })

  /**
   * При пустых массах результаты параллелей, повторяемость и среднее пустые и только для чтения.
   * With empty masses, parallel results, repeatability and average are empty and read-only.
   */
  test("keeps calculated fields empty and read-only when masses are empty", () => {
    const table = renderMechanicalImpurities()

    expect(screen.getByDisplayValue(initialTestData.mechanicalImpuritiesTestName)).toBeInTheDocument()

    const firstX1 = table.getByPlaceholderText(initialTestData.mechanicalImpuritiesFirstX1)
    const secondX2 = table.getByPlaceholderText(initialTestData.mechanicalImpuritiesSecondX2)
    const repeatability = table.getByPlaceholderText(initialTestData.mechanicalImpuritiesRepeatability)
    const average = table.getByPlaceholderText(initialTestData.mechanicalImpuritiesAverage)

    for (const field of [firstX1, secondX2, repeatability, average]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /**
   * После ввода масс показывает X₁, X₂, повторяемость и среднее.
   * After typing masses, shows X₁, X₂, repeatability and average.
   */
  test("shows calculated results after typing masses", async () => {
    const user = userEvent.setup()
    const table = renderMechanicalImpurities()

    await fillMasses(user, table, ["47,0329", "47,0315", "100,00", "46,4218", "46,4194", "100,00"])

    await waitFor(() => {
      expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesFirstX1)).toHaveValue(
        "0,001400",
      )
    })
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesSecondX2)).toHaveValue(
      "0,002400",
    )
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesRepeatability)).toHaveValue(
      "0,001",
    )
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesAverage)).toHaveValue(
      "0,0019",
    )
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   * Shows a repeatability error when the difference exceeds the limit.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderMechanicalImpurities()

    await fillMasses(user, table, ["47,0329", "47,0315", "100,00", "46,4238", "46,4194", "100,00"])

    await waitFor(() => {
      expect(
        table.getByPlaceholderText(initialTestData.mechanicalImpuritiesRepeatability),
      ).toHaveValue("0,003 > r (Error)")
    })
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesSecondX2)).toHaveValue(
      "0,004400",
    )
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesAverage)).toHaveValue(
      "0,0029",
    )
  })
})
