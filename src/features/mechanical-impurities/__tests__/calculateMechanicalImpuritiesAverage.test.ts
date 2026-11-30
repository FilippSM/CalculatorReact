import { describe, expect, test } from "vitest"
import { calculateMechanicalImpuritiesAverage } from "../lib/calculateMechanicalImpuritiesAverage"
import { calculateMechanicalImpuritiesContent } from "../lib/calculateMechanicalImpuritiesContent"

type MechanicalImpuritiesAverageInput = {
  firstM1: string
  firstM2: string
  firstM3: string
  secondM1: string
  secondM2: string
  secondM3: string
}

/** Полный цикл как в useMechanicalImpuritiesCalculations: X₁/X₂ → среднее Xср. */
const calculateMechanicalImpuritiesAverageFromInputs = ({
  firstM1,
  firstM2,
  firstM3,
  secondM1,
  secondM2,
  secondM3,
}: MechanicalImpuritiesAverageInput): string => {
  const firstX1 = calculateMechanicalImpuritiesContent(firstM1, firstM2, firstM3)
  const secondX2 = calculateMechanicalImpuritiesContent(secondM1, secondM2, secondM3)

  return calculateMechanicalImpuritiesAverage(firstX1, secondX2)
}

describe("calculateMechanicalImpuritiesAverage", () => {
  /** Полный цикл расчёта среднего из исходных масс. 
   * Округление среднего до двух значащих цифр.
  */
  test("calculates average from two measurements, rounds average to two significant digits", () => {
    const result = calculateMechanicalImpuritiesAverageFromInputs({
      firstM1: "47,0329",
      firstM2: "47,0315",
      firstM3: "100,00",
      secondM1: "47,0123",
      secondM2: "47,0100",
      secondM3: "100,03",
    })

    expect(result).toBe("0,0018")
  })
  test("calculates average from two measurements, rounds average to two significant digits", () => {
    const result = calculateMechanicalImpuritiesAverageFromInputs({
      firstM1: "47,0321",
      firstM2: "47,0315",
      firstM3: "100,02",
      secondM1: "46,4201",
      secondM2: "46,4194",
      secondM3: "100,00",
    })

    expect(result).toBe("0,00065")
  })

  /** Возвращает пустую строку при некорректном значении параллели. */
  test("returns an empty string for invalid content values", () => {
    expect(calculateMechanicalImpuritiesAverage("", "0,002299")).toBe("")
    expect(calculateMechanicalImpuritiesAverage("abc", "0,002299")).toBe("")
  })
})
