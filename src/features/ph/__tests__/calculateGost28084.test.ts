import { describe, expect, test } from "vitest"
import { calculatePhAverage, calculatePhRepeatability } from "../lib/resolvePhFieldValue"

describe("calculateGost28084", () => {
  /**
   * Полный цикл расчёта pH по ГОСТ 28084.
   * Проверка среднего и повторяемости для данных протокола.
   */
  test("calculates average and repeatability for protocol test data", () => {
    const first = "8,70"
    const second = "8,60"

    expect(calculatePhAverage(first, second)).toBe("8,6")
    expect(calculatePhRepeatability(first, second)).toEqual({
      value: "0,10",
      isError: false,
    })
  })

  /**
   * Расчёт среднего значения из двух измерений pH.
   */
  test("calculates average from two pH measurements", () => {
    expect(calculatePhAverage("8,80", "8,60")).toBe("8,7")
    expect(calculatePhAverage("7,00", "7,20")).toBe("7,1")
    expect(calculatePhAverage("9,50", "9,50")).toBe("9,5")
  })

  /**
   * Расчёт сходимости по двум измерениям pH.
   * Проверка ошибки при превышении r и успешного случая.
   */
  test("calculates repeatability from two pH measurements", () => {
    expect(calculatePhRepeatability("8,70", "8,70")).toEqual({
      value: "0,00",
      isError: false,
    })
    expect(calculatePhRepeatability("8,70", "8,60")).toEqual({
      value: "0,10",
      isError: false,
    })
    expect(calculatePhRepeatability("8,70", "8,50")).toEqual({
      value: "0,20 > r=0,1 (Error)",
      isError: true,
    })
  })

  /**
   * Возвращает пустые результаты при некорректных исходных значениях.
   */
  test("returns empty results for invalid pH values", () => {
    expect(calculatePhAverage("", "8,70")).toBe("")
    expect(calculatePhAverage("abc", "8,70")).toBe("")
    expect(calculatePhRepeatability("", "8,70")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculatePhRepeatability("8,70", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
