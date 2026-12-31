import { parseNumber } from "./parseNumber"

/** Среднее значение Iср = (I₁ + I₂ + I₃) / 3 */
export const calculateCorrosionAverage = (rate1: string, rate2: string, rate3: string): string => {
  const r1 = parseNumber(rate1)
  const r2 = parseNumber(rate2)
  const r3 = parseNumber(rate3)

  if (r1 === null || r2 === null || r3 === null) return ""

  return ((r1 + r2 + r3) / 3).toFixed(1).replace(".", ",")
}
