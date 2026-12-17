import { describe, expect, test } from "vitest"
import {
  calculateCrystallizationStartAverage,
  calculateCrystallizationStartRepeatability,
} from "../lib/resolveCrystallizationStartFieldValue"

describe("calculateGost28084", () => {
  /**
   * Полный цикл расчёта температуры начала кристаллизации по ГОСТ 28084 п.4.3.
   * Проверка среднего и повторяемости для данных протокола.
   */
  test("calculates average and repeatability for protocol test data", () => {
    const first = "-20,0"
    const second = "-20,6"

    expect(calculateCrystallizationStartAverage(first, second)).toBe("-20,3")
    expect(calculateCrystallizationStartRepeatability(first, second)).toEqual({
      value: "0,6",
      isError: false,
    })
  })

  /**
   * Расчёт среднего значения из двух измерений температуры.
   */
  test("calculates average from two temperature measurements", () => {
    expect(calculateCrystallizationStartAverage("-20,0", "-20,6")).toBe("-20,3")
    expect(calculateCrystallizationStartAverage("-40,0", "-39,0")).toBe("-39,5")
    expect(calculateCrystallizationStartAverage("-25,5", "-25,5")).toBe("-25,5")
  })

  /**
   * Расчёт сходимости по двум измерениям температуры.
   * Проверка ошибки при превышении r и успешного случая.
   */
  test("calculates repeatability from two temperature measurements", () => {
    expect(calculateCrystallizationStartRepeatability("-20,0", "-20,0")).toEqual({
      value: "0,0",
      isError: false,
    })
    expect(calculateCrystallizationStartRepeatability("-20,0", "-20,6")).toEqual({
      value: "0,6",
      isError: false,
    })
    expect(calculateCrystallizationStartRepeatability("-20,0", "-22,0")).toEqual({
      value: "2,0",
      isError: false,
    })
    expect(calculateCrystallizationStartRepeatability("-20,0", "-22,5")).toEqual({
      value: "2,5 > r=2 (Error)",
      isError: true,
    })
  })

  /**
   * Возвращает пустые результаты при некорректных исходных значениях.
   */
  test("returns empty results for invalid temperature values", () => {
    expect(calculateCrystallizationStartAverage("", "-20,0")).toBe("")
    expect(calculateCrystallizationStartAverage("abc", "-20,0")).toBe("")
    expect(calculateCrystallizationStartRepeatability("", "-20,0")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateCrystallizationStartRepeatability("-20,0", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
