import { describe, expect, test } from "vitest"
import {
  calculateDensity,
  DENSITY_AT20_CORRECTION,
  DENSITY_AT20_UNIT,
  DENSITY_NO_CORRECTION,
} from "../lib/calculateDensity"
import { calculateDensityAverage } from "../lib/calculateDensityAverage"
import { calculateDensityRepeatability } from "../lib/calculateDensityRepeatability"
import { formatDensityValue } from "../lib/formatDensityValue"

describe("calculateDensity", () => {
  /**
   * Проверка расчета плотности при 20 °C с поправкой 1,4.
   */
  test("calculates density at 20C with 1.4 correction for protocol test data", () => {
    expect(calculateDensity("800,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(802.1)
    expect(calculateDensity("810,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(812.1)
    expect(calculateDensity("820,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(822.1)
    expect(calculateDensity("830,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(832.1)
    expect(calculateDensity("840,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(842.1)
    expect(calculateDensity("850,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(852.1)
    expect(calculateDensity("860,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(862.1)
    expect(calculateDensity("870,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(872.0)
    expect(calculateDensity("880,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(882.0)
    expect(calculateDensity("890,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(892.0)
    expect(calculateDensity("900,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(902.0)
    expect(calculateDensity("910,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)).toBe(912.0)
  })
  /**
   * Полный цикл расчёта плотности при 20 °C.
   * Без поправки и с поправкой 1,4; проверка среднего.
   */
  test("calculates density at 20C with 1.4 correction for protocol test data", () => {
    const first = calculateDensity("863,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)
    const second = calculateDensity("875,0", "22,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)
    const firstAt20 = calculateDensity("863,0", "21,0", DENSITY_AT20_UNIT, DENSITY_NO_CORRECTION)
    const secondAt20 = calculateDensity("875,0", "22,0", DENSITY_AT20_UNIT, DENSITY_NO_CORRECTION)

    expect(first).not.toBeNull()
    expect(second).not.toBeNull()
    expect(formatDensityValue(firstAt20!, DENSITY_AT20_UNIT)).toBe("863,7")
    expect(formatDensityValue(secondAt20!, DENSITY_AT20_UNIT)).toBe("876,3")
    expect(formatDensityValue(first!, DENSITY_AT20_UNIT)).toBe("865,1")
    expect(formatDensityValue(second!, DENSITY_AT20_UNIT)).toBe("877,7")
    expect(calculateDensityAverage(first, second, DENSITY_AT20_UNIT)).toBe("871,4")
  })

  /**
   * Расчёт сходимости по скорректированным плотностям.
   * Проверка ошибки при превышении r и успешного случая.
   */
  test("calculates repeatability from corrected densities", () => {
    const first = calculateDensity("863,0", "21,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)
    const second = calculateDensity("875,0", "22,0", DENSITY_AT20_UNIT, DENSITY_AT20_CORRECTION)

    expect(calculateDensityRepeatability(first, second)).toEqual({
      value: "12,6 > r (Error)",
      isError: true,
    })
    expect(calculateDensityRepeatability(865, 865.3)).toEqual({
      value: "0,3",
      isError: false,
    })
  })
})
