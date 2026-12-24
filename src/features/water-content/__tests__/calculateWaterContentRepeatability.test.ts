import { describe, expect, test } from "vitest"
import {
  calculateWaterContentRepeatability,
  getWaterContentRepeatabilityLimit,
} from "../lib/calculateWaterContentRepeatability"

describe("getWaterContentRepeatabilityLimit", () => {
  /** Выбор нормы повторяемости по среднему объёму воды V₀. */
  test.each([
    [0, 0.1],
    [1, 0.1],
    [1.01, 0.1],
    [5, 0.1],
    [6, 0.12],
    [10, 0.2],
  ])("returns repeatability limit for average water volume %s", (averageWaterVolume, expectedLimit) => {
    expect(getWaterContentRepeatabilityLimit(averageWaterVolume)).toBe(expectedLimit)
  })
})

describe("calculateWaterContentRepeatability", () => {
  /** Расчёт повторяемости для данных протокола. */
  test("calculates repeatability for protocol test data", () => {
    expect(calculateWaterContentRepeatability("0,00", "0,00", "0,00", "0,00")).toEqual({
      value: "0,00",
      isError: false,
    })
  })

  /** Расчёт допустимого расхождения между двумя параллелями. */
  test("calculates repeatability within the limit", () => {
    expect(calculateWaterContentRepeatability("1,00", "1,00", "1,00", "1,00")).toEqual({
      value: "0,00",
      isError: false,
    })
    expect(calculateWaterContentRepeatability("1,00", "1,10", "1,00", "1,10")).toEqual({
      value: "0,10",
      isError: false,
    })
    expect(calculateWaterContentRepeatability("6,00", "6,12", "6,00", "6,12")).toEqual({
      value: "0,12",
      isError: false,
    })
  })

  /** Возвращает ошибку, если расхождение превышает норму повторяемости. */
  test("returns an error when difference exceeds the limit", () => {
    expect(calculateWaterContentRepeatability("1,00", "1,11", "1,00", "1,11")).toEqual({
      value: "0,11 > r=0,10 (Error)",
      isError: true,
    })
    expect(calculateWaterContentRepeatability("6,00", "6,13", "6,00", "6,13")).toEqual({
      value: "0,13 > r=0,12 (Error)",
      isError: true,
    })
  })

  /** Возвращает пустой результат при некорректных данных. */
  test("returns an empty result for invalid values", () => {
    expect(calculateWaterContentRepeatability("", "1,00", "1,00", "1,00")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateWaterContentRepeatability("1,00", "abc", "1,00", "1,00")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateWaterContentRepeatability("1,00", "1,00", "", "1,00")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateWaterContentRepeatability("1,00", "1,00", "1,00", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
