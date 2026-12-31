const parseNumber = (raw: string): number | null => {
  const value = parseFloat(raw.replace(",", "."))
  if (!Number.isFinite(value)) return null

  return value
}

export { parseNumber }
