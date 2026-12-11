import { describe, expect, test } from "vitest"
import {
  calculateDensityAt20Gost18995Average,
  calculateDensityAt20Gost18995Repeatability,
} from "../lib/resolveDensityAt20Gost18995FieldValue"

describe("calculateDensityAt20Gost18995", () => {
  /**
   * Полный цикл расчёта плотности при 20 °C по ГОСТ 18995.1.
   * Проверка среднего и повторяемости для данных протокола.
   */
  test("calculates average and repeatability for protocol test data", () => {
    const first = "1,071"
    const second = "1,071"

    expect(calculateDensityAt20Gost18995Average(first, second)).toBe("1,071")
    expect(calculateDensityAt20Gost18995Repeatability(first, second)).toEqual({
      value: "0,000",
      isError: false,
    })
  })

  /**
   * Расчёт среднего значения из двух измерений плотности.
   */
  test("calculates average from two density measurements", () => {
    expect(calculateDensityAt20Gost18995Average("1,070", "1,072")).toBe("1,071")
    expect(calculateDensityAt20Gost18995Average("1,065", "1,067")).toBe("1,066")
    expect(calculateDensityAt20Gost18995Average("1,100", "1,102")).toBe("1,101")
  })

  /**
   * Расчёт сходимости по двум измерениям плотности.
   * Проверка ошибки при превышении r и успешного случая.
   */
  test("calculates repeatability from two density measurements", () => {
    expect(calculateDensityAt20Gost18995Repeatability("1,071", "1,071")).toEqual({
      value: "0,000",
      isError: false,
    })
    expect(calculateDensityAt20Gost18995Repeatability("1,071", "1,072")).toEqual({
      value: "0,001",
      isError: false,
    })
    expect(calculateDensityAt20Gost18995Repeatability("1,071", "1,073")).toEqual({
      value: "0,002 > r=0,001 (Error)",
      isError: true,
    })
  })

  /**
   * Возвращает пустые результаты при некорректных исходных значениях.
   */
  test("returns empty results for invalid density values", () => {
    expect(calculateDensityAt20Gost18995Average("", "1,071")).toBe("")
    expect(calculateDensityAt20Gost18995Average("abc", "1,071")).toBe("")
    expect(calculateDensityAt20Gost18995Repeatability("", "1,071")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateDensityAt20Gost18995Repeatability("1,071", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
