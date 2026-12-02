// 事件条件求值：开关、变量、任意数据项属性。编辑器的页面条件与条件分支共用。
import type { AttrValue, DataClass, EventCondition } from '@/types'
import type { ProjectPayload } from '@/project/reader'

export interface ConditionState {
  payload: ProjectPayload
  switches: Record<number, boolean>
  variables: Record<number, number>
}

/** 按 kind 找数据类：开关/变量在储存数据库，事件命令在系统数据库；旧项目回退系统数据库 */
export function dataClass(payload: ProjectPayload, kind: 'switch' | 'variable' | 'command'): DataClass | undefined {
  if (kind === 'command') {
    return (
      payload.data.systemDB.find((item) => item.kind === kind) ||
      payload.data.storeDB.find((item) => item.kind === kind)
    )
  }
  return (
    payload.data.storeDB.find((item) => item.kind === kind) ||
    payload.data.systemDB.find((item) => item.kind === kind)
  )
}

/** 数据类里按数据项 id 找项，找不到时按数组下标兜底 */
export function findItem(dataClass: DataClass, itemId: number) {
  return dataClass.itemList.find((item) => item.id === itemId) || dataClass.itemList[itemId]
}

/** 读数据项某个属性的值；按属性 label 或 id 都行 */
export function readItemValue(dataClass: DataClass, itemId: number, attrId: number): AttrValue | undefined {
  const item = findItem(dataClass, itemId)
  return item ? item.value[attrId] : undefined
}

export function findAttr(dataClass: DataClass, label: string): number {
  const attr = dataClass.attr.find((item) => item.label === label)
  return attr ? attr.id : -1
}

function compare(left: unknown, right: unknown, operator: number): boolean {
  if (operator === 0) return left === right || String(left) === String(right)
  if (operator === 5) return String(left) !== String(right)
  const a = Number(left)
  const b = Number(right)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false
  switch (operator) {
    case 1:
      return a >= b
    case 2:
      return a <= b
    case 3:
      return a > b
    case 4:
      return a < b
    default:
      return false
  }
}

/** 求一个页面条件的真假 */
export function evaluateCondition(condition: EventCondition, state: ConditionState): boolean {
  if (condition.source === 0) {
    return Boolean(state.switches[condition.switchId])
  }
  if (condition.source === 1) {
    return compare(state.variables[condition.variableId] ?? 0, condition.value, condition.operator)
  }
  const dataClass = state.payload.data[condition.db]?.[condition.classId]
  if (!dataClass) return false
  return compare(readItemValue(dataClass, condition.itemId, condition.attrId), condition.value, condition.operator)
}

export function evaluateConditions(conditions: EventCondition[] | undefined, state: ConditionState): boolean {
  if (!conditions || conditions.length === 0) return true
  return conditions.every((condition) => evaluateCondition(condition, state))
}
