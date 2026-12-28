import { describe, expect, test } from "vitest"
import { calculateGost2477Uncertainty } from "../lib/calculateGost2477Uncertainty"

describe("calculateGost2477Uncertainty", () => {
  /**
   * Проверяет расчёт неопределённости для массовой доли воды:
   * расширенная неопределённость, сумма процентных вкладов бюджета.
   */
  test("calculates expanded uncertainty for mass fraction with k=2", () => {
    const result = calculateGost2477Uncertainty({
      waterShare: "mass",
      receiverCapacity: 10,
      waterVolume: 1,
      sampleAmount: 100,
    })
    const resultForSmallVolume = calculateGost2477Uncertainty({
      waterShare: "mass",
      receiverCapacity: 10,
      waterVolume: 0.03,
      sampleAmount: 100,
    })
    const resultForVolume03 = calculateGost2477Uncertainty({
      waterShare: "mass",
      receiverCapacity: 10,
      waterVolume: 0.3,
      sampleAmount: 100,
    })

    expect(result?.ExpandedUncertainty).toBe(0.05)
    expect(result?.TotalContribution).toBeCloseTo(100)
    expect(resultForSmallVolume?.ExpandedUncertainty).toBe(0.05)
    expect(resultForSmallVolume?.TotalContribution).toBeCloseTo(100)
    expect(resultForVolume03?.ExpandedUncertainty).toBe(0.05)
    expect(resultForVolume03?.TotalContribution).toBeCloseTo(100)
  })

  /**
   * Проверяет расчёт неопределённости для объёмной доли воды:
   * расширенная неопределённость, сумма процентных вкладов бюджета.
   */
  test("calculates expanded uncertainty for volume fraction with k=2", () => {
    const result = calculateGost2477Uncertainty({
      waterShare: "volume",
      receiverCapacity: 10,
      waterVolume: 1,
      sampleAmount: 100,
    })
    const resultForSmallVolume = calculateGost2477Uncertainty({
      waterShare: "volume",
      receiverCapacity: 10,
      waterVolume: 0.03,
      sampleAmount: 100,
    })
    const resultForVolume03 = calculateGost2477Uncertainty({
      waterShare: "volume",
      receiverCapacity: 10,
      waterVolume: 0.3,
      sampleAmount: 100,
    })

    expect(result?.ExpandedUncertainty).toBe(0.05)
    expect(result?.TotalContribution).toBeCloseTo(100)
    expect(resultForSmallVolume?.ExpandedUncertainty).toBe(0.05)
    expect(resultForSmallVolume?.TotalContribution).toBeCloseTo(100)
    expect(resultForVolume03?.ExpandedUncertainty).toBe(0.05)
    expect(resultForVolume03?.TotalContribution).toBeCloseTo(100)
  })

  /**
   * Проверяет, что при пустом объёме воды или нулевой массе/объёме образца
   * расчёт не выполняется и возвращается null.
   */
  test("returns null when inputs are empty, invalid, or sample amount is zero", () => {
    expect(
      calculateGost2477Uncertainty({
        waterShare: "mass",
        receiverCapacity: 10,
        waterVolume: "",
        sampleAmount: 100,
      }),
    ).toBeNull()
    expect(
      calculateGost2477Uncertainty({
        waterShare: "volume",
        receiverCapacity: 5,
        waterVolume: 1,
        sampleAmount: 0,
      }),
    ).toBeNull()
  })
})
