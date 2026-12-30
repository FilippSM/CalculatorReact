import { describe, expect, test } from "vitest"
import {
  calculateMechanicalImpuritiesAverage,
  calculateMechanicalImpuritiesContent,
} from "@/features/mechanical-impurities"
import {
  calculateMechanicalImpuritiesGost6479Repeatability,
  MECHANICAL_IMPURITIES_GOST6479_REPEATABILITY_LIMIT,
} from "../lib/calculateMechanicalImpuritiesGost6479Repeatability"

describe("calculateMechanicalImpuritiesGost6479Repeatability", () => {
  /** Норма повторяемости r по ГОСТ 6479. */
  test("uses the GOST 6479 repeatability limit", () => {
    expect(MECHANICAL_IMPURITIES_GOST6479_REPEATABILITY_LIMIT).toBe(0.025)
  })

  /** Расчёт X₁, X₂, повторяемости и среднего для данных протокола. */
  test("calculates protocol test data", () => {
    const firstX1 = calculateMechanicalImpuritiesContent("47,0257", "47,0245", "10,03")
    const secondX2 = calculateMechanicalImpuritiesContent("46,4137", "46,4123", "10,00")

    expect(firstX1).toBe("0,01196")
    expect(secondX2).toBe("0,01400")
    expect(calculateMechanicalImpuritiesAverage(firstX1, secondX2)).toBe("0,013")
    expect(calculateMechanicalImpuritiesGost6479Repeatability(firstX1, secondX2)).toEqual({
      value: "0,002",
      isError: false,
    })

    const pictureFirstX1 = calculateMechanicalImpuritiesContent("47,0125", "47,0111", "10,00")
    const pictureSecondX2 = calculateMechanicalImpuritiesContent("46,4077", "46,4055", "10,00")

    expect(pictureFirstX1).toBe("0,01400")
    expect(pictureSecondX2).toBe("0,02200")
    expect(calculateMechanicalImpuritiesAverage(pictureFirstX1, pictureSecondX2)).toBe("0,018")
    expect(calculateMechanicalImpuritiesGost6479Repeatability(pictureFirstX1, pictureSecondX2)).toEqual({
      value: "0,008",
      isError: false,
    })
  })

  /** Расчёт допустимого расхождения между двумя параллелями. */
  test("calculates repeatability within the limit", () => {
    expect(calculateMechanicalImpuritiesGost6479Repeatability("0,01196", "0,01400")).toEqual({
      value: "0,002",
      isError: false,
    })
    expect(calculateMechanicalImpuritiesGost6479Repeatability("0,010", "0,035")).toEqual({
      value: "0,025",
      isError: false,
    })
  })

  /** Возвращает ошибку, если расхождение превышает норму повторяемости. */
  test("returns an error when difference exceeds the limit", () => {
    expect(calculateMechanicalImpuritiesGost6479Repeatability("0,010", "0,036")).toEqual({
      value: "0,026 > r=0,025 (Error)",
      isError: true,
    })
    expect(calculateMechanicalImpuritiesGost6479Repeatability("0,01196", "0,04000")).toEqual({
      value: "0,028 > r=0,025 (Error)",
      isError: true,
    })
  })

  /** Поддержка чисел с точкой в качестве десятичного разделителя. */
  test("accepts values with decimal points", () => {
    expect(calculateMechanicalImpuritiesGost6479Repeatability("0.01196", "0.01400")).toEqual({
      value: "0,002",
      isError: false,
    })
  })

  /** Возвращает пустой результат при некорректных данных. */
  test("returns an empty result for invalid values", () => {
    expect(calculateMechanicalImpuritiesGost6479Repeatability("", "0,01400")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateMechanicalImpuritiesGost6479Repeatability("0,01196", "abc")).toEqual({
      value: "",
      isError: false,
    })
  })
})
