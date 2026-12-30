import { useFreezingPointCalculations, useFreezingPointStore } from "@/features/freezing-point"
import { Input } from "@/shared/components/Input"
import clsx from "clsx"
import styles from "../CalcXProtocol.module.scss"
import { calcXTestConfig } from "../../model/calcXTestConfig"
import { initialTestData, type InitialTestData } from "../../model/initialTestData"

type Props = {
  number: number
  formData: InitialTestData
  updateTestData: (field: keyof InitialTestData, value: string) => void
}

const TEST_ID = "freezingPoint"
const testConfig = calcXTestConfig.find((t) => t.id === TEST_ID)

if (!testConfig) {
  throw new Error(`Test config not found for id: ${TEST_ID}`)
}

export const FreezingPointTestItem = ({ number, formData, updateTestData }: Props) => {
  const { repeatability } = useFreezingPointCalculations({
    firstT1: formData.freezingPointFirstT1,
    secondT2: formData.freezingPointSecondT2,
  })
  const average = useFreezingPointStore((state) => state.average)

  return (
    <div className={styles.testItem}>
      <div className={styles.testTitleRow}>
        <span className={styles.testNumber}>{number}.</span>
        <Input
          label="Наименование испытания"
          className={styles.testNameInput}
          value={formData.freezingPointTestName}
          placeholder={initialTestData.freezingPointTestName}
          onValueChange={(value) => updateTestData("freezingPointTestName", value)}
        />
      </div>

      <div className={styles.equipmentBlock}>
        <h3>Оборудование:</h3>
        <Input
          className={styles.fullWidthInput}
          value={formData.freezingPointEquipment}
          placeholder={initialTestData.freezingPointEquipment}
          onValueChange={(value) => updateTestData("freezingPointEquipment", value)}
        />
      </div>

      <div className={styles.tableSection}>
        <h3>Данные:</h3>
        <div className={styles.tableScroll}>
          <table className={styles.testTable} aria-label="Данные температуры застывания ГОСТ 20287">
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
                  <th key={index}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={formData.freezingPointFirstT1}
                    placeholder={initialTestData.freezingPointFirstT1}
                    onValueChange={(value) => updateTestData("freezingPointFirstT1", value)}
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={formData.freezingPointSecondT2}
                    placeholder={initialTestData.freezingPointSecondT2}
                    onValueChange={(value) => updateTestData("freezingPointSecondT2", value)}
                  />
                </td>
                <td>
                  <Input
                    className={clsx(styles.tableInput, repeatability.isError && styles.tableInputError)}
                    value={repeatability.value}
                    placeholder={initialTestData.freezingPointRepeatability}
                    readOnly
                  />
                </td>
                <td>
                  <Input
                    className={styles.tableInput}
                    value={average}
                    placeholder={initialTestData.freezingPointAverage}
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
