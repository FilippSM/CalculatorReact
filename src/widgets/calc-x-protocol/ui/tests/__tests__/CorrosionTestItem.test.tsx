import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { CorrosionTestItem } from "../CorrosionTestItem"

const MEASUREMENTS = ["First", "Second", "Third"] as const
const METALS = ["Copper", "Solder", "Brass", "Steel", "CastIron", "Aluminum"] as const
const SOURCE_FIELDS = ["Time", "Length", "Width", "Thickness", "MassBefore", "MassAfter"] as const

/** Пустые исходные значения — как в проде до ввода. */
const EMPTY_MEASUREMENTS = Object.fromEntries(
  MEASUREMENTS.flatMap((measurement) =>
    METALS.flatMap((metal) =>
      SOURCE_FIELDS.map((field) => [`corrosion${measurement}${metal}${field}`, ""]),
    ),
  ),
) as Partial<InitialTestData>

const FIRST_TABLE = "Первое измерение коррозии ГОСТ 28084"
const SECOND_TABLE = "Второе измерение коррозии ГОСТ 28084"
const THIRD_TABLE = "Третье измерение коррозии ГОСТ 28084"
const RESULTS_TABLE = "Результаты коррозии ГОСТ 28084"

/**
 * Рендерит CorrosionTestItem с управляемым formData для RTL-тестов.
 * По умолчанию берёт данные протокола; пустые измерения задаются явно.
 */
const renderCorrosion = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...overrides,
    })

    return (
      <CorrosionTestItem
        number={1}
        formData={formData}
        updateTestData={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
      />
    )
  }

  render(<Wrapper />)

  return {
    first: within(screen.getByRole("table", { name: FIRST_TABLE })),
    second: within(screen.getByRole("table", { name: SECOND_TABLE })),
    third: within(screen.getByRole("table", { name: THIRD_TABLE })),
    results: within(screen.getByRole("table", { name: RESULTS_TABLE })),
  }
}

/**
 * Индексы input в таблице измерения, строка меди:
 * 0: t, 1: l, 2: a, 3: b, 4: m₁, 5: m₂, 6: Δ, 7: I.
 * В таблице результатов, строка меди: 0: t, 1: r, 2: Iср.
 */
const getCopperMeasurementInputs = (table: ReturnType<typeof within>) => {
  const inputs = table.getAllByRole("textbox")
  return {
    massAfter: inputs[5],
    delta: inputs[6],
    rate: inputs[7],
  }
}

const getCopperResultInputs = (results: ReturnType<typeof within>) => {
  const inputs = results.getAllByRole("textbox")
  return {
    time: inputs[0],
    repeatability: inputs[1],
    average: inputs[2],
  }
}

describe("CorrosionTestItem", () => {
  /** При пустых исходных значениях Δ, I, повторяемость и среднее пустые и только для чтения. */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const tables = renderCorrosion(EMPTY_MEASUREMENTS)
    const firstCopper = getCopperMeasurementInputs(tables.first)
    const copperResults = getCopperResultInputs(tables.results)

    expect(screen.getByDisplayValue(initialTestData.corrosionTestName)).toBeInTheDocument()

    for (const field of [
      firstCopper.delta,
      firstCopper.rate,
      copperResults.time,
      copperResults.repeatability,
      copperResults.average,
    ]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /** Для данных протокола показывает Δ, скорость коррозии, повторяемость и среднее меди. */
  test("shows calculated results for protocol test data", () => {
    const tables = renderCorrosion()
    const firstCopper = getCopperMeasurementInputs(tables.first)
    const copperResults = getCopperResultInputs(tables.results)

    expect(firstCopper.delta).toHaveValue("-0,0012")
    expect(firstCopper.rate).toHaveValue("1,1")
    expect(getCopperMeasurementInputs(tables.second).rate).toHaveValue("1,1")
    expect(getCopperMeasurementInputs(tables.third).rate).toHaveValue("1,1")
    expect(copperResults.repeatability).toHaveValue("0,0")
    expect(copperResults.average).toHaveValue("1,1")
  })

  /** После ввода недостающей массы m₂ пересчитывает I, повторяемость и среднее. */
  test("shows calculated results after typing a missing mass", async () => {
    const user = userEvent.setup()
    const tables = renderCorrosion({ corrosionFirstCopperMassAfter: "" })

    expect(getCopperMeasurementInputs(tables.first).rate).toHaveValue("")

    await user.type(getCopperMeasurementInputs(tables.first).massAfter, "30,6987")

    await waitFor(() => {
      expect(getCopperMeasurementInputs(tables.first).rate).toHaveValue("1,1")
    })
    expect(getCopperMeasurementInputs(tables.first).delta).toHaveValue("-0,0012")
    expect(getCopperResultInputs(tables.results).repeatability).toHaveValue("0,0")
    expect(getCopperResultInputs(tables.results).average).toHaveValue("1,1")
  })

  /** Показывает повторяемость в пределах нормы r = 0,5 · Iср. */
  test("shows repeatability within the limit", () => {
    const tables = renderCorrosion({ corrosionThirdCopperMassAfter: "30,6983" })

    expect(getCopperMeasurementInputs(tables.third).rate).toHaveValue("1,4")
    expect(getCopperResultInputs(tables.results).repeatability).toHaveValue("0,3")
    expect(getCopperResultInputs(tables.results).average).toHaveValue("1,2")
  })

  /** При превышении нормы повторяемости показывает ошибку. */
  test("shows repeatability error when difference exceeds the limit", () => {
    const tables = renderCorrosion({ corrosionThirdCopperMassAfter: "30,6971" })

    expect(getCopperMeasurementInputs(tables.third).rate).toHaveValue("2,5")
    expect(getCopperResultInputs(tables.results).repeatability).toHaveValue("1,4 > r=0,8 (Error)")
    expect(getCopperResultInputs(tables.results).average).toHaveValue("1,6")
  })
})
