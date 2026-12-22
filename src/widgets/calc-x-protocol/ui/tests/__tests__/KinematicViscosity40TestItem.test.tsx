import { useKinematicViscosity40Store } from "@/features/viscosity"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { KinematicViscosity40TestItem } from "../KinematicViscosity40TestItem"

/**
 * Пустые исходные значения — до ввода.
 * Empty source values — before input.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  kinematicViscosity40FirstT1: "",
  kinematicViscosity40FirstT2: "",
  kinematicViscosity40SecondT1: "",
  kinematicViscosity40SecondT2: "",
  kinematicViscosity40FirstViscometerConstant: "0,11222",
  kinematicViscosity40SecondViscometerConstant: "0,11222",
}

/**
 * Рендерит KinematicViscosity40TestItem с управляемым formData для RTL-тестов.
 * Renders KinematicViscosity40TestItem with controlled formData for RTL tests.
 */
const renderKinematicViscosity40 = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <KinematicViscosity40TestItem
        number={1}
        formData={formData}
        updateTestData={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
      />
    )
  }

  render(<Wrapper />)

  const tables = screen.getAllByRole("table")
  return {
    measurements: within(tables[0]),
    results: within(tables[1]),
  }
}

/**
 * Индексы input в таблице измерений:
 * 0–1: t₁/t₂, 2–3: номер/постоянная вискозиметра,
 * 4: d, 5: tср, 6: ν₁; 7–13 — то же для второго измерения.
 * В таблице результатов: 0: r, 1: νср.
 */
const fillMeasurements = async (
  user: ReturnType<typeof userEvent.setup>,
  measurements: ReturnType<typeof within>,
  times: [string, string, string, string],
) => {
  const inputs = measurements.getAllByRole("textbox")
  const timeIndexes = [0, 1, 7, 8] as const

  for (const [i, index] of timeIndexes.entries()) {
    await user.type(inputs[index], times[i])
  }
}

const getCalculatedFields = (
  measurements: ReturnType<typeof within>,
  results: ReturnType<typeof within>,
) => {
  const measurementInputs = measurements.getAllByRole("textbox")
  const resultInputs = results.getAllByRole("textbox")

  return {
    firstViscometerNumber: measurementInputs[2],
    firstViscometerConstant: measurementInputs[3],
    firstDeterminability: measurementInputs[4],
    firstTAverage: measurementInputs[5],
    firstV1: measurementInputs[6],
    secondDeterminability: measurementInputs[11],
    secondTAverage: measurementInputs[12],
    secondV2: measurementInputs[13],
    repeatability: resultInputs[0],
    average: resultInputs[1],
  }
}

describe("KinematicViscosity40TestItem", () => {
  beforeEach(() => {
    useKinematicViscosity40Store.getState().clearStore()
  })

  /**
   * При пустых исходных значениях результаты расчёта пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const { measurements, results } = renderKinematicViscosity40()
    const fields = getCalculatedFields(measurements, results)

    expect(screen.getByDisplayValue(initialTestData.kinematicViscosity40TestName)).toBeInTheDocument()

    for (const field of [
      fields.firstDeterminability,
      fields.firstTAverage,
      fields.firstV1,
      fields.secondDeterminability,
      fields.secondTAverage,
      fields.secondV2,
      fields.repeatability,
      fields.average,
    ]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }

    expect(fields.firstViscometerNumber).toHaveAttribute("readonly")
    expect(fields.firstViscometerConstant).toHaveAttribute("readonly")
  })

  /**
   * После ввода времени истечения показывает tср, ν, определяемость, среднее и повторяемость.
   */
  test("shows calculated results after typing measurements", async () => {
    const user = userEvent.setup()
    const { measurements, results } = renderKinematicViscosity40()

    await fillMeasurements(user, measurements, ["327,90", "327,91", "327,81", "328,02"])

    await waitFor(() => {
      expect(getCalculatedFields(measurements, results).average).toHaveValue("36,80")
    })

    const fields = getCalculatedFields(measurements, results)
    expect(fields.firstTAverage).toHaveValue("327,90")
    expect(fields.secondTAverage).toHaveValue("327,91")
    expect(fields.firstV1).toHaveValue("36,7969")
    expect(fields.secondV2).toHaveValue("36,7981")
    expect(fields.firstDeterminability).toHaveValue("0,00")
    expect(fields.secondDeterminability).toHaveValue("0,06")
    expect(fields.repeatability).toHaveValue("0,00")
  })

  /**
   * Показывает повторяемость в пределах нормы r.
   */
  test("shows repeatability within the limit", async () => {
    const user = userEvent.setup()
    const { measurements, results } = renderKinematicViscosity40()

    await fillMeasurements(user, measurements, ["327,90", "327,91", "327,81", "328,02"])

    await waitFor(() => {
      expect(getCalculatedFields(measurements, results).repeatability).toHaveValue("0,00")
    })
    expect(getCalculatedFields(measurements, results).average).toHaveValue("36,80")
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const { measurements, results } = renderKinematicViscosity40()

    await fillMeasurements(user, measurements, ["327,90", "327,91", "340,00", "340,00"])

    await waitFor(() => {
      expect(getCalculatedFields(measurements, results).repeatability).toHaveValue(
        "3,62 > r=0,26 (Error)",
      )
    })
  })
})
