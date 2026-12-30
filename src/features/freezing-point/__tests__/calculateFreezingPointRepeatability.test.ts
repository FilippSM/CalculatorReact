import { describe, expect, test } from "vitest"
import {
  calculateFreezingPointRepeatability,
  FREEZING_POINT_REPEATABILITY_LIMIT,
} from "../lib/calculateFreezingPointRepeatability"

describe("calculateFreezingPointRepeatability", () => {
  /** Норма повторяемости r по ГОСТ 20287 (Метод Б). */
  test("uses the GOST 20287 method B repeatability limit", () => {
    expect(FREEZING_POINT_REPEATABILITY_LIMIT).toBe(2)
  })

  /** Расчёт повторяемости для данных протокола. */
  test("calculates repeatability for protocol test data", () => {
    expect(calculateFreezingPointRepeatability("-24", "-24")).toEqual({
      value: "0",
      isError: false,
    })
  })

  /** Расчёт допустимого расхождения между двумя измерениями. */
  test("calculates repeatability within the limit", () => {
    expect(calculateFreezingPointRepeatability("-24", "-24")).toEqual({
      value: "0",
      isError: false,
    })
    expect(calculateFreezingPointRepeatability("-24", "-25")).toEqual({
      value: "1",
      isError: false,
    })
    expect(calculateFreezingPointRepeatability("-24", "-26")).toEqual({
      value: "2",
      isError: false,
    })
    expect(calculateFreezingPointRepeatability("-24,2", "-24,4")).toEqual({
      value: "0,2",
      isError: false,
    })
  })

  /** Возвращает ошибку, если расхождение превышает норму повторяемости. */
  test("returns an error when difference exceeds the limit", () => {
    expect(calculateFreezingPointRepeatability("-24", "-27")).toEqual({
      value: "3 > r=2 (Error)",
      isError: true,
    })
    expect(calculateFreezingPointRepeatability("-21", "-24")).toEqual({
      value: "3 > r=2 (Error)",
      isError: true,
    })
  })

  /** Поддержка чисел с точкой в качестве десятичного разделителя. */
  test("accepts values with decimal points", () => {
    expect(calculateFreezingPointRepeatability("-24.0", "-26.0")).toEqual({
      value: "2",
      isError: false,
    })
  })

  /** Возвращает пустой результат при некорректных данных. */
  test("returns an empty result for invalid values", () => {
    expect(calculateFreezingPointRepeatability("", "-24")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateFreezingPointRepeatability("-24", "")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateFreezingPointRepeatability("abc", "-24")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateFreezingPointRepeatability("-24", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
