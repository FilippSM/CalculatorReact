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
  /** Полный цикл: ловушка 10 см³, среднее округляется до 2 знаков. */
  test("calculates average from two measurements for 10 cm3 trap", () => {
    const result = calculateWaterContentAverageFromInputs({
      firstSample: "100",
      firstWaterVolume: "1,00",
      secondSample: "100",
      secondWaterVolume: "1,10",
      receiverTrap: "Приемник-ловушка 10 см³",
    })

    expect(result).toBe("1,05")
  })

  /** Полный цикл: ловушка 5 см³, X₁/X₂ с 3 знаками, среднее с 2 знаками. */
  test("calculates average from two measurements for 5 cm3 trap", () => {
    const result = calculateWaterContentAverageFromInputs({
      firstSample: "100",
      firstWaterVolume: "1,00",
      secondSample: "100",
      secondWaterVolume: "1,10",
      receiverTrap: "Приемник-ловушка 5 см³",
    })

    expect(result).toBe("1,05")
  })

  /** Расчёт среднего значения из двух параллелей. */
  test("calculates average from two water content measurements", () => {
    expect(calculateWaterContentAverage("1,00", "1,00")).toBe("1,00")
    expect(calculateWaterContentAverage("1,00", "1,10")).toBe("1,05")
    expect(calculateWaterContentAverage("0,03", "0,06")).toBe("0,05")
  })
})
