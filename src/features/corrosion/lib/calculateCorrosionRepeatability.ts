import { parseNumber } from "./parseNumber"

export type CorrosionRepeatabilityResult = {
  value: string
  limit: string
  isError: boolean
}

/**
 * Повторяемость |Imax − Imin|.
 * Норма r = 0,5 · Iср; при превышении — «N > r=… (Error)».
 */
export const calculateCorrosionRepeatability = (
  rate1: string,
  rate2: string,
  rate3: string,
): CorrosionRepeatabilityResult => {
  const r1 = parseNumber(rate1)
  const r2 = parseNumber(rate2)
  const r3 = parseNumber(rate3)

  if (r1 === null || r2 === null || r3 === null) {
    return { value: "", limit: "", isError: false }
  }

  const rates = [r1, r2, r3]
  const max = Math.max(...rates)
  const min = Math.min(...rates)
  const average = (r1 + r2 + r3) / 3
  const repeatability = Math.abs(max - min)
  const limit = average * 0.5

  const formattedRepeatability = repeatability.toFixed(1).replace(".", ",")
  const formattedLimit = limit.toFixed(1).replace(".", ",")

  if (repeatability > limit) {
    return {
      value: `${formattedRepeatability} > r=${formattedLimit} (Error)`,
      limit: formattedLimit,
      isError: true,
    }
  }

  return { value: formattedRepeatability, limit: formattedLimit, isError: false }
}
