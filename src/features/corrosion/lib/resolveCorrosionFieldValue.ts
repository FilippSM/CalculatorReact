import { calculateCorrosionAverage } from "./calculateCorrosionAverage"
import { calculateCorrosionDelta } from "./calculateCorrosionDelta"
import { calculateCorrosionRate } from "./calculateCorrosionRate"
import { calculateCorrosionRepeatability } from "./calculateCorrosionRepeatability"

type CorrosionFormSlice = Record<string, string>

const MEASUREMENTS = ["First", "Second", "Third"] as const
const METALS = ["Copper", "Solder", "Brass", "Steel", "CastIron", "Aluminum"] as const

type Measurement = (typeof MEASUREMENTS)[number]
type Metal = (typeof METALS)[number]

const getRate = (formData: CorrosionFormSlice, measurement: Measurement, metal: Metal): string =>
  calculateCorrosionRate(
    formData[`corrosion${measurement}${metal}Time`] ?? "",
    formData[`corrosion${measurement}${metal}Length`] ?? "",
    formData[`corrosion${measurement}${metal}Width`] ?? "",
    formData[`corrosion${measurement}${metal}Thickness`] ?? "",
    formData[`corrosion${measurement}${metal}MassBefore`] ?? "",
    formData[`corrosion${measurement}${metal}MassAfter`] ?? "",
  )

const getMetalRates = (formData: CorrosionFormSlice, metal: Metal): [string, string, string] => [
  getRate(formData, "First", metal),
  getRate(formData, "Second", metal),
  getRate(formData, "Third", metal),
]

/** Resolves stored corrosion table fields from live calculated values. */
export const resolveCorrosionFieldValue = <T extends CorrosionFormSlice>(
  formData: T,
  field: keyof T & string,
): string => {
  for (const measurement of MEASUREMENTS) {
    for (const metal of METALS) {
      if (field === `corrosion${measurement}${metal}Delta`) {
        return calculateCorrosionDelta(
          formData[`corrosion${measurement}${metal}MassBefore`] ?? "",
          formData[`corrosion${measurement}${metal}MassAfter`] ?? "",
        )
      }

      if (field === `corrosion${measurement}${metal}Rate`) {
        return getRate(formData, measurement, metal)
      }
    }
  }

  for (const metal of METALS) {
    if (field === `corrosionResults${metal}Repeatability`) {
      const [rate1, rate2, rate3] = getMetalRates(formData, metal)
      return calculateCorrosionRepeatability(rate1, rate2, rate3).value
    }

    if (field === `corrosionResults${metal}Average`) {
      const [rate1, rate2, rate3] = getMetalRates(formData, metal)
      return calculateCorrosionAverage(rate1, rate2, rate3)
    }
  }

  return formData[field]
}
