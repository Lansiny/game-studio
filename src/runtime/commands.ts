// 事件命令处理器。命令的 key 与系统数据库「事件命令」类的 key 对应，参数按属性 label 读。
import type { Command, DataClass, EventCondition } from '@/types'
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

export function commandParam(game: Game, command: Command, label: string, fallback: unknown): unknown {
  const definition = commandDefinition(game, command.key)
  if (!definition) return fallback
  const attr = definition.attr.find((item) => item.label === label)
  if (!attr) return fallback
  const value = command.value[attr.id]
  return value === undefined || value === null ? fallback : value
}

const HANDLERS: Record<string, Handler> = {
  text: async ({ game, command }) => {
    const lines = String(commandParam(game, command, '内容', '')).split('\n')
    const speaker = String(commandParam(game, command, '说话人', '') || '')
    const styleId = Math.max(0, Math.round(Number(commandParam(game, command, '窗口样式', 1)) || 1))
    const position = Math.max(0, Math.round(Number(commandParam(game, command, '位置', 0)) || 0))
    const background = Math.max(0, Math.round(Number(commandParam(game, command, '背景', 0)) || 0))
    await game.showText(lines, speaker, styleId, position, background)
    return false
  },

  closeWindow: ({ game }) => {
    game.closeMessage()
    return false
  },

  choice: async ({ game, command }) => {
    const options = String(commandParam(game, command, '选项', ''))
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (!options.length) return false
    const cancelLabel = String(commandParam(game, command, '取消项', '') || '').trim()
    const cancelValue = Math.round(Number(commandParam(game, command, '取消时返回值', -1)) || 0)
    const styleId = Math.max(0, Math.round(Number(commandParam(game, command, '窗口样式', 1)) || 1))
    const position = Math.max(0, Math.round(Number(commandParam(game, command, '位置', 1)) || 0))
    const background = Math.max(0, Math.round(Number(commandParam(game, command, '背景', 0)) || 0))
    const storeVariableId = Math.max(0, Math.round(Number(commandParam(game, command, '结果变量', 0)) || 0))
    await game.showChoice(options, cancelLabel, styleId, position, background, storeVariableId, cancelValue)
    return false
  },

  wait: async ({ game, command }) => {
    const frames = Math.max(0, Math.round(Number(commandParam(game, command, '帧数', 60)) || 0))
    await game.waitFrames(frames)
    return false
  },

  transfer: async ({ game, command }) => {
    const sceneId = Math.max(0, Math.round(Number(commandParam(game, command, '场景', 0)) || 0))
    const x = Math.max(0, Math.round(Number(commandParam(game, command, 'x', 0)) || 0))
    const y = Math.max(0, Math.round(Number(commandParam(game, command, 'y', 0)) || 0))
    const direction = Math.round(Number(commandParam(game, command, '朝向', 0)) || 0)
    await game.transferTo(sceneId, x, y, direction)
    return false
  },

  switch: ({ game, command }) => {
    const switchId = Math.max(0, Math.round(Number(commandParam(game, command, '开关', 0)) || 0))
    const value = Boolean(commandParam(game, command, '值', 1))
    game.setSwitch(switchId, value)
    return false
  },

  callCommonEvent: async ({ game, command, interpreter }) => {
    const commonEventId = Math.max(0, Math.round(Number(commandParam(game, command, '公共事件', 0)) || 0))
    const extra = (command.extra || {}) as Record<string, unknown>
    const rawArgs = Array.isArray(extra.args) ? extra.args : []
    const args = rawArgs.map((arg) => {
      if (arg && typeof arg === 'object' && 'kind' in (arg as Record<string, unknown>)) {
        const item = arg as { kind: number; value: unknown }
        return item.kind === 1 ? game.getVariable(Number(item.value) || 0) : item.value
      }
      return arg
    })
    const storeVariableId = Math.max(0, Math.round(Number(extra.storeVariableId) || 0))
    const commonEvent = game.commonEvent(commonEventId)
    if (!commonEvent) {
      game.log('公共事件不存在：' + commonEventId)
      return false
    }
    if (commonEvent.kind === 1) {
      await game.runScriptCommonEvent(commonEvent, args, storeVariableId)
      return false
    }
    if (!commonEvent.commands.length) return false
    interpreter.callCommonEvent(commonEvent.commands)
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
