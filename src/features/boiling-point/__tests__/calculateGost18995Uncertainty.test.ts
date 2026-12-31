import { describe, expect, test } from "vitest"
import { calculateGost18995Uncertainty } from "../lib/calculateGost18995Uncertainty"
import { calculateBoilingPointAverage } from "../lib/resolveBoilingPointFieldValue"

describe("calculateGost18995Uncertainty", () => {
  /**
   * Проверяет бюджет неопределённости температуры кипения выше 100 °C
   * для данных протокола tср = 246,3 °C:
   * D19 — расширенная неопределённость при k = 2, °C;
   * F17 — сумма процентных вкладов бюджета.
   */
  test("calculates uncertainty when the temperature is above 100 °C", () => {
    const result = calculateGost18995Uncertainty({
      measuredTemperature: "246,3",
    })

    expect(result?.ExpandedUncertainty).toBe(1.3)
    expect(result?.TotalContribution).toBeCloseTo(100)
  })

  /**
   * Проверяет расширенную неопределённость на границе t ≤ 100 °C:
   * D19 — расширенная неопределённость при k = 2 равна 0,7 °C.
   */
  test("calculates uncertainty when the temperature is 100 °C or below", () => {
    const result = calculateGost18995Uncertainty({
      measuredTemperature: "100",
    })

    expect(result?.ExpandedUncertainty).toBe(0.7)
  })

  /**
   * Для табличных данных 120,00 и 120,01 среднее tср = 120,0 °C,
   * расширенная неопределённость D19 равна 1,3 °C.
   */
  test("calculates uncertainty for 120,00 and 120,01 measurements", () => {
    const average = calculateBoilingPointAverage("120,00", "120,01")
    const result = calculateGost18995Uncertainty({
      measuredTemperature: average,
    })

    expect(average).toBe("120,0")
    expect(result?.ExpandedUncertainty).toBe(1.3)
    expect(result?.TotalContribution).toBeCloseTo(100)
  })

  /**
   * Возвращает null, если температура кипения пустая или некорректная.
   */
  test("returns null when the measured temperature is empty or invalid", () => {
    expect(
      calculateGost18995Uncertainty({
        measuredTemperature: "",
      }),
    ).toBeNull()
  })
})
