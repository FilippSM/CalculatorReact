import { describe, expect, test } from "vitest"
import {
  calculateEntityViscosityIndexFromGroups,
  calculateViscosityIndexForStrings,
} from "../lib/viscositycalculateIV"

type IndexViscosityInputs = {
  viscosity100: string
  viscosity40: string
}

/** Полный цикл как в useIndexViscosityCalculations: ν₁₀₀ + ν₄₀ → ИВ. */
const calculateGost25371FromInputs = ({ viscosity100, viscosity40 }: IndexViscosityInputs) =>
  calculateViscosityIndexForStrings(viscosity100, viscosity40)

describe("calculateGost25371", () => {
  /**
   * Полный цикл расчёта индекса вязкости по ГОСТ 25371.
   * Проверка ИВ для данных протокола и дополнительных пар ν₁₀₀ / ν₄₀.
   */
  test("calculates viscosity index for protocol test data", () => {
    const result = calculateGost25371FromInputs({
      viscosity100: "7,333",
      viscosity40: "36,83",
    })

    expect(result).toBe(169)
    expect(
      calculateGost25371FromInputs({
        viscosity100: "10,53",
        viscosity40: "64,45",
      }),
    ).toBe(153)
    expect(
      calculateGost25371FromInputs({
        viscosity100: "18,33",
        viscosity40: "142,7",
      }),
    ).toBe(144)
  })

  /**
   * Примеры расчёта из ГОСТ 25371 / ASTM D2270:
   * ИВ ≤ 100, ИВ > 100 и табличный Y с интерполяцией L и H.
   */
  test.each([
    {
      name: "VI <= 100, interpolation Y=8.86",
      viscosity100: "8,86",
      viscosity40: "73,30",
      expected: 92,
    },
    {
      name: "VI > 100, interpolation Y=5.05",
      viscosity100: "5,05",
      viscosity40: "22,83",
      expected: 156,
    },
    {
      name: "VI > 100, table Y=7.80",
      viscosity100: "7,80",
      viscosity40: "53,47",
      expected: 111,
    },
  ])("calculates viscosity index for $name", ({ viscosity100, viscosity40, expected }) => {
    expect(calculateGost25371FromInputs({ viscosity100, viscosity40 })).toBe(expected)
  })

  /**
   * Для табличного Y при U = L индекс вязкости равен 0,
   * при U = H индекс вязкости равен 100.
   */
  test.each([
    { viscosity100: "2,00", l: "7,994", h: "6,394" },
    { viscosity100: "7,30", l: "84,53", h: "51,78" },
    { viscosity100: "8,00", l: "100,0", h: "59,60" },
    { viscosity100: "10,0", l: "147,7", h: "82,87" },
    { viscosity100: "70,0", l: "4905", h: "1558" },
  ])("returns 0 and 100 for table viscosities at Y=$viscosity100", ({ viscosity100, l, h }) => {
    expect(calculateGost25371FromInputs({ viscosity100, viscosity40: l })).toBe(0)
    expect(calculateGost25371FromInputs({ viscosity100, viscosity40: h })).toBe(100)
  })

  /**
   * Линейная интерполяция L и H для Y, которого нет в таблице.
   */
  test("interpolates L and H for viscosity at 100C missing from the table", () => {
    expect(calculateGost25371FromInputs({ viscosity100: "7,35", viscosity40: "60" })).toBe(77)
    expect(calculateGost25371FromInputs({ viscosity100: "7,35", viscosity40: "50" })).toBe(108)
  })

  /**
   * Расчёт ИВ ≤ 100 по табличным L и H без интерполяции.
   */
  test("calculates viscosity index below 100 from table L and H", () => {
    expect(calculateGost25371FromInputs({ viscosity100: "7,30", viscosity40: "60" })).toBe(75)
    expect(calculateGost25371FromInputs({ viscosity100: "8,00", viscosity40: "80" })).toBe(50)
    expect(calculateGost25371FromInputs({ viscosity100: "4,00", viscosity40: "22" })).toBe(58)
  })

  /**
   * Для ν₁₀₀ > 70 мм²/с L и H считаются по формулам ГОСТ 25371.
   */
  test("calculates viscosity index when viscosity at 100C is above 70", () => {
    expect(calculateGost25371FromInputs({ viscosity100: "100", viscosity40: "9604" })).toBe(0)
    expect(calculateGost25371FromInputs({ viscosity100: "100", viscosity40: "2772" })).toBe(100)
    expect(calculateGost25371FromInputs({ viscosity100: "100", viscosity40: "5000" })).toBe(67)
    expect(calculateGost25371FromInputs({ viscosity100: "80", viscosity40: "2000" })).toBe(98)
    expect(calculateGost25371FromInputs({ viscosity100: "80", viscosity40: "1800" })).toBe(105)
  })

  /**
   * Поддержка чисел с точкой в качестве десятичного разделителя.
   */
  test("accepts values with decimal points", () => {
    expect(calculateGost25371FromInputs({ viscosity100: "7.333", viscosity40: "36.83" })).toBe(169)
    expect(calculateGost25371FromInputs({ viscosity100: "8.86", viscosity40: "73.30" })).toBe(92)
  })

  /**
   * Для нескольких полных пар усредняются ν₁₀₀ и ν₄₀, затем считается ИВ.
   */
  test("averages complete viscosity pairs before calculating viscosity index", () => {
    expect(
      calculateEntityViscosityIndexFromGroups([
        { viscosity100: "7,300", viscosity40: "36,80" },
        { viscosity100: "7,366", viscosity40: "36,86" },
      ]),
    ).toBe(169)

    expect(
      calculateEntityViscosityIndexFromGroups([
        { viscosity100: "8,86", viscosity40: "73,30" },
        { viscosity100: "5,05", viscosity40: "22,83" },
      ]),
    ).toBe(100)
  })

  /**
   * Неполные пары не участвуют в среднем: нужна и ν₁₀₀, и ν₄₀.
   */
  test("ignores incomplete viscosity pairs when averaging groups", () => {
    expect(
      calculateEntityViscosityIndexFromGroups([
        { viscosity100: "7,333", viscosity40: "" },
        { viscosity100: "8,86", viscosity40: "73,30" },
      ]),
    ).toBe(92)

    expect(
      calculateEntityViscosityIndexFromGroups([
        { viscosity100: "", viscosity40: "36,83" },
        { viscosity100: "7,333", viscosity40: "36,83" },
      ]),
    ).toBe(169)
  })

  /**
   * Одна полная пара даёт тот же ИВ, что и расчёт по двум вязкостям.
   */
  test("calculates entity viscosity index from a single complete pair", () => {
    expect(
      calculateEntityViscosityIndexFromGroups([{ viscosity100: "7,333", viscosity40: "36,83" }]),
    ).toBe(169)
  })

  /**
   * Возвращает null при некорректных исходных значениях.
   */
  test("returns null for invalid viscosity index values", () => {
    expect(calculateViscosityIndexForStrings("", "36,83")).toBeNull()
    expect(calculateViscosityIndexForStrings("7,333", "")).toBeNull()
    expect(calculateViscosityIndexForStrings("abc", "36,83")).toBeNull()
    expect(calculateViscosityIndexForStrings("7,333", "abc")).toBeNull()
    expect(calculateViscosityIndexForStrings("0", "36,83")).toBeNull()
    expect(calculateViscosityIndexForStrings("7,333", "0")).toBeNull()
    expect(calculateViscosityIndexForStrings("-7,333", "36,83")).toBeNull()
    expect(calculateViscosityIndexForStrings("7,333", "-36,83")).toBeNull()

    expect(calculateEntityViscosityIndexFromGroups([])).toBeNull()
    expect(
      calculateEntityViscosityIndexFromGroups([{ viscosity100: "", viscosity40: "" }]),
    ).toBeNull()
    expect(
      calculateEntityViscosityIndexFromGroups([
        { viscosity100: "abc", viscosity40: "36,83" },
        { viscosity100: "7,333", viscosity40: "xyz" },
      ]),
    ).toBeNull()
  })
})
