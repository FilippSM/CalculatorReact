import { describe, expect, test } from "vitest"
import { calculateWaterContent } from "../lib/calculateWaterContent"
import { getWaterContentIntermediateDecimalPlaces } from "../lib/formatWaterContent"

describe("calculateWaterContent", () => {
  /** Расчёт содержания воды X, % по ГОСТ 2477 для данных протокола. */
  test("calculates water content for protocol test data", () => {
    expect(calculateWaterContent("100", "0,00", 2)).toBe("0,00")
    expect(calculateWaterContent("100", "0,03", 2)).toBe("0,03")
    expect(calculateWaterContent("100", "0,30", 2)).toBe("0,30")
    expect(calculateWaterContent("100", "1,00", 2)).toBe("1,00")
  })

  /** Расчёт содержания воды X, при разном объеме. */
  test("calculates water content from sample amount and water volume", () => {
    expect(calculateWaterContent("100", "1,00", 2)).toBe("1,00")
    expect(calculateWaterContent("100,1", "1,00", 2)).toBe("1,00")
    expect(calculateWaterContent("100,05", "1,00", 2)).toBe("1,00")
  })

  /** Для ловушки 10 см³ промежуточный результат округляется до 2 знаков. */
  test("rounds intermediate result to two decimal places for 10 cm3 trap", () => {
    const decimalPlaces = getWaterContentIntermediateDecimalPlaces("Приемник-ловушка 10 см³")

    expect(decimalPlaces).toBe(2)
    expect(calculateWaterContent("100", "1,20", decimalPlaces)).toBe("1,20")
  })

  /** Для ловушки 5 см³ промежуточный результат округляется до 3 знаков. */
  test("rounds intermediate result to three decimal places for 5 cm3 trap", () => {
    const decimalPlaces = getWaterContentIntermediateDecimalPlaces("Приемник-ловушка 5 см³")

    expect(decimalPlaces).toBe(3)
    expect(calculateWaterContent("100", "1,20", decimalPlaces)).toBe("1,200")
  })

  /** Поддержка чисел с точкой и запятойв качестве десятичного разделителя. */
  test("accepts values with decimal points", () => {
    expect(calculateWaterContent("100.1", "0,03", 2)).toBe("0,03")
    expect(calculateWaterContent("100,1", "0,03", 2)).toBe("0,03")
  })

  /** Возвращает пустую строку при некорректных исходных значениях. */
  test("returns an empty string for invalid sample or water volume", () => {
    expect(calculateWaterContent("", "1,00", 2)).toBe("")
    expect(calculateWaterContent("100", "", 2)).toBe("")
    expect(calculateWaterContent("abc", "1,00", 2)).toBe("")
    expect(calculateWaterContent("100", "abc", 2)).toBe("")
    expect(calculateWaterContent("0", "1,00", 2)).toBe("")
  })
})
