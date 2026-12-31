import { parseNumber } from "./parseNumber"

/**
 * Скорость коррозии I, г/м²·сут:
 * I = 24 · 10⁶ · (m₁ − m₂) / (t · 2 · (l + l + a · b))
 */
export const calculateCorrosionRate = (
  time: string,
  length: string,
  width: string,
  thickness: string,
  massBefore: string,
  massAfter: string,
): string => {
  const timeNum = parseNumber(time)
  const lengthNum = parseNumber(length)
  const widthNum = parseNumber(width)
  const thicknessNum = parseNumber(thickness)
  const massBeforeNum = parseNumber(massBefore)
  const massAfterNum = parseNumber(massAfter)

  if (
    timeNum === null ||
    lengthNum === null ||
    widthNum === null ||
    thicknessNum === null ||
    massBeforeNum === null ||
    massAfterNum === null
  ) {
    return ""
  }

  if (timeNum === 0 || lengthNum === 0 || widthNum === 0 || thicknessNum === 0) return ""

  const massDifference = massBeforeNum - massAfterNum
  const denominator = timeNum * 2 * (lengthNum + lengthNum + widthNum * thicknessNum)
  const rate = (24 * 10 ** 6 * massDifference) / denominator

  return rate.toFixed(1).replace(".", ",")
}
