import { describe, expect, test } from "vitest"
import { calculatePourPointAverage } from "../lib/calculatePourPointAverage"

describe("calculatePourPointAverage", () => {
  /** Расчёт среднего tср для данных протокола. */
  test("calculates average for protocol test data", () => {
    expect(calculatePourPointAverage("-21", "-21")).toBe("-21")
  })

  /** Среднее tср = round((t₁ + t₂) / 2) до целого. */
  test("calculates average from two pour point measurements", () => {
    expect(calculatePourPointAverage("-21", "-21")).toBe("-21")
    expect(calculatePourPointAverage("-18", "-24")).toBe("-21")
    expect(calculatePourPointAverage("-20", "-22")).toBe("-21")
    expect(calculatePourPointAverage("-21", "-24")).toBe("-22")
    expect(calculatePourPointAverage("0", "-3")).toBe("-1")
    expect(calculatePourPointAverage("-21", "-27")).toBe("-24")
  })

  /** Поддержка чисел с точкой и запятой в качестве десятичного разделителя. */
  test("accepts values with decimal points and commas", () => {
    expect(calculatePourPointAverage("-21.0", "-21.0")).toBe("-21")
    expect(calculatePourPointAverage("-21,0", "-21,0")).toBe("-21")
    expect(calculatePourPointAverage("-18.0", "-24,0")).toBe("-21")
  })

  /** Возвращает пустую строку при некорректном значении измерения. */
  test("returns an empty string for invalid pour point values", () => {
    expect(calculatePourPointAverage("", "-21")).toBe("")
    expect(calculatePourPointAverage("-21", "")).toBe("")
    expect(calculatePourPointAverage("abc", "-21")).toBe("")
    expect(calculatePourPointAverage("-21", "abc")).toBe("")
  })
})
