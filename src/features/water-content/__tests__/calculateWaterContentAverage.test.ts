import { describe, expect, test } from "vitest"
import { calculateWaterContent } from "../lib/calculateWaterContent"
import { calculateWaterContentAverage } from "../lib/calculateWaterContentAverage"
import { getWaterContentIntermediateDecimalPlaces } from "../lib/formatWaterContent"

type WaterContentAverageInput = {
  firstSample: string
  firstWaterVolume: string
  secondSample: string
  secondWaterVolume: string
  receiverTrap: string
}

/** Полный цикл как в useWaterContentCalculations: X₁/X₂ → среднее Xср. */
const calculateWaterContentAverageFromInputs = ({
  firstSample,
  firstWaterVolume,
  secondSample,
  secondWaterVolume,
  receiverTrap,
}: WaterContentAverageInput): string => {
  const intermediateDecimalPlaces = getWaterContentIntermediateDecimalPlaces(receiverTrap)
  const firstValue = calculateWaterContent(firstSample, firstWaterVolume, intermediateDecimalPlaces)
  const secondValue = calculateWaterContent(secondSample, secondWaterVolume, intermediateDecimalPlaces)

  return calculateWaterContentAverage(firstValue, secondValue)
}

describe("calculateWaterContentAverage", () => {
  /**
   * Полный цикл расчёта среднего содержания воды по ГОСТ 2477.
   * Проверка X₁, X₂ и Xср для данных протокола.
   */
  test("calculates average for protocol test data", () => {
    const result = calculateWaterContentAverageFromInputs({
      firstSample: "100",
      firstWaterVolume: "0,00",
      secondSample: "100",
      secondWaterVolume: "0,00",
      receiverTrap: "Приемник-ловушка 10 см³",
    })

    expect(result).toBe("0,00")
  })

  /** Полный цикл: ловушка 10 см³, среднее округляется до 2 знаков. */
  test("calculates average from two measurements for 10 cm3 trap", () => {
    const result = calculateWaterContentAverageFromInputs({
      firstSample: "100",
      firstWaterVolume: "1,00",
      secondSample: "100",
      secondWaterVolume: "1,20",
      receiverTrap: "Приемник-ловушка 10 см³",
    })

    expect(result).toBe("1,10")
  })

  /** Полный цикл: ловушка 5 см³, X₁/X₂ с 3 знаками, среднее с 2 знаками. */
  test("calculates average from two measurements for 5 cm3 trap", () => {
    const firstValue = calculateWaterContent("100", "1,234", 3)
    const secondValue = calculateWaterContent("100", "1,246", 3)

    expect(firstValue).toBe("1,234")
    expect(secondValue).toBe("1,246")
    expect(calculateWaterContentAverage(firstValue, secondValue)).toBe("1,24")
    expect(
      calculateWaterContentAverageFromInputs({
        firstSample: "100",
        firstWaterVolume: "1,234",
        secondSample: "100",
        secondWaterVolume: "1,246",
        receiverTrap: "Приемник-ловушка 5 см³",
      }),
    ).toBe("1,24")
  })

  /** Расчёт среднего значения из двух параллелей. */
  test("calculates average from two water content measurements", () => {
    expect(calculateWaterContentAverage("1,00", "1,00")).toBe("1,00")
    expect(calculateWaterContentAverage("1,00", "1,20")).toBe("1,10")
    expect(calculateWaterContentAverage("0,00", "0,00")).toBe("0,00")
  })

  /** Возвращает пустую строку при некорректном значении параллели. */
  test("returns an empty string for invalid content values", () => {
    expect(calculateWaterContentAverage("", "1,00")).toBe("")
    expect(calculateWaterContentAverage("1,00", "")).toBe("")
    expect(calculateWaterContentAverage("abc", "1,00")).toBe("")
    expect(calculateWaterContentAverage("1,00", "abc")).toBe("")
  })
})
