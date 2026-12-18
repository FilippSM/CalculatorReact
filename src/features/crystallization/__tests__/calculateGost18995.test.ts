import { describe, expect, test } from "vitest"
import {
  calculateCrystallizationAverage,
  calculateCrystallizationRepeatability,
} from "../lib/resolveCrystallizationFieldValue"

describe("calculateGost18995", () => {
  /**
   * Полный цикл расчёта температуры кристаллизации по ГОСТ 18995.5.
   * Проверка среднего и повторяемости для данных протокола.
   */
  test("calculates average and repeatability for protocol test data", () => {
    const first = "-14,7"
    const second = "-14,9"

    expect(calculateCrystallizationAverage(first, second)).toBe("-14,8")
    expect(calculateCrystallizationRepeatability(first, second)).toEqual({
      value: "0,2",
      isError: false,
    })
  })

  /**
   * Расчёт среднего значения из двух измерений температуры.
   */
  test("calculates average from two temperature measurements", () => {
    expect(calculateCrystallizationAverage("-14,7", "-14,9")).toBe("-14,8")
    expect(calculateCrystallizationAverage("-10,0", "-9,0")).toBe("-9,5")
    expect(calculateCrystallizationAverage("-15,5", "-15,5")).toBe("-15,5")
  })

  /**
   * Расчёт сходимости по двум измерениям температуры.
   * Проверка ошибки при превышении r и успешного случая.
   */
  test("calculates repeatability from two temperature measurements", () => {
    expect(calculateCrystallizationRepeatability("-14,8", "-14,8")).toEqual({
      value: "0,0",
      isError: false,
    })
    expect(calculateCrystallizationRepeatability("-14,7", "-14,8")).toEqual({
      value: "0,1",
      isError: false,
    })
    expect(calculateCrystallizationRepeatability("-14,7", "-14,9")).toEqual({
      value: "0,2",
      isError: false,
    })
    expect(calculateCrystallizationRepeatability("-14,7", "-15,0")).toEqual({
      value: "0,3 > r=0,2 (Error)",
      isError: true,
    })
  })

  /**
   * Возвращает пустые результаты при некорректных исходных значениях.
   */
  test("returns empty results for invalid temperature values", () => {
    expect(calculateCrystallizationAverage("", "-14,7")).toBe("")
    expect(calculateCrystallizationAverage("abc", "-14,7")).toBe("")
    expect(calculateCrystallizationRepeatability("", "-14,7")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateCrystallizationRepeatability("-14,7", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
