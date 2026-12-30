import { describe, expect, test } from "vitest"
import {
  calculatePourPointRepeatability,
  POUR_POINT_REPEATABILITY_LIMIT,
} from "../lib/calculatePourPointRepeatability"

describe("calculatePourPointRepeatability", () => {
  /** Норма повторяемости r по ГОСТ 20287 (Метод А). */
  test("uses the GOST 20287 method A repeatability limit", () => {
    expect(POUR_POINT_REPEATABILITY_LIMIT).toBe(6)
  })

  /** Расчёт повторяемости для данных протокола. */
  test("calculates repeatability for protocol test data", () => {
    expect(calculatePourPointRepeatability("-21", "-21")).toEqual({
      value: "0",
      isError: false,
    })
  })

  /** Расчёт допустимого расхождения между двумя измерениями. */
  test("calculates repeatability within the limit", () => {
    expect(calculatePourPointRepeatability("-21", "-21")).toEqual({
      value: "0",
      isError: false,
    })
    expect(calculatePourPointRepeatability("-21", "-24")).toEqual({
      value: "3",
      isError: false,
    })
    expect(calculatePourPointRepeatability("-21", "-27")).toEqual({
      value: "6",
      isError: false,
    })
    expect(calculatePourPointRepeatability("-21,5", "-21")).toEqual({
      value: "0,5",
      isError: false,
    })
    expect(calculatePourPointRepeatability("-21,2", "-21,4")).toEqual({
      value: "0,2",
      isError: false,
    })
  })

  /** Возвращает ошибку, если расхождение превышает норму повторяемости. */
  test("returns an error when difference exceeds the limit", () => {
    expect(calculatePourPointRepeatability("-21", "-28")).toEqual({
      value: "7 > r=6 (Error)",
      isError: true,
    })
    expect(calculatePourPointRepeatability("-18", "-27")).toEqual({
      value: "9 > r=6 (Error)",
      isError: true,
    })
  })

  /** Поддержка чисел с точкой в качестве десятичного разделителя. */
  test("accepts values with decimal points", () => {
    expect(calculatePourPointRepeatability("-21.0", "-24.0")).toEqual({
      value: "3",
      isError: false,
    })
    expect(calculatePourPointRepeatability("-21.5", "-21.0")).toEqual({
      value: "0,5",
      isError: false,
    })
  })

  /** Возвращает пустой результат при некорректных данных. */
  test("returns an empty result for invalid values", () => {
    expect(calculatePourPointRepeatability("", "-21")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculatePourPointRepeatability("-21", "")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculatePourPointRepeatability("abc", "-21")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculatePourPointRepeatability("-21", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
