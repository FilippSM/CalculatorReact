export const parseNumber = (raw: string): number | null => {
  const normalized = raw.replace(",", ".").trim()
  if (normalized === "") return null

  const value = Number(normalized)
  if (!Number.isFinite(value)) return null

  return value
}

export const WATER_CONTENT_FINAL_DECIMAL_PLACES = 2
export const WATER_CONTENT_INTERMEDIATE_DECIMAL_PLACES_5CM3 = 3
export const WATER_CONTENT_INTERMEDIATE_DECIMAL_PLACES_10CM3 = 2

/**
 * Округляет значение по школьному правилу до `decimalPlaces` знаков после запятой.
 * Цифра 5 и больше округляется от нуля: `0,045` → `0,05`.
 *
 * Нужна вместо `toFixed`, потому что из‑за двоичного хранения
 * `0.045.toFixed(2)` даёт `"0.04"`.
 *
 * @param value Исходное значение.
 * @param decimalPlaces Количество знаков после запятой.
 * @returns Значение, округлённое до `decimalPlaces` знаков.
 */
export const roundWaterContentValue = (value: number, decimalPlaces: number): number => {
  if (!Number.isFinite(value)) return value

  const factor = 10 ** decimalPlaces
  const sign = value < 0 ? -1 : 1
  const scaled = Math.abs(value) * factor

  return (sign * Math.round(scaled + 1e-10)) / factor
}

/**
 * Форматирует содержание воды с округлением по школьному правилу
 * и заменой десятичной точки на запятую.
 *
 * @param value Исходное значение.
 * @param decimalPlaces Количество знаков после запятой.
 * @returns Строка вида `"0,05"`.
 */
export const formatWaterContentValue = (value: number, decimalPlaces: number): string =>
  roundWaterContentValue(value, decimalPlaces).toFixed(decimalPlaces).replace(".", ",")

export const getWaterContentIntermediateDecimalPlaces = (receiverTrap: string): number =>
  receiverTrap.includes("5 см")
    ? WATER_CONTENT_INTERMEDIATE_DECIMAL_PLACES_5CM3
    : WATER_CONTENT_INTERMEDIATE_DECIMAL_PLACES_10CM3
