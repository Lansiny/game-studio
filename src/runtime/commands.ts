// 事件命令处理器。命令的 key 与系统数据库「事件命令」类的 key 对应，参数按属性 label 读。
import type { AttrValue, Command, DataClass, EventCondition } from '@/types'
import type { Game } from './game'
import type { Interpreter } from './interpreter'
import { evaluateConditions } from './conditions'

export interface CommandContext {
  game: Game
  command: Command
  interpreter: Interpreter
}

type Handler = (context: CommandContext) => Promise<boolean> | boolean

export function commandDefinition(game: Game, key: string): DataClass | null {
  return game.payload.data.systemDB.find((item) => item.kind === 'command' && item.key === key) || null
}

export function commandParam(
  game: Game,
  command: Command,
  label: string,
  fallback: unknown,
  interpreter?: Interpreter
): unknown {
  const definition = commandDefinition(game, command.key)
  if (!definition) return fallback
  const attr = definition.attr.find((item) => item.label === label)
  if (!attr) return fallback
  const value = command.value[attr.id]
  if (value === undefined || value === null) return fallback
  return interpreter ? interpreter.resolveValue(value) : value
}

function attrIdOf(game: Game, command: Command, label: string): number {
  const definition = commandDefinition(game, command.key)
  const attr = definition ? definition.attr.find((item) => item.label === label) : null
  return attr ? attr.id : -1
}

/** 调用实参：0 常量 / 1 全局变量 / 2 参数或局部变量 */
function resolveArg(game: Game, interpreter: Interpreter, arg: unknown): unknown {
  if (!arg || typeof arg !== 'object') return arg
  const item = arg as { kind?: number; value?: unknown; source?: 'param' | 'local'; index?: number }
  if (item.kind === 1) return game.getVariable(Number(item.value) || 0)
  if (item.kind === 2) {
    return interpreter.resolveValue({
      source: item.source === 'param' ? 'param' : 'local',
      index: Number(item.index) || 0,
    })
  }
  return item.value
}

/** 调用结果：kind 0 全局变量 / kind 1 调用方的参数或局部变量 */
function storeResult(
  game: Game,
  interpreter: Interpreter,
  command: Command,
  result: unknown
): void {
  const extra = (command.extra || {}) as Record<string, unknown>
  const store = extra.store as { kind?: number; source?: 'param' | 'local'; index?: number } | undefined
  if (store && typeof store === 'object') {
    if (Number(store.kind) === 1) {
      interpreter.writeLocal(
        store.source === 'param' ? 'param' : 'local',
        Number(store.index) || 0,
        result as AttrValue
      )
    } else {
      game.setVariable(Number(store.index) || 0, Number(result) || 0)
    }
    return
  }
  // 旧数据：结果变量只支持全局变量
  const legacy = Number(extra.storeVariableId) || 0
  if (legacy > 0) game.setVariable(legacy, Number(result) || 0)
}

const HANDLERS: Record<string, Handler> = {
  text: async ({ game, command, interpreter }) => {
    const lines = String(commandParam(game, command, '内容', '', interpreter)).split('\n')
    const speaker = String(commandParam(game, command, '说话人', '', interpreter) || '')
    const styleId = Math.max(0, Math.round(Number(commandParam(game, command, '窗口样式', 1)) || 1))
    const position = Math.max(0, Math.round(Number(commandParam(game, command, '位置', 0, interpreter)) || 0))
    const background = Math.max(0, Math.round(Number(commandParam(game, command, '背景', 0, interpreter)) || 0))
    await game.showText(lines, speaker, styleId, position, background)
    return false
  },

  closeWindow: ({ game }) => {
    game.closeMessage()
    return false
  },

  choice: async ({ game, command, interpreter }) => {
    const options = String(commandParam(game, command, '选项', '', interpreter))
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (!options.length) return false
    const cancelLabel = String(commandParam(game, command, '取消项', '', interpreter) || '').trim()
    const cancelValue = Math.round(Number(commandParam(game, command, '取消时返回值', -1, interpreter)) || 0)
    const styleId = Math.max(0, Math.round(Number(commandParam(game, command, '窗口样式', 1)) || 1))
    const position = Math.max(0, Math.round(Number(commandParam(game, command, '位置', 1, interpreter)) || 0))
    const background = Math.max(0, Math.round(Number(commandParam(game, command, '背景', 0, interpreter)) || 0))
    const storeVariableId = Math.max(0, Math.round(Number(commandParam(game, command, '结果变量', 0)) || 0))
    await game.showChoice(options, cancelLabel, styleId, position, background, storeVariableId, cancelValue)
    return false
  },

  wait: async ({ game, command, interpreter }) => {
    const frames = Math.max(0, Math.round(Number(commandParam(game, command, '帧数', 60, interpreter)) || 0))
    await game.waitFrames(frames)
    return false
  },

  transfer: async ({ game, command, interpreter }) => {
    const sceneId = Math.max(0, Math.round(Number(commandParam(game, command, '场景', 0, interpreter)) || 0))
    const x = Math.max(0, Math.round(Number(commandParam(game, command, 'x', 0, interpreter)) || 0))
    const y = Math.max(0, Math.round(Number(commandParam(game, command, 'y', 0, interpreter)) || 0))
    const direction = Math.round(Number(commandParam(game, command, '朝向', 0)) || 0)
    await game.transferTo(sceneId, x, y, direction)
    return false
  },

  switch: ({ game, command, interpreter }) => {
    const switchId = Math.max(0, Math.round(Number(commandParam(game, command, '开关', 0, interpreter)) || 0))
    const value = Boolean(commandParam(game, command, '值', 1, interpreter))
    game.setSwitch(switchId, value)
    return false
  },

  localVar: ({ game, command, interpreter }) => {
    const targetId = attrIdOf(game, command, '目标')
    const valueId = attrIdOf(game, command, '值')
    const target = command.value[targetId] as { source?: 'param' | 'local'; index?: number } | undefined
    if (!target || typeof target !== 'object') return false
    const source = target.source === 'param' ? 'param' : 'local'
    const index = Number(target.index) || 0
    const operator = Math.max(0, Math.round(Number(commandParam(game, command, '操作', 0, interpreter)) || 0))
    const incoming = interpreter.resolveValue(valueId >= 0 ? command.value[valueId] : '')
    if (operator === 0) {
      interpreter.writeLocal(source, index, incoming as AttrValue)
      return false
    }
    const left = Number(interpreter.readLocal(source, index)) || 0
    const right = Number(incoming) || 0
    let result = left
    if (operator === 1) result = left + right
    if (operator === 2) result = left - right
    if (operator === 3) result = left * right
    if (operator === 4) result = right === 0 ? 0 : left / right
    interpreter.writeLocal(source, index, result)
    return false
  },

  callCommonEvent: async ({ game, command, interpreter }) => {
    const commonEventId = Math.max(0, Math.round(Number(commandParam(game, command, '公共事件', 0)) || 0))
    const extra = (command.extra || {}) as Record<string, unknown>
    const rawArgs = Array.isArray(extra.args) ? extra.args : []
    const args = rawArgs.map((arg) => resolveArg(game, interpreter, arg))
    const commonEvent = game.commonEvent(commonEventId)
    if (!commonEvent) {
      game.log('公共事件不存在：' + commonEventId)
      return false
    }
    if (commonEvent.kind === 1) {
      const result = await game.runScriptCommonEvent(commonEvent, args, 0)
      storeResult(game, interpreter, command, result)
      return false
    }
    try {
      interpreter.callCommonEvent(commonEvent, args, (result) => {
        storeResult(game, interpreter, command, result)
      })
    } catch (error) {
      game.log('调用公共事件失败：' + (commonEvent.name || commonEvent.id), error)
      return false
    }
    return true
  },

  if: ({ game, command, interpreter }) => {
    const extra = (command.extra || {}) as Record<string, unknown>
    const conditions = Array.isArray(extra.conditions) ? (extra.conditions as EventCondition[]) : []
    if (!evaluateConditions(conditions, game.conditionState())) {
      interpreter.jumpIfFalse(command.indent)
    }
    return true
  },

  else: ({ command, interpreter }) => {
    interpreter.skipElse(command.indent)
    return true
  },

  endIf: () => false,
}

export async function runCommand(context: CommandContext): Promise<boolean> {
  const handler = HANDLERS[context.command.key]
  if (!handler) {
    context.game.log('未知事件命令：' + context.command.key)
    return false
  }
  return handler(context)
}
