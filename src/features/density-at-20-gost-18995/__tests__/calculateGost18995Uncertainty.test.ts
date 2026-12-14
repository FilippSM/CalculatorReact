import { describe, expect, test } from "vitest"
import { calculateGost18995Uncertainty } from "../lib/calculateGost18995Uncertainty"

const baseInput = {
  meanDensity: "1,071",
  thermometer: "LT-300" as const,
}

describe("calculateGost18995Uncertainty", () => {
  /**
   * Расчёт расширенной неопределённости
   * для средних плотностей 1,071 и 0,980 с термометрами LT-300 и other.
   */
  test("calculates expanded uncertainty with k=2", () => {
    const resultAt1071Lt300 = calculateGost18995Uncertainty(baseInput)
    const resultAt0980Lt300 = calculateGost18995Uncertainty({
      meanDensity: "0,980",
      thermometer: "LT-300",
    })
    const resultAt1071Other = calculateGost18995Uncertainty({
      meanDensity: "1,071",
      thermometer: "other",
    })
    const resultAt0980Other = calculateGost18995Uncertainty({
      meanDensity: "0,980",
      thermometer: "other",
    })

    expect(resultAt1071Lt300).not.toBeNull()
    expect(resultAt1071Lt300?.ExpandedUncertainty).toBe(0.004)
    expect(resultAt0980Lt300).not.toBeNull()
    expect(resultAt0980Lt300?.ExpandedUncertainty).toBe(0.003)
    expect(resultAt1071Other).not.toBeNull()
    expect(resultAt1071Other?.ExpandedUncertainty).toBe(0.009)
    expect(resultAt0980Other).not.toBeNull()
    expect(resultAt0980Other?.ExpandedUncertainty).toBe(0.008)
  })

  /** Расчёт процентных вкладов F21–F25. */
  test("calculates percentage contributions F21-F25", () => {
    const result = calculateGost18995Uncertainty(baseInput)

    expect(result).not.toBeNull()
    expect(result?.DensityContribution).toBeGreaterThan(0)
    expect(result?.TemperatureContribution).toBeGreaterThan(0)
    expect(result?.RepeatabilityContribution).toBeGreaterThan(0)
    expect(result?.SamplingContribution).toBeGreaterThan(0)
    expect(result?.TotalContribution).toBeCloseTo(100)
  })

  /** Учет выбранного термометра. */
  test("uses the selected thermometer", () => {
    const lt300Result = calculateGost18995Uncertainty(baseInput)
    const otherResult = calculateGost18995Uncertainty({
      ...baseInput,
      thermometer: "other",
    })

    expect(lt300Result).not.toBeNull()
    expect(otherResult).not.toBeNull()
  })

  /** Возвращает null при некорректной средней плотности. */
  test("returns null for an invalid mean density", () => {
    expect(calculateGost18995Uncertainty({ ...baseInput, meanDensity: "" })).toBeNull()
    expect(calculateGost18995Uncertainty({ ...baseInput, meanDensity: 0 })).toBeNull()
  })
})
