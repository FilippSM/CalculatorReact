import { describe, expect, test } from "vitest"
import {
  calculateGost20287Uncertainty,
  type Gost20287UncertaintyResult,
} from "../lib/calculateGost20287Uncertainty"

describe("calculateGost20287Uncertainty", () => {
  /**
   * Проверяет бюджет неопределённости для температуры текучести −21 °C:
   * H5 — погрешность измерения температуры пробы, °C;
   * H6 — погрешность поддержания температуры бани, °C;
   * H7 — повторяемость, °C;
   * D19 — расширенная неопределённость при k = 2, °C;
   * F19 — сумма процентных вкладов бюджета.
   */
  test("calculates expanded uncertainty for a valid pour point", () => {
    const result: Gost20287UncertaintyResult | null = calculateGost20287Uncertainty({
      measuredPourPoint: "-21",
    })

    expect(result?.ExpandedUncertainty).toBe(3)
    expect(result?.TotalContribution).toBeCloseTo(100)
  })

  /**
   * Бюджет не зависит от величины tср:
   * для любой корректной температуры текучести расширенная неопределённость равна 3 °C.
   */
  test("returns the same budget for any valid measured pour point", () => {
    const result: Gost20287UncertaintyResult | null = calculateGost20287Uncertainty({
      measuredPourPoint: "0",
    })

    expect(result?.ExpandedUncertainty).toBe(3)
  })

  /**
   * Возвращает null, если температура текучести пустая или некорректная.
   */
  test("returns null when the measured pour point is empty or invalid", () => {
    expect(
      calculateGost20287Uncertainty({
        measuredPourPoint: "",
      }),
    ).toBeNull()
    expect(
      calculateGost20287Uncertainty({
        measuredPourPoint: "abc",
      }),
    ).toBeNull()
  })
})
