import { parseNumber } from "./parseNumber"

/** Δ = m₂ − m₁, г. */
export const calculateCorrosionDelta = (massBefore: string, massAfter: string): string => {
  const before = parseNumber(massBefore)
  const after = parseNumber(massAfter)

  if (before === null || after === null) return ""

  return (after - before).toFixed(4).replace(".", ",")
}
