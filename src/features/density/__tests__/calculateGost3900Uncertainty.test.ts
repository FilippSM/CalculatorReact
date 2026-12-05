import { describe, expect, test } from "vitest"
import { calculateGost3900Uncertainty } from "../lib/calculateGost3900Uncertainty"

const baseInput = {
  densityAtTestTemperature: "863,0",
  sampleTemperature: "21,0",
  meanDensityAt20: "865,1",
  hydrometer: "ANT-2" as const,
  thermometer: "LT-300" as const,
}

describe("calculateGost3900Uncertainty", () => {
  /** Расчёт расширенной неопределённости */
  test.each([
    {
      densityAtTestTemperature: "863,0",
      sampleTemperature: "21,0",
      meanDensityAt20: "865,1",
      expandedUncertainty: 1.5,
    },
    {
      densityAtTestTemperature: "763,0",
      sampleTemperature: "21,0",
      meanDensityAt20: "765,2",
      expandedUncertainty: 1.6,
    },
    {
      densityAtTestTemperature: "963,0",
      sampleTemperature: "21,0",
      meanDensityAt20: "965,0",
      expandedUncertainty: 1.5,
    },
  ])(
    "calculates expanded uncertainty $expandedUncertainty for ρ₁=$densityAtTestTemperature",
    ({ densityAtTestTemperature, sampleTemperature, meanDensityAt20, expandedUncertainty }) => {
      const result = calculateGost3900Uncertainty({
        ...baseInput,
        densityAtTestTemperature,
        sampleTemperature,
        meanDensityAt20,
      })

      expect(result).not.toBeNull()
      expect(result?.ExpandedUncertainty).toBe(expandedUncertainty)
    },
  )

  /** Расчёт процентных вкладов F23–F27. */
  test("calculates percentage contributions F23-F27", () => {
    const result = calculateGost3900Uncertainty(baseInput)

    expect(result).not.toBeNull()
    expect(result?.TemperatureContribution).toBeGreaterThan(0)
    expect(result?.DensityContribution).toBeGreaterThan(0)
    expect(result?.RepeatabilityContribution).toBeGreaterThan(0)
    expect(result?.SamplingContribution).toBeGreaterThan(0)
    expect(result?.TotalContribution).toBeCloseTo(100)
  })

  /** При t₁ = 20 °C коэффициент чувствительности по температуре равен 1. */
  test("uses sensitivity coefficient 1 when sample temperature is 20 °C", () => {
    const result = calculateGost3900Uncertainty({
      ...baseInput,
      sampleTemperature: "20,0",
    })

    expect(result).not.toBeNull()
    expect(result?.SensitivityTemperature).toBe(1)
    expect(result?.ExpandedUncertainty).toBeGreaterThan(0)
  })

  /** Возвращает null при некорректных исходных значениях. */
  test("returns null when source values cannot be used in the formula", () => {
    expect(
      calculateGost3900Uncertainty({
        ...baseInput,
        densityAtTestTemperature: "",
      }),
    ).toBeNull()
  })
})
