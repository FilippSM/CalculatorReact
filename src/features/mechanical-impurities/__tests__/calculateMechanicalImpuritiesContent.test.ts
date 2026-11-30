import { describe, expect, test } from "vitest"
import { calculateMechanicalImpuritiesContent } from "../lib/calculateMechanicalImpuritiesContent"

describe("calculateMechanicalImpuritiesContent", () => {
  /** Расчёт содержания механических примесей X, %. */
  test("calculates mechanical impurities content", () => {
    expect(
      calculateMechanicalImpuritiesContent("47,0329", "47,0315", "100,00"),
    ).toBe("0,001400")
  })

  /** Округление результата до четырёх значащих цифр. */
  test("rounds content to four significant digits", () => {
    expect(
      calculateMechanicalImpuritiesContent("47,0123", "47,0100", "100,03"),
    ).toBe("0,002299")
  })

  /** Поддержка чисел с точкой в качестве десятичного разделителя. */
  test("accepts values with decimal points", () => {
    expect(
      calculateMechanicalImpuritiesContent("47.0329", "47.0315", "100.00"),
    ).toBe("0,001400")
  })

  /** Возвращает пустую строку при некорректных массах. */
  test("returns an empty string for invalid masses", () => {
    expect(calculateMechanicalImpuritiesContent("", "47,0315", "100,00")).toBe("")
    expect(calculateMechanicalImpuritiesContent("abc", "47,0315", "100,00")).toBe("")
    expect(calculateMechanicalImpuritiesContent("47,0329", "47,0315", "0")).toBe("")
  })
})
