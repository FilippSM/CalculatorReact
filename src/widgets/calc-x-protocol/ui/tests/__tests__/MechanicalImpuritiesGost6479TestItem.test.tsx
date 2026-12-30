import { useMechanicalImpuritiesGost6479Store } from "@/features/mechanical-impurities-gost-6479"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { MechanicalImpuritiesGost6479TestItem } from "../MechanicalImpuritiesGost6479TestItem"

/** Пустые массы — как в проде до ввода (демо-значения из initialTestData игнорируем). */
const EMPTY_MASSES: Partial<InitialTestData> = {
  mechanicalImpuritiesGost6479FirstM1: "",
  mechanicalImpuritiesGost6479FirstM2: "",
  mechanicalImpuritiesGost6479FirstM3: "",
  mechanicalImpuritiesGost6479SecondM1: "",
  mechanicalImpuritiesGost6479SecondM2: "",
  mechanicalImpuritiesGost6479SecondM3: "",
}

/**
 * Рендерит MechanicalImpuritiesGost6479TestItem с управляемым formData для RTL-тестов.
 * Renders MechanicalImpuritiesGost6479TestItem with controlled formData for RTL tests.
 */
const renderMechanicalImpuritiesGost6479 = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MASSES,
      ...overrides,
    })

    return (
      <MechanicalImpuritiesGost6479TestItem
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

describe("MechanicalImpuritiesGost6479TestItem", () => {
  beforeEach(() => {
    useMechanicalImpuritiesGost6479Store.getState().clearStore()
  })

  /**
   * При пустых массах результаты параллелей, повторяемость и среднее пустые и только для чтения.
   * With empty masses, parallel results, repeatability and average are empty and read-only.
   */
  test("keeps calculated fields empty and read-only when masses are empty", () => {
    const table = renderMechanicalImpuritiesGost6479()

    expect(
      screen.getByDisplayValue(initialTestData.mechanicalImpuritiesGost6479TestName),
    ).toBeInTheDocument()

    const firstX1 = table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479FirstX1)
    const secondX2 = table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479SecondX2)
    const repeatability = table.getByPlaceholderText(
      initialTestData.mechanicalImpuritiesGost6479Repeatability,
    )
    const average = table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479Average)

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
    const table = renderMechanicalImpuritiesGost6479()

    await fillMasses(user, table, ["47,0257", "47,0245", "10,03", "46,4137", "46,4123", "10,00"])

    await waitFor(() => {
      expect(
        table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479FirstX1),
      ).toHaveValue("0,01196")
    })
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479SecondX2)).toHaveValue(
      "0,01400",
    )
    expect(
      table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479Repeatability),
    ).toHaveValue("0,002")
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479Average)).toHaveValue(
      "0,013",
    )
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   * Shows a repeatability error when the difference exceeds the limit.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const table = renderMechanicalImpuritiesGost6479()

    await fillMasses(user, table, ["47,0257", "47,0245", "10,03", "46,4163", "46,4123", "10,00"])

    await waitFor(() => {
      expect(
        table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479Repeatability),
      ).toHaveValue("0,028 > r=0,025 (Error)")
    })
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479SecondX2)).toHaveValue(
      "0,04000",
    )
    expect(table.getByPlaceholderText(initialTestData.mechanicalImpuritiesGost6479Average)).toHaveValue(
      "0,026",
    )
  })
})
