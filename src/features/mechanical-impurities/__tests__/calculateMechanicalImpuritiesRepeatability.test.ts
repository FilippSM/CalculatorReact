import { describe, expect, test } from "vitest"
import {
  calculateMechanicalImpuritiesRepeatability,
  getMechanicalImpuritiesRepeatabilityLimit,
} from "../lib/calculateMechanicalImpuritiesRepeatability"

describe("getMechanicalImpuritiesRepeatabilityLimit", () => {
  /** Выбор нормы повторяемости по среднему значению Xср. */
  test.each([
    [0.01, 0.0025],
    [0.1, 0.005],
    [1, 0.01],
    [1.01, 0.1],
  ])("returns repeatability limit for average %s", (average, expectedLimit) => {
    expect(getMechanicalImpuritiesRepeatabilityLimit(average)).toBe(expectedLimit)
  })
})

describe("calculateMechanicalImpuritiesRepeatability", () => {
  /** Расчёт допустимого расхождения между двумя параллелями. */
  test("calculates repeatability within the limit", () => {
    expect(
      calculateMechanicalImpuritiesRepeatability("0,0014", "0,002299", "0,0018"),
    ).toEqual({
      value: "0,000899",
      isError: false,
    })
  })

  /** Возвращает ошибку, если расхождение превышает норму повторяемости. */
  test("returns an error when difference exceeds the limit", () => {
    expect(
      calculateMechanicalImpuritiesRepeatability("0,001", "0,004", "0,0025"),
    ).toEqual({
      value: "0,003 > r (Error)",
      isError: true,
    })
  })

  /** Возвращает пустой результат при некорректных данных. */
  test("returns an empty result for invalid values", () => {
    expect(calculateMechanicalImpuritiesRepeatability("", "0,002", "0,0015")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateMechanicalImpuritiesRepeatability("0,001", "abc", "0,0015")).toEqual({
      value: "",
      isError: false,
    })
  })
})
