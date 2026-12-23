import { describe, expect, test } from "vitest"
import { viscosityPrecisionData } from "../constans/viscosityPrecisionData"
import { calculateDeterminability } from "../lib/calculateDeterminability"
import { calculateFlowTimeAverage } from "../lib/calculateFlowTimeAverage"
import { calculateProtocolViscosity } from "../lib/calculateProtocolViscosity"
import { calculateViscosityAverage } from "../lib/calculateRepeatability"
import { calculateKinematicViscosityRepeatability } from "../lib/resolveKinematicViscosityFieldValue"

const PRECISION_NAME = "Компаундированные масла при 40 °С и 100 °С"
const precision = viscosityPrecisionData.find((item) => item.name === PRECISION_NAME)

const PRECISION_VARIANTS = [
  {
    name: "Компаундированные масла при 40 °С и 100 °С",
    expectedD: (y: number) => 0.0013 * y,
    expectedR: (x: number) => 0.0026 * x,
  },
  {
    name: "Базовые масла при 40 °С и 100 °С",
    expectedD: (y: number) => 0.002 * y,
    expectedR: (x: number) => 0.0011 * x,
  },
  {
    name: "Прочие нефтепродукты",
    expectedD: (y: number) => 0.002 * y,
    expectedR: (y: number) => 0.0035 * y,
  },
] as const

const SAMPLE_PRECISION_VALUES = [1, 7.333, 36.8, 100, 239.65, 327.91]

const getPrecision = (name: string) => {
  const selected = viscosityPrecisionData.find((item) => item.name === name)
  expect(selected).toBeDefined()
  return selected!
}

type KinematicViscosityInputs = {
  firstT1: string
  firstT2: string
  firstConstant: string
  secondT1: string
  secondT2: string
  secondConstant: string
}

/** Полный цикл как в useKinematicViscosityCalculations: tср → ν → d → νср → r. */
const calculateGost33FromInputs = ({
  firstT1,
  firstT2,
  firstConstant,
  secondT1,
  secondT2,
  secondConstant,
}: KinematicViscosityInputs) => {
  const firstTAverage = calculateFlowTimeAverage(firstT1, firstT2)
  const secondTAverage = calculateFlowTimeAverage(secondT1, secondT2)
  const firstV1 = calculateProtocolViscosity(firstTAverage, firstConstant)
  const secondV2 = calculateProtocolViscosity(secondTAverage, secondConstant)
  const average = calculateViscosityAverage(firstV1, secondV2)

  return {
    firstTAverage,
    secondTAverage,
    firstV1,
    secondV2,
    firstDeterminability: precision
      ? calculateDeterminability(firstT1, firstT2, firstTAverage, precision.d).value
      : "",
    secondDeterminability: precision
      ? calculateDeterminability(secondT1, secondT2, secondTAverage, precision.d).value
      : "",
    average,
    repeatability: calculateKinematicViscosityRepeatability(firstV1, secondV2, average).value,
  }
}

describe("calculateGost33", () => {
  /**
   * Полный цикл расчёта кинематической вязкости при 100°C по ГОСТ 33.
   * Проверка среднего времени, вязкости, определяемости, среднего и повторяемости
   * для данных протокола.
   */
  test("calculates kinematic viscosity at 100C for protocol test data", () => {
    const result = calculateGost33FromInputs({
      firstT1: "239,77",
      firstT2: "239,52",
      firstConstant: "0,030584",
      secondT1: "239,94",
      secondT2: "239,78",
      secondConstant: "0,030584",
    })

    expect(result.firstTAverage).toBe("239,65")
    expect(result.secondTAverage).toBe("239,86")
    expect(result.firstV1).toBe("7,32946")
    expect(result.secondV2).toBe("7,33588")
    expect(result.firstDeterminability).toBe("0,10")
    expect(result.secondDeterminability).toBe("0,07")
    expect(result.average).toBe("7,333")
    expect(result.repeatability).toBe("0,09")
    expect(calculateKinematicViscosityRepeatability(result.firstV1, result.secondV2, result.average)).toEqual({
      value: "0,09",
      isError: false,
    })
  })

  /**
   * Полный цикл расчёта кинематической вязкости при 40°C по ГОСТ 33.
   * Проверка среднего времени, вязкости, определяемости, среднего и повторяемости
   * для данных протокола.
   */
  test("calculates kinematic viscosity at 40C for protocol test data", () => {
    const result = calculateGost33FromInputs({
      firstT1: "327,90",
      firstT2: "327,91",
      firstConstant: "0,11222",
      secondT1: "327,81",
      secondT2: "328,02",
      secondConstant: "0,11222",
    })

    expect(result.firstTAverage).toBe("327,90")
    expect(result.secondTAverage).toBe("327,91")
    expect(result.firstV1).toBe("36,7969")
    expect(result.secondV2).toBe("36,7981")
    expect(result.firstDeterminability).toBe("0,00")
    expect(result.secondDeterminability).toBe("0,06")
    expect(result.average).toBe("36,80")
    expect(result.repeatability).toBe("0,00")
    expect(calculateKinematicViscosityRepeatability(result.firstV1, result.secondV2, result.average)).toEqual({
      value: "0,00",
      isError: false,
    })
  })

  /**
   * Расчёт среднего значения из двух измерений кинематической вязкости.
   * Округление до четырёх значащих цифр.
   */
  test("calculates average from two kinematic viscosity measurements", () => {
    expect(calculateViscosityAverage("7,32946", "7,33588")).toBe("7,333")
    expect(calculateViscosityAverage("36,8268", "36,8279")).toBe("36,83")
    expect(calculateViscosityAverage("7,000", "7,000")).toBe("7,000")
    expect(calculateViscosityAverage("10,00", "10,20")).toBe("10,10")
  })

  /**
   * Для выбранного варианта прецизионности d и r совпадают с формулами ГОСТ 33.
   */
  test.each(PRECISION_VARIANTS)("uses selected d and r formulas for $name", ({ name, expectedD, expectedR }) => {
    const selected = getPrecision(name)

    for (const value of SAMPLE_PRECISION_VALUES) {
      expect(selected.d(value)).toBeCloseTo(expectedD(value), 12)
      expect(selected.r(value)).toBeCloseTo(expectedR(value), 12)
    }
  })

  /**
   * Расчёт повторяемости по двум измерениям кинематической вязкости.
   * Проверка ошибки при превышении r и успешного случая.
   */
  test("calculates repeatability from two kinematic viscosity measurements", () => {
    expect(calculateKinematicViscosityRepeatability("7,333", "7,333", "7,333")).toEqual({
      value: "0,00",
      isError: false,
    })
    expect(calculateKinematicViscosityRepeatability("7,32946", "7,33588", "7,333")).toEqual({
      value: "0,09",
      isError: false,
    })
    expect(calculateKinematicViscosityRepeatability("36,8268", "36,8279", "36,83")).toEqual({
      value: "0,00",
      isError: false,
    })
    expect(calculateKinematicViscosityRepeatability("7,330", "7,350", "7,340")).toEqual({
      value: "0,27 > r=0,26 (Error)",
      isError: true,
    })
    expect(calculateKinematicViscosityRepeatability("36,80", "36,90", "36,85")).toEqual({
      value: "0,27 > r=0,26 (Error)",
      isError: true,
    })
  })

  /**
   * Расчёт определяемости по двум измерениям времени истечения.
   * Проверка ошибки при превышении d и успешного случая.
   */
  test("calculates determinability from two flow time measurements", () => {
    expect(precision).toBeDefined()

    expect(calculateDeterminability("239,77", "239,77", "239,77", precision!.d)).toEqual({
      value: "0,00",
      isError: false,
    })
    expect(calculateDeterminability("239,77", "239,52", "239,65", precision!.d)).toEqual({
      value: "0,10",
      isError: false,
    })
    expect(calculateDeterminability("239,94", "239,78", "239,86", precision!.d)).toEqual({
      value: "0,07",
      isError: false,
    })
    expect(calculateDeterminability("327,90", "327,91", "327,90", precision!.d)).toEqual({
      value: "0,00",
      isError: false,
    })
    expect(calculateDeterminability("327,81", "328,02", "327,91", precision!.d)).toEqual({
      value: "0,06",
      isError: false,
    })
    expect(calculateDeterminability("239,00", "240,00", "239,50", precision!.d)).toEqual({
      value: "0,42 > d=0,13 (Error)",
      isError: true,
    })
    expect(calculateDeterminability("327,00", "328,00", "327,50", precision!.d)).toEqual({
      value: "0,31 > d=0,13 (Error)",
      isError: true,
    })
  })

  /**
   * Повторяемость для выбранного варианта прецизионности.
   * Предел r зависит от формулы выбранного типа нефтепродукта.
   */
  test.each([
    {
      name: "Компаундированные масла при 40 °С и 100 °С",
      firstV1: "7,32946",
      secondV2: "7,33588",
      average: "7,333",
      expected: { value: "0,09", isError: false },
    },
    {
      name: "Базовые масла при 40 °С и 100 °С",
      firstV1: "7,32946",
      secondV2: "7,33588",
      average: "7,333",
      expected: { value: "0,09", isError: false },
    },
    {
      name: "Прочие нефтепродукты",
      firstV1: "7,32946",
      secondV2: "7,33588",
      average: "7,333",
      expected: { value: "0,09", isError: false },
    },
    {
      name: "Компаундированные масла при 40 °С и 100 °С",
      firstV1: "7,330",
      secondV2: "7,348",
      average: "7,339",
      expected: { value: "0,25", isError: false },
    },
    {
      name: "Базовые масла при 40 °С и 100 °С",
      firstV1: "7,330",
      secondV2: "7,348",
      average: "7,339",
      expected: { value: "0,25 > r=0,11 (Error)", isError: true },
    },
    {
      name: "Прочие нефтепродукты",
      firstV1: "7,330",
      secondV2: "7,348",
      average: "7,339",
      expected: { value: "0,25", isError: false },
    },
    {
      name: "Компаундированные масла при 40 °С и 100 °С",
      firstV1: "7,330",
      secondV2: "7,350",
      average: "7,340",
      expected: { value: "0,27 > r=0,26 (Error)", isError: true },
    },
    {
      name: "Базовые масла при 40 °С и 100 °С",
      firstV1: "7,330",
      secondV2: "7,350",
      average: "7,340",
      expected: { value: "0,27 > r=0,11 (Error)", isError: true },
    },
    {
      name: "Прочие нефтепродукты",
      firstV1: "7,330",
      secondV2: "7,350",
      average: "7,340",
      expected: { value: "0,27", isError: false },
    },
    {
      name: "Компаундированные масла при 40 °С и 100 °С",
      firstV1: "7,320",
      secondV2: "7,360",
      average: "7,340",
      expected: { value: "0,54 > r=0,26 (Error)", isError: true },
    },
    {
      name: "Базовые масла при 40 °С и 100 °С",
      firstV1: "7,320",
      secondV2: "7,360",
      average: "7,340",
      expected: { value: "0,54 > r=0,11 (Error)", isError: true },
    },
    {
      name: "Прочие нефтепродукты",
      firstV1: "7,320",
      secondV2: "7,360",
      average: "7,340",
      expected: { value: "0,54 > r=0,35 (Error)", isError: true },
    },
  ])(
    "calculates repeatability for $name: $firstV1 vs $secondV2",
    ({ name, firstV1, secondV2, average, expected }) => {
      expect(calculateKinematicViscosityRepeatability(firstV1, secondV2, average, name)).toEqual(expected)
    },
  )

  /**
   * Определяемость для выбранного варианта прецизионности.
   * Предел d зависит от формулы выбранного типа нефтепродукта.
   */
  test.each([
    {
      name: "Компаундированные масла при 40 °С и 100 °С",
      firstTime: "239,77",
      secondTime: "239,52",
      average: "239,65",
      expected: { value: "0,10", isError: false },
    },
    {
      name: "Базовые масла при 40 °С и 100 °С",
      firstTime: "239,77",
      secondTime: "239,52",
      average: "239,65",
      expected: { value: "0,10", isError: false },
    },
    {
      name: "Прочие нефтепродукты",
      firstTime: "239,77",
      secondTime: "239,52",
      average: "239,65",
      expected: { value: "0,10", isError: false },
    },
    {
      name: "Компаундированные масла при 40 °С и 100 °С",
      firstTime: "239,30",
      secondTime: "239,70",
      average: "239,50",
      expected: { value: "0,17 > d=0,13 (Error)", isError: true },
    },
    {
      name: "Базовые масла при 40 °С и 100 °С",
      firstTime: "239,30",
      secondTime: "239,70",
      average: "239,50",
      expected: { value: "0,17", isError: false },
    },
    {
      name: "Прочие нефтепродукты",
      firstTime: "239,30",
      secondTime: "239,70",
      average: "239,50",
      expected: { value: "0,17", isError: false },
    },
    {
      name: "Компаундированные масла при 40 °С и 100 °С",
      firstTime: "239,00",
      secondTime: "240,00",
      average: "239,50",
      expected: { value: "0,42 > d=0,13 (Error)", isError: true },
    },
    {
      name: "Базовые масла при 40 °С и 100 °С",
      firstTime: "239,00",
      secondTime: "240,00",
      average: "239,50",
      expected: { value: "0,42 > d=0,20 (Error)", isError: true },
    },
    {
      name: "Прочие нефтепродукты",
      firstTime: "239,00",
      secondTime: "240,00",
      average: "239,50",
      expected: { value: "0,42 > d=0,20 (Error)", isError: true },
    },
  ])(
    "calculates determinability for $name: $firstTime vs $secondTime",
    ({ name, firstTime, secondTime, average, expected }) => {
      const selected = getPrecision(name)
      expect(calculateDeterminability(firstTime, secondTime, average, selected.d)).toEqual(expected)
    },
  )

  /**
   * Возвращает пустые результаты при некорректных исходных значениях.
   */
  test("returns empty results for invalid kinematic viscosity values", () => {
    expect(calculateFlowTimeAverage("", "239,52")).toBe("")
    expect(calculateFlowTimeAverage("abc", "239,52")).toBe("")
    expect(calculateProtocolViscosity("", "0,030584")).toBe("")
    expect(calculateProtocolViscosity("239,65", "abc")).toBe("")
    expect(calculateViscosityAverage("", "7,333")).toBe("")
    expect(calculateViscosityAverage("abc", "7,333")).toBe("")
    expect(calculateKinematicViscosityRepeatability("", "7,333", "7,333")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateKinematicViscosityRepeatability("7,333", "abc", "7,333")).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateDeterminability("", "239,52", "239,65", precision!.d)).toEqual({
      value: "",
      isError: false,
    })
    expect(calculateDeterminability("239,77", "abc", "239,65", precision!.d)).toEqual({
      value: "",
      isError: false,
    })

    const invalidResult = calculateGost33FromInputs({
      firstT1: "",
      firstT2: "239,52",
      firstConstant: "0,030584",
      secondT1: "239,94",
      secondT2: "abc",
      secondConstant: "0,030584",
    })

    expect(invalidResult.firstTAverage).toBe("")
    expect(invalidResult.secondTAverage).toBe("")
    expect(invalidResult.firstV1).toBe("")
    expect(invalidResult.secondV2).toBe("")
    expect(invalidResult.average).toBe("")
    expect(invalidResult.firstDeterminability).toBe("")
    expect(invalidResult.secondDeterminability).toBe("")
    expect(invalidResult.repeatability).toBe("")
  })
})
