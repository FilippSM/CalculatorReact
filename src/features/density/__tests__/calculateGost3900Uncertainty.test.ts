import { describe, expect, test } from "vitest"
import { calculateGost3900Uncertainty } from "../lib/calculateGost3900Uncertainty"

const baseInput = {
  densityAtTestTemperature: "863,0",
  sampleTemperature: "21,0",
  meanDensityAt20: "871,4",
  hydrometer: "ANT-2" as const,
  thermometer: "LT-300" as const,
}

describe("calculateGost3900Uncertainty", () => {
  /** Расчёт расширенной неопределённости*/
  test("calculates expanded uncertainty", () => {
    const result = calculateGost3900Uncertainty(baseInput)

    expect(result).not.toBeNull()
    expect(result?.SensitivityTemperature).toBeCloseTo(8.4)
    expect(result?.ExpandedUncertainty).toBe(2.5)
  })

  /** Расчёт процентных вкладов F23–F27. */
  test("calculates percentage contributions F23-F27", () => {
    const result = calculateGost3900Uncertainty(baseInput)

    expect(result).not.toBeNull()
    expect(result?.TemperatureContribution).toBeGreaterThan(0)
    expect(result?.DensityContribution).toBeGreaterThan(0)
    expect(result?.RepeatabilityContribution).toBeGreaterThan(0)
    expect(result?.SamplingContribution).toBeGreaterThan(0)
    expect(result?.TotalContribution).toBeCloseTo(100)
    expect(result?.TotalContribution).toBeCloseTo(
      result!.TemperatureContribution +
        result!.DensityContribution +
        result!.RepeatabilityContribution +
        result!.SamplingContribution,
    )
  })

  /** Учитывает выбранные средства измерений. */
  test("uses the selected measuring instruments", () => {
    const ant2Result = calculateGost3900Uncertainty(baseInput)
    const ant1Result = calculateGost3900Uncertainty({
      ...baseInput,
      hydrometer: "ANT-1",
      thermometer: "other",
    })

    expect(ant1Result).not.toBeNull()
    expect(ant2Result).not.toBeNull()
    expect(ant1Result?.DensityStandardUncertainty).toBeLessThan(
      ant2Result!.DensityStandardUncertainty,
    )
    expect(ant1Result?.TemperatureStandardUncertainty).toBeGreaterThan(
      ant2Result!.TemperatureStandardUncertainty,
    )
  })

  /** Возвращает null при некорректных исходных значениях. */
  test("returns null when source values cannot be used in the formula", () => {
    expect(
      calculateGost3900Uncertainty({
        ...baseInput,
        sampleTemperature: "20,0",
      }),
    ).toBeNull()
    expect(
      calculateGost3900Uncertainty({
        ...baseInput,
        densityAtTestTemperature: "",
      }),
    ).toBeNull()
  })
})
