// 脚本公共事件：把 body 编译成函数执行，参数按顺序传入，返回值写回变量。
import type { AttrValue, CommonEvent } from '@/types'
import type { Game } from './game'

export function compileScript(commonEvent: CommonEvent): (game: Game, args: unknown[]) => unknown {
  const body = commonEvent.script && commonEvent.script.body ? commonEvent.script.body : 'return undefined'
  // 作者自己的脚本，在本机运行，不做沙箱
  return new Function('game', 'args', body) as (game: Game, args: unknown[]) => unknown
}

export async function runScriptCommonEvent(
  game: Game,
  commonEvent: CommonEvent,
  args: unknown[],
  storeVariableId: number
): Promise<unknown> {
  const fn = compileScript(commonEvent)
  const params = commonEvent.params || []
  const locals = commonEvent.locals || []
  const bound: AttrValue[] = params.map((param, index) => {
    const value = args[index] === undefined ? param.default : args[index]
    if (value === undefined || value === null) return param.type === 2 ? false : param.type === 0 ? 0 : ''
    return value as AttrValue
  })
  const previous = game.scriptLocals
  game.scriptLocals = {
    names: [
      ...params.map((param, index) => param.name || `参数${index + 1}`),
      ...locals.map((param, index) => param.name || `局部${index + 1}`),
    ],
    values: [...bound, ...locals.map((param) => param.default)],
  }
  try {
    const result = await fn(game, bound)
    if (storeVariableId > 0) {
      game.setVariable(storeVariableId, Number(result) || 0)
    }
    return result
  } finally {
    game.scriptLocals = previous
  }
}
