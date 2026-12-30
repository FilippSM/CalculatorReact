import { describe, expect, test } from "vitest"
import { calculateFreezingPointAverage } from "../lib/calculateFreezingPointAverage"

describe("calculateFreezingPointAverage", () => {
  /** Расчёт среднего tср для данных протокола. */
  test("calculates average for protocol test data", () => {
    expect(calculateFreezingPointAverage("-24", "-24")).toBe("-24")
  })

  /** Среднее tср = round((t₁ + t₂) / 2) до целого. */
  test("calculates average from two freezing point measurements", () => {
    expect(calculateFreezingPointAverage("-24", "-24")).toBe("-24")
    expect(calculateFreezingPointAverage("-21", "-27")).toBe("-24")
    expect(calculateFreezingPointAverage("-23", "-25")).toBe("-24")
    expect(calculateFreezingPointAverage("-24", "-26")).toBe("-25")
    expect(calculateFreezingPointAverage("0", "-3")).toBe("-1")
    expect(calculateFreezingPointAverage("-24", "-25")).toBe("-24")
    expect(calculateFreezingPointAverage("-24", "-25")).toBe("-24")
  })

  /** Поддержка чисел с точкой и запятой в качестве десятичного разделителя. */
  test("accepts values with decimal points and commas", () => {
    expect(calculateFreezingPointAverage("-24.0", "-24.0")).toBe("-24")
    expect(calculateFreezingPointAverage("-24,0", "-24,0")).toBe("-24")
    expect(calculateFreezingPointAverage("-21.0", "-27,0")).toBe("-24")
  })

  /** Возвращает пустую строку при некорректном значении измерения. */
  test("returns an empty string for invalid freezing point values", () => {
    expect(calculateFreezingPointAverage("", "-24")).toBe("")
    expect(calculateFreezingPointAverage("-24", "")).toBe("")
    expect(calculateFreezingPointAverage("abc", "-24")).toBe("")
    expect(calculateFreezingPointAverage("-24", "abc")).toBe("")
  })
})
