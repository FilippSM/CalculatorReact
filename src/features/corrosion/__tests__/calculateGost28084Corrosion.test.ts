import { describe, expect, test } from "vitest"
import { calculateCorrosionAverage } from "../lib/calculateCorrosionAverage"
import { calculateCorrosionDelta } from "../lib/calculateCorrosionDelta"
import { calculateCorrosionRate } from "../lib/calculateCorrosionRate"
import { calculateCorrosionRepeatability } from "../lib/calculateCorrosionRepeatability"

describe("calculateGost28084Corrosion", () => {
  /**
   * Полный цикл расчёта коррозии меди по ГОСТ 28084 п. 4.5
   * для данных протокола.
   */
  test("calculates delta, rate, average and repeatability for protocol copper data", () => {
    const rate = calculateCorrosionRate("74", "49,30", "29,00", "2,90", "30,6999", "30,6987")

    expect(calculateCorrosionDelta("30,6999", "30,6987")).toBe("-0,0012")
    expect(rate).toBe("1,1")
    expect(calculateCorrosionAverage(rate, rate, rate)).toBe("1,1")
    expect(calculateCorrosionRepeatability(rate, rate, rate)).toEqual({
      value: "0,0",
      limit: "0,6",
      isError: false,
    })
  })

  /** Расчёт Δ и скорости коррозии для остальных металлов протокола. */
  test("calculates protocol rates for other metals", () => {
    expect(calculateCorrosionRate("74", "49,90", "25,10", "2,20", "20,0207", "20,0133")).toBe("7,7")
    expect(calculateCorrosionRate("74", "49,75", "24,90", "2,70", "23,8168", "23,8154")).toBe("1,4")
    expect(calculateCorrosionRate("74", "50,10", "25,00", "2,10", "19,7736", "19,7705")).toBe("3,3")
    expect(calculateCorrosionRate("74", "50,00", "25,25", "3,00", "26,3578", "26,3466")).toBe("10,3")
    expect(calculateCorrosionRate("74", "49,40", "24,10", "2,80", "8,3639", "8,3528")).toBe("10,8")
  })

  /**
   * Полный цикл расчёта коррозии меди при времени испытания 220 ч
   * для табличных данных: Δ = −0,0012, I = 0,4.
   */
  test("calculates delta, rate, average and repeatability for 220 h copper data", () => {
    const rate = calculateCorrosionRate("220", "49,30", "29,00", "2,90", "30,6999", "30,6987")

    expect(calculateCorrosionDelta("30,6999", "30,6987")).toBe("-0,0012")
    expect(rate).toBe("0,4")
    expect(calculateCorrosionAverage(rate, rate, rate)).toBe("0,4")
    expect(calculateCorrosionRepeatability(rate, rate, rate)).toEqual({
      value: "0,0",
      limit: "0,2",
      isError: false,
    })
  })

  /** Расчёт Δ и скорости коррозии при 220 ч для остальных металлов таблицы. */
  test("calculates 220 h rates for other metals", () => {
    expect(calculateCorrosionDelta("20,0207", "20,0133")).toBe("-0,0074")
    expect(calculateCorrosionRate("220", "49,90", "25,10", "2,20", "20,0207", "20,0133")).toBe("2,6")
    expect(calculateCorrosionDelta("23,8168", "23,8154")).toBe("-0,0014")
    expect(calculateCorrosionRate("220", "49,75", "24,90", "2,70", "23,8168", "23,8154")).toBe("0,5")
    expect(calculateCorrosionDelta("19,7736", "19,7705")).toBe("-0,0031")
    expect(calculateCorrosionRate("220", "50,10", "25,00", "2,10", "19,7736", "19,7705")).toBe("1,1")
    expect(calculateCorrosionDelta("26,3578", "26,3466")).toBe("-0,0112")
    expect(calculateCorrosionRate("220", "50,00", "25,25", "3,00", "26,3578", "26,3466")).toBe("3,5")
    expect(calculateCorrosionDelta("8,3639", "8,3528")).toBe("-0,0111")
    expect(calculateCorrosionRate("220", "49,40", "24,10", "2,80", "8,3639", "8,3528")).toBe("3,6")
  })

  /** Возвращает ошибку, если |Imax − Imin| превышает 0,5 · Iср. */
  test("returns an error when difference exceeds the limit", () => {
    expect(calculateCorrosionRepeatability("1,1", "1,1", "2,5")).toEqual({
      value: "1,4 > r=0,8 (Error)",
      limit: "0,8",
      isError: true,
    })
  })

  /** Возвращает пустой результат при некорректных данных. */
  test("returns empty values for invalid inputs", () => {
    expect(calculateCorrosionDelta("", "30,6987")).toBe("")
    expect(calculateCorrosionRate("74", "49,30", "29,00", "2,90", "30,6999", "")).toBe("")
    expect(calculateCorrosionAverage("1,1", "1,1", "")).toBe("")
    expect(calculateCorrosionRepeatability("1,1", "abc", "1,1")).toEqual({
      value: "",
      limit: "",
      isError: false,
    })
  })
})
