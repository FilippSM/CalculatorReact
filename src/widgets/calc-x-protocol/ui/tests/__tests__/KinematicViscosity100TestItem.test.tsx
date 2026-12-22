import { useKinematicViscosity100Store } from "@/features/viscosity"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { KinematicViscosity100TestItem } from "../KinematicViscosity100TestItem"

/**
 * Пустые исходные значения — до ввода.
 * Empty source values — before input.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  kinematicViscosity100FirstT1: "",
  kinematicViscosity100FirstT2: "",
  kinematicViscosity100SecondT1: "",
  kinematicViscosity100SecondT2: "",
}

/**
 * Рендерит KinematicViscosity100TestItem с управляемым formData для RTL-тестов.
 * Renders KinematicViscosity100TestItem with controlled formData for RTL tests.
 */
const renderKinematicViscosity100 = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <KinematicViscosity100TestItem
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

describe("KinematicViscosity100TestItem", () => {
  beforeEach(() => {
    useKinematicViscosity100Store.getState().clearStore()
  })

  /**
   * При пустых исходных значениях результаты расчёта пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const { measurements, results } = renderKinematicViscosity100()
    const fields = getCalculatedFields(measurements, results)

    expect(screen.getByDisplayValue(initialTestData.kinematicViscosity100TestName)).toBeInTheDocument()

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
    const { measurements, results } = renderKinematicViscosity100()

    await fillMeasurements(user, measurements, ["239,77", "239,52", "239,94", "239,78"])

    await waitFor(() => {
      expect(getCalculatedFields(measurements, results).average).toHaveValue("7,333")
    })

    const fields = getCalculatedFields(measurements, results)
    expect(fields.firstTAverage).toHaveValue("239,65")
    expect(fields.secondTAverage).toHaveValue("239,86")
    expect(fields.firstV1).toHaveValue("7,32946")
    expect(fields.secondV2).toHaveValue("7,33588")
    expect(fields.firstDeterminability).toHaveValue("0,10")
    expect(fields.secondDeterminability).toHaveValue("0,07")
    expect(fields.repeatability).toHaveValue("0,09")
  })

  /**
   * Показывает повторяемость в пределах нормы r.
   */
  test("shows repeatability within the limit", async () => {
    const user = userEvent.setup()
    const { measurements, results } = renderKinematicViscosity100()

    await fillMeasurements(user, measurements, ["239,77", "239,52", "239,94", "239,78"])

    await waitFor(() => {
      expect(getCalculatedFields(measurements, results).repeatability).toHaveValue("0,09")
    })
    expect(getCalculatedFields(measurements, results).average).toHaveValue("7,333")
  })

  /**
   * При превышении нормы повторяемости показывает ошибку.
   */
  test("shows repeatability error when difference exceeds the limit", async () => {
    const user = userEvent.setup()
    const { measurements, results } = renderKinematicViscosity100()

    await fillMeasurements(user, measurements, ["239,77", "239,52", "250,00", "250,00"])

    await waitFor(() => {
      expect(getCalculatedFields(measurements, results).repeatability).toHaveValue(
        "4,23 > r=0,26 (Error)",
      )
    })
  })
})
