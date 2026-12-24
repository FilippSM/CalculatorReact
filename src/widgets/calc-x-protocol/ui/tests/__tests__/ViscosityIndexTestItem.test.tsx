import { useKinematicViscosity100Store, useKinematicViscosity40Store } from "@/features/viscosity"
import { render, screen, waitFor, within } from "@testing-library/react"
import { useState } from "react"
import { beforeEach, describe, expect, test } from "vitest"
import { initialTestData, type InitialTestData } from "../../../model/initialTestData"
import { ViscosityIndexTestItem } from "../ViscosityIndexTestItem"

/**
 * Пустые исходные значения кинематической вязкости — до расчёта ИВ.
 * Empty kinematic viscosity source values — before viscosity index calculation.
 */
const EMPTY_MEASUREMENTS: Partial<InitialTestData> = {
  kinematicViscosity100FirstT1: "",
  kinematicViscosity100FirstT2: "",
  kinematicViscosity100SecondT1: "",
  kinematicViscosity100SecondT2: "",
  kinematicViscosity40FirstT1: "",
  kinematicViscosity40FirstT2: "",
  kinematicViscosity40SecondT1: "",
  kinematicViscosity40SecondT2: "",
}

const PROTOCOL_100_MEASUREMENTS: Partial<InitialTestData> = {
  kinematicViscosity100FirstT1: initialTestData.kinematicViscosity100FirstT1,
  kinematicViscosity100FirstT2: initialTestData.kinematicViscosity100FirstT2,
  kinematicViscosity100SecondT1: initialTestData.kinematicViscosity100SecondT1,
  kinematicViscosity100SecondT2: initialTestData.kinematicViscosity100SecondT2,
}

const PROTOCOL_40_MEASUREMENTS: Partial<InitialTestData> = {
  kinematicViscosity40FirstT1: initialTestData.kinematicViscosity40FirstT1,
  kinematicViscosity40FirstT2: initialTestData.kinematicViscosity40FirstT2,
  kinematicViscosity40SecondT1: initialTestData.kinematicViscosity40SecondT1,
  kinematicViscosity40SecondT2: initialTestData.kinematicViscosity40SecondT2,
}

/**
 * Рендерит ViscosityIndexTestItem с управляемым formData для RTL-тестов.
 * Renders ViscosityIndexTestItem with controlled formData for RTL tests.
 */
const renderViscosityIndex = (overrides: Partial<InitialTestData> = {}) => {
  const Wrapper = () => {
    const [formData, setFormData] = useState<InitialTestData>({
      ...initialTestData,
      ...EMPTY_MEASUREMENTS,
      ...overrides,
    })

    return (
      <ViscosityIndexTestItem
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
 * 0: ν₁₀₀, 1: ν₄₀, 2: ИВ.
 * Input indexes in the data table:
 * 0: ν₁₀₀, 1: ν₄₀, 2: VI.
 */
const getTableInputs = (table: ReturnType<typeof within>) => {
  const inputs = table.getAllByRole("textbox")
  return {
    viscosity100: inputs[0],
    viscosity40: inputs[1],
    viscosityIndex: inputs[2],
  }
}

describe("ViscosityIndexTestItem", () => {
  beforeEach(() => {
    useKinematicViscosity100Store.getState().clearStore()
    useKinematicViscosity40Store.getState().clearStore()
  })

  /**
   * При пустых исходных значениях ν₁₀₀, ν₄₀ и ИВ пустые и только для чтения.
   */
  test("keeps calculated fields empty and read-only when measurements are empty", () => {
    const table = renderViscosityIndex()
    const fields = getTableInputs(table)

    expect(screen.getByDisplayValue(initialTestData.viscosityIndexTestName)).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Данные:" })).toBeInTheDocument()
    expect(table.getByText("ν₁₀₀")).toBeInTheDocument()
    expect(table.getByText("ν₄₀")).toBeInTheDocument()
    expect(table.getByText("ИВ")).toBeInTheDocument()

    for (const field of [fields.viscosity100, fields.viscosity40, fields.viscosityIndex]) {
      expect(field).toHaveValue("")
      expect(field).toHaveAttribute("readonly")
    }
  })

  /**
   * Для данных протокола показывает ν₁₀₀, ν₄₀ и индекс вязкости.
   */
  test("shows viscosity index for protocol test data", async () => {
    const table = renderViscosityIndex({
      ...PROTOCOL_100_MEASUREMENTS,
      ...PROTOCOL_40_MEASUREMENTS,
    })

    await waitFor(() => {
      expect(getTableInputs(table).viscosityIndex).toHaveValue("169")
    })

    const fields = getTableInputs(table)
    expect(fields.viscosity100).toHaveValue("7,333")
    expect(fields.viscosity40).toHaveValue("36,83")
  })

  /**
   * Если заполнена только вязкость при 100 °C, индекс вязкости не считается.
   */
  test("keeps viscosity index empty when only 100C viscosity is available", async () => {
    const table = renderViscosityIndex(PROTOCOL_100_MEASUREMENTS)

    await waitFor(() => {
      expect(getTableInputs(table).viscosity100).toHaveValue("7,333")
    })

    const fields = getTableInputs(table)
    expect(fields.viscosity40).toHaveValue("")
    expect(fields.viscosityIndex).toHaveValue("")
  })

  /**
   * Если заполнена только вязкость при 40 °C, индекс вязкости не считается.
   */
  test("keeps viscosity index empty when only 40C viscosity is available", async () => {
    const table = renderViscosityIndex(PROTOCOL_40_MEASUREMENTS)

    await waitFor(() => {
      expect(getTableInputs(table).viscosity40).toHaveValue("36,83")
    })

    const fields = getTableInputs(table)
    expect(fields.viscosity100).toHaveValue("")
    expect(fields.viscosityIndex).toHaveValue("")
  })
})
