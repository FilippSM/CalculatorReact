import { describe, expect, test } from "vitest"
import { calculateGost6370Uncertainty } from "../lib/calculateGost6370Uncertainty"

const baseInput = {
  filterWithImpuritiesMass: "47,0329",
  cleanFilterMass: "47,0315",
  sampleMass: "100,00",
}

describe("calculateGost6370Uncertainty", () => {
  /** Расчёт расширенной неопределённости. */
  test("calculates expanded uncertainty", () => {
    const result = calculateGost6370Uncertainty(baseInput)

    expect(result).not.toBeNull()
    expect(result?.ExpandedUncertainty).toBe(0.0018)
  })

  /** Расчёт процентных вкладов F16–F20*/
  test("calculates percentage contributions E21-E26", () => {
    const result = calculateGost6370Uncertainty(baseInput)

    expect(result).not.toBeNull()
    expect(result?.SampleMassContribution).toBeGreaterThanOrEqual(0)
    expect(result?.FilterWithImpuritiesContribution).toBeGreaterThan(0)
    expect(result?.CleanFilterContribution).toBeGreaterThan(0)
    expect(result?.RepeatabilityContribution).toBeGreaterThan(0)
    expect(result?.SamplingContribution).toBe(0)
    expect(result?.TotalContribution).toBeCloseTo(100)
  })

  /** Возвращает null при некорректом значении массы*/ 
  test("returns null for invalid masses", () => {
    expect(calculateGost6370Uncertainty({ ...baseInput, sampleMass: "" })).toBeNull()
    expect(calculateGost6370Uncertainty({ ...baseInput, sampleMass: 0 })).toBeNull()
    expect(calculateGost6370Uncertainty({ ...baseInput, filterWithImpuritiesMass: "abc" })).toBeNull()
  })
})
