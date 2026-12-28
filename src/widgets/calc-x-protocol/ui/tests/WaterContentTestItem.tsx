import { useWaterContentCalculations } from "@/features/water-content"
import { Input } from "@/shared/components/Input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/Select"
import clsx from "clsx"
import styles from "../CalcXProtocol.module.scss"
import { calcXTestConfig } from "../../model/calcXTestConfig"
import { initialTestData, type InitialTestData } from "../../model/initialTestData"

type Props = {
  number: number
  formData: InitialTestData
  updateTestData: (field: keyof InitialTestData, value: string) => void
}

const TEST_ID = "waterContent"
const testConfig = calcXTestConfig.find((t) => t.id === TEST_ID)

if (!testConfig) {
  throw new Error(`Test config not found for id: ${TEST_ID}`)
}

const replacePlaceholders = (header: string, replacements: Record<string, string>) =>
  Object.entries(replacements).reduce(
    (result, [placeholder, value]) => result.replace(`{${placeholder}}`, value),
    header,
  )

const waterShareOptions = ["Объемная доля воды", "Массовая доля воды"] as const
type WaterShareOption = (typeof waterShareOptions)[number]

const receiverTrapOptions = ["Приемник-ловушка 5 см³", "Приемник-ловушка 10 см³"] as const
type ReceiverTrapOption = (typeof receiverTrapOptions)[number]

export const WaterContentTestItem = ({ number, formData, updateTestData }: Props) => {
  const selectedWaterShare = waterShareOptions.includes(
    formData.waterContentWaterShare as WaterShareOption,
  )
    ? (formData.waterContentWaterShare as WaterShareOption)
    : "Объемная доля воды"
  const selectedReceiverTrap = receiverTrapOptions.includes(
    formData.waterContentReceiverTrap as ReceiverTrapOption,
  )
    ? (formData.waterContentReceiverTrap as ReceiverTrapOption)
    : "Приемник-ловушка 10 см³"
  const sampleColumnLabel =
    selectedWaterShare === "Массовая доля воды" ? "Масса образца m, г" : "Объем образца V, см³"
  const { firstValue, secondValue, average, repeatability } = useWaterContentCalculations({
    firstSample: formData.waterContentFirstSampleMass,
    firstWaterVolume: formData.waterContentFirstWaterVolume,
    secondSample: formData.waterContentSecondSampleMass,
    secondWaterVolume: formData.waterContentSecondWaterVolume,
    receiverTrap: selectedReceiverTrap,
  })

  return (
    <div className={styles.testItem}>
      <div className={styles.testTitleRow}>
        <span className={styles.testNumber}>{number}.</span>
        <Input
          label="Наименование испытания"
          className={styles.testNameInput}
          value={formData.waterContentTestName}
          placeholder={initialTestData.waterContentTestName}
          onValueChange={(value) => updateTestData("waterContentTestName", value)}
        />
      </div>

      <div className={styles.precisionBlock}>
        <h3>Доля воды:</h3>
        <Select
          value={selectedWaterShare}
          onValueChange={(value) => updateTestData("waterContentWaterShare", value)}
        >
          <SelectTrigger className={styles.fullWidthSelect}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {waterShareOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={styles.precisionBlock}>
        <h3>Приемник-ловушка:</h3>
        <Select
          value={selectedReceiverTrap}
          onValueChange={(value) => updateTestData("waterContentReceiverTrap", value)}
        >
          <SelectTrigger className={styles.fullWidthSelect}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {receiverTrapOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={styles.equipmentBlock}>
        <h3>Оборудование:</h3>
        {selectedWaterShare === "Массовая доля воды" && (
          <Input
            className={styles.fullWidthInput}
            value={formData.waterContentEquipmentBalance}
            placeholder={initialTestData.waterContentEquipmentBalance}
            onValueChange={(value) => updateTestData("waterContentEquipmentBalance", value)}
          />
        )}
        <Input
          className={styles.fullWidthInput}
          value={formData.waterContentEquipmentReceiver}
          placeholder={initialTestData.waterContentEquipmentReceiver}
          onValueChange={(value) => updateTestData("waterContentEquipmentReceiver", value)}
        />
        <Input
          className={styles.fullWidthInput}
          value={formData.waterContentEquipmentStopwatch}
          placeholder={initialTestData.waterContentEquipmentStopwatch}
          onValueChange={(value) => updateTestData("waterContentEquipmentStopwatch", value)}
        />
      </div>

      <div className={styles.tableSection}>
        <h3>Данные:</h3>
        <div className={styles.tableScroll}>
          <table className={styles.testTable} aria-label="Данные содержания воды ГОСТ 2477">
            <thead>
              <tr>
                {testConfig.groupHeaders?.map((group, index) => (
                  <th key={index} colSpan={group.colSpan}>
                    {group.label}
                  </th>
                ))}
              </tr>
              <tr>
                {testConfig.columnHeaders.map((header, index) => (
                  <th key={index}>
                    {replacePlaceholders(header, { sampleColumnLabel })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={formData.waterContentFirstSampleMass}
                    placeholder={initialTestData.waterContentFirstSampleMass}
                    onValueChange={(value) => updateTestData("waterContentFirstSampleMass", value)}
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={formData.waterContentFirstWaterVolume}
                    placeholder={initialTestData.waterContentFirstWaterVolume}
                    onValueChange={(value) => updateTestData("waterContentFirstWaterVolume", value)}
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={firstValue}
                    placeholder={initialTestData.waterContentFirstValue}
                    readOnly
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={formData.waterContentSecondSampleMass}
                    placeholder={initialTestData.waterContentSecondSampleMass}
                    onValueChange={(value) => updateTestData("waterContentSecondSampleMass", value)}
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={formData.waterContentSecondWaterVolume}
                    placeholder={initialTestData.waterContentSecondWaterVolume}
                    onValueChange={(value) => updateTestData("waterContentSecondWaterVolume", value)}
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={secondValue}
                    placeholder={initialTestData.waterContentSecondValue}
                    readOnly
                  />
                </td>
                <td>
                  <Input
                    className={clsx(styles.tableInput, repeatability.isError && styles.tableInputError)}
                    value={repeatability.value}
                    placeholder={initialTestData.waterContentRepeatability}
                    readOnly
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={average}
                    placeholder={initialTestData.waterContentAverage}
                    readOnly
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
