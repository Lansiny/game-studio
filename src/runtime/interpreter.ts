// 事件解释器：按命令列表顺序执行，遇到等待（消息 / 帧 / 转场 / 脚本）就挂起。
// 每次调用公共事件压一帧，帧里带参数和局部变量；事件结束把返回值交给调用方。
import type { AttrValue, Command, CommonEvent } from '@/types'
import type { Game } from './game'
import { runCommand } from './commands'

export const MAX_CALL_DEPTH = 32

export interface Frame {
  commands: Command[]
  index: number
  /** 这一帧对应的公共事件；顶层手动构造时为空 */
  event: CommonEvent | null
  /** 参数值，按 params 下标 */
  params: AttrValue[]
  /** 局部变量，按 locals 下标 */
  locals: AttrValue[]
  /** 帧结束时把返回值交给调用方 */
  onDone: ((value: unknown) => void) | null
}

export class Interpreter {
  readonly game: Game
  readonly frames: Frame[] = []
  running = false

  constructor(game: Game, commands: Command[], event: CommonEvent | null = null) {
    this.game = game
    this.frames.push(this.makeFrame(commands, event))
  }

  private makeFrame(commands: Command[], event: CommonEvent | null): Frame {
    return {
      commands,
      index: 0,
      event,
      params: event ? (event.params || []).map((param) => param.default) : [],
      locals: event ? (event.locals || []).map((param) => param.default) : [],
      onDone: null,
    }
  }

  get frame(): Frame | null {
    return this.frames[this.frames.length - 1] || null
  }

  get command(): Command | null {
    const frame = this.frame
    if (!frame) return null
    return frame.commands[frame.index] || null
  }

  /** 参数/局部变量引用解析；普通值原样返回 */
  resolveValue(value: unknown): unknown {
    if (value && typeof value === 'object' && 'source' in (value as Record<string, unknown>)) {
      const ref = value as { source: 'param' | 'local'; index: number }
      const frame = this.frame
      if (!frame) return ''
      const list = ref.source === 'param' ? frame.params : frame.locals
      const item = list[Number(ref.index) || 0]
      return item === undefined ? '' : item
    }
    return value
  }

  readLocal(source: 'param' | 'local', index: number): AttrValue {
    const frame = this.frame
    if (!frame) return ''
    const list = source === 'param' ? frame.params : frame.locals
    return list[index] === undefined ? '' : list[index]
  }

  /** 写参数或局部变量；下标越界返回 false */
  writeLocal(source: 'param' | 'local', index: number, value: AttrValue): boolean {
    const frame = this.frame
    if (!frame) return false
    const list = source === 'param' ? frame.params : frame.locals
    if (index < 0 || index >= list.length) return false
    list[index] = value
    return true
  }

  start() {
    if (this.running) return
    this.running = true
    void this.run()
  }

  stop() {
    this.running = false
    this.frames.length = 0
  }

  /** 调用公共事件：父帧先前进一格，再压入子帧；返回事件结束时的返回值 */
  callCommonEvent(event: CommonEvent, args: unknown[] = [], onDone?: (value: unknown) => void): void {
    if (this.frames.length >= MAX_CALL_DEPTH) {
      throw new Error(`公共事件调用超过 ${MAX_CALL_DEPTH} 层`)
    }
    const parent = this.frame
    if (parent) parent.index += 1
    const frame = this.makeFrame(event.commands, event)
    frame.params = (event.params || []).map((param, index) =>
      args[index] === undefined ? param.default : (args[index] as AttrValue)
    )
    frame.onDone = onDone || null
    this.frames.push(frame)
  }

  /** 帧结束时按 returnSource 计算返回值 */
  private returnValueOf(frame: Frame): unknown {
    const event = frame.event
    if (!event || !event.returns || !event.returns.length) return undefined
    const source = event.returnSource
    if (!source) return undefined
    if (source.scope === 2) return source.value
    const list = source.scope === 0 ? frame.params : frame.locals
    return list[Number(source.index) || 0]
  }

  private async run() {
    try {
      while (this.running) {
        const frame = this.frame
        if (!frame) break
        if (frame.index >= frame.commands.length) {
          const value = this.returnValueOf(frame)
          this.frames.pop()
          if (frame.onDone) frame.onDone(value)
          continue
        }
        const command = frame.commands[frame.index]
        const moved = await runCommand({ game: this.game, command, interpreter: this })
        if (!moved) frame.index += 1
      }
    } finally {
      this.running = false
      this.game.onInterpreterEnd(this)
    }
  }

  /** if 条件不成立：跳到同缩进的 else 分支体，或 endIf 之后 */
  jumpIfFalse(indent: number) {
    const frame = this.frame
    if (!frame) return
    for (let i = frame.index + 1; i < frame.commands.length; i++) {
      const item = frame.commands[i]
      if (item.indent !== indent) continue
      if (item.key === 'else') {
        frame.index = i + 1
        return
      }
      if (item.key === 'endIf') {
        frame.index = i + 1
        return
      }
    }
    frame.index = frame.commands.length
  }

  /** 顺序执行到 else：跳过整个 else 分支，到 endIf 之后 */
  skipElse(indent: number) {
    const frame = this.frame
    if (!frame) return
    for (let i = frame.index + 1; i < frame.commands.length; i++) {
      const item = frame.commands[i]
      if (item.indent === indent && item.key === 'endIf') {
        frame.index = i + 1
        return
      }
    }
    frame.index = frame.commands.length
  }
}
