import { describe, expect, test } from "vitest"
import { calculateGost20287Uncertainty } from "../lib/calculateGost20287Uncertainty"

describe("calculateGost20287Uncertainty", () => {
  /**
   * Проверяет бюджет неопределённости для температуры застывания −24 °C:
   * H5 — погрешность измерения температуры пробы, °C;
   * H6 — погрешность поддержания температуры бани, °C;
   * H7 — повторяемость, °C;
   * D19 — расширенная неопределённость при k = 2, °C;
   * F19 — сумма процентных вкладов бюджета.
   */
  test("calculates expanded uncertainty for a valid freezing point", () => {
    const result = calculateGost20287Uncertainty({
      measuredFreezingPoint: "-24",
    })

    expect(result?.ExpandedUncertainty).toBe(1)
    expect(result?.TotalContribution).toBeCloseTo(100)
  })

  /**
   * Бюджет не зависит от величины tср:
   * для любой корректной температуры застывания расширенная неопределённость равна 1 °C.
   */
  test("returns the same budget for any valid measured freezing point", () => {
    const result = calculateGost20287Uncertainty({
      measuredFreezingPoint: "0",
    })

    expect(result?.ExpandedUncertainty).toBe(1)
  })

  /**
   * Возвращает null, если температура застывания пустая или некорректная.
   */
  test("returns null when the measured freezing point is empty or invalid", () => {
    expect(
      calculateGost20287Uncertainty({
        measuredFreezingPoint: "",
      }),
    ).toBeNull()
    expect(
      calculateGost20287Uncertainty({
        measuredFreezingPoint: "abc",
      }),
    ).toBeNull()
  })
})
