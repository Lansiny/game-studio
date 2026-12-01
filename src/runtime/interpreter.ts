// 事件解释器：按命令列表顺序执行，遇到等待（消息 / 帧 / 转场 / 脚本）就挂起。
import type { Command } from '@/types'
import type { Game } from './game'
import { runCommand } from './commands'

interface Frame {
  commands: Command[]
  index: number
}

export class Interpreter {
  readonly game: Game
  readonly frames: Frame[] = []
  running = false

  constructor(game: Game, commands: Command[]) {
    this.game = game
    this.frames.push({ commands, index: 0 })
  }

  get command(): Command | null {
    const frame = this.frames[this.frames.length - 1]
    if (!frame) return null
    return frame.commands[frame.index] || null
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

  push(commands: Command[]) {
    this.frames.push({ commands, index: 0 })
  }

  /** 调用公共事件：父帧先前进一格，再压入子帧 */
  callCommonEvent(commands: Command[]) {
    const frame = this.frames[this.frames.length - 1]
    if (frame) frame.index += 1
    this.push(commands)
  }

  private async run() {
    try {
      while (this.running) {
        const frame = this.frames[this.frames.length - 1]
        if (!frame) break
        if (frame.index >= frame.commands.length) {
          this.frames.pop()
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
    const frame = this.frames[this.frames.length - 1]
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
    const frame = this.frames[this.frames.length - 1]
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
