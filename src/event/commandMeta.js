// 公共事件命令的展示与结构规则。
// 展示：分类、图标、单行摘要；结构：插入缩进、分支配对、删除范围、移动限制。
// 这里只做纯函数，不碰 store。

export const CATEGORY_DEFS = [
  { id: 'text', label: '文字与窗口', keys: ['text', 'choice'] },
  { id: 'flow', label: '流程控制', keys: ['if', 'else', 'endIf', 'wait', 'callCommonEvent'] },
  { id: 'scene', label: '场景与移动', keys: ['transfer'] },
  { id: 'system', label: '系统', keys: ['switch', 'closeWindow', 'localVar'] },
]

const ICON_BY_KEY = {
  text: 'message-square',
  choice: 'list',
  wait: 'clock',
  if: 'git-branch',
  else: 'git-branch',
  endIf: 'git-branch',
  transfer: 'map',
  callCommonEvent: 'zap',
  switch: 'zap',
  closeWindow: 'x',
  localVar: 'code',
}

const BRANCH_KEYS = ['if', 'else', 'endIf']

export function isBranchKey(key) {
  return BRANCH_KEYS.includes(key)
}

export function commandIcon(key) {
  return ICON_BY_KEY[key] || 'zap'
}

export function commandCategory(key) {
  const found = CATEGORY_DEFS.find((category) => category.keys.includes(key))
  return found ? found.id : 'system'
}

/** 去掉数据里的“事件命令：”前缀，只影响显示。 */
export function displayCommandLabel(label) {
  return String(label || '').replace(/^事件命令[:：]\s*/, '')
}

export function attrOf(commandClass, label) {
  if (!commandClass || !Array.isArray(commandClass.attr)) return null
  return commandClass.attr.find((attr) => attr.label === label) || null
}

export function valueOf(command, commandClass, label, fallback) {
  const attr = attrOf(commandClass, label)
  if (!attr) return fallback
  const value = command.value ? command.value[attr.id] : undefined
  return value === undefined || value === null ? fallback : value
}

function itemLabel(list, id) {
  const index = Number(id)
  if (!Number.isFinite(index) || index < 0) return ''
  const item = list && list[index]
  return item && item.label ? item.label : ''
}

function oneLine(text, max = 28) {
  const line = String(text === undefined || text === null ? '' : text)
    .split('\n')[0]
    .trim()
  return line.length > max ? line.slice(0, max) + '…' : line
}

export function summarizeCommand(command, context = {}) {
  const cls = (context.classes && context.classes[command.key]) || null
  switch (command.key) {
    case 'text': {
      const speaker = String(valueOf(command, cls, '说话人', '') || '')
      const content = oneLine(valueOf(command, cls, '内容', ''))
      return (speaker ? speaker + '：' : '') + content
    }
    case 'choice': {
      const options = String(valueOf(command, cls, '选项', '') || '').split('\n').filter(Boolean)
      return `${oneLine(options[0] || '')}${options.length > 1 ? ` 等 ${options.length} 项` : ''}`
    }
    case 'wait': {
      const frames = Number(valueOf(command, cls, '帧数', 0)) || 0
      return `${frames} 帧`
    }
    case 'transfer': {
      const sceneId = Number(valueOf(command, cls, '场景', 0)) || 0
      const scene = context.scenes && context.scenes[sceneId]
      const x = Number(valueOf(command, cls, 'x', 0)) || 0
      const y = Number(valueOf(command, cls, 'y', 0)) || 0
      return `#${sceneId}${scene && scene.name ? ' ' + scene.name : ''} (${x}, ${y})`
    }
    case 'switch': {
      const switchId = Number(valueOf(command, cls, '开关', 0)) || 0
      const on = Boolean(valueOf(command, cls, '值', false))
      const label = itemLabel(context.switchItems, switchId) || `#${switchId}`
      return `「${label}」${on ? '开启' : '关闭'}`
    }
    case 'callCommonEvent': {
      const id = Number(valueOf(command, cls, '公共事件', 0)) || 0
      const target = (context.commonEvents || []).find((event) => event.id === id)
      return `#${id}${target && target.name ? '「' + target.name + '」' : ''}`
    }
    case 'if': {
      const conditions = (command.extra && command.extra.conditions) || []
      return `条件 ${conditions.length} 条`
    }
    case 'else':
    case 'endIf':
    case 'closeWindow':
      return ''
    default:
      return `参数 ${Object.keys(command.value || {}).length} 项`
  }
}

/** 选中行之后插入时的缩进：if/else 行下方作为子命令，其余与上一行同级。 */
export function indentForInsert(commands, position) {
  if (!commands.length || position <= 0) return 0
  const prev = commands[Math.min(position, commands.length) - 1]
  if (!prev) return 0
  if (prev.key === 'if' || prev.key === 'else') return prev.indent + 1
  return prev.indent
}

/** if 对应的 endIf 下标；找不到返回 -1。 */
export function matchingEndIf(commands, ifIndex) {
  const start = commands[ifIndex]
  if (!start || start.key !== 'if') return -1
  for (let index = ifIndex + 1; index < commands.length; index++) {
    const command = commands[index]
    if (command.key === 'endIf' && command.indent === start.indent) return index
  }
  return -1
}

/** if 块里的 else 下标；没有返回 -1。 */
export function findElse(commands, ifIndex) {
  const start = commands[ifIndex]
  if (!start || start.key !== 'if') return -1
  const end = matchingEndIf(commands, ifIndex)
  if (end < 0) return -1
  for (let index = ifIndex + 1; index < end; index++) {
    const command = commands[index]
    if (command.key === 'else' && command.indent === start.indent) return index
  }
  return -1
}

/** 包含指定行的最内层 if 下标；不在分支里返回 -1。 */
export function containingIf(commands, index) {
  const row = commands[index]
  if (!row) return -1
  if (row.key === 'if') return index
  for (let cursor = index - 1; cursor >= 0; cursor--) {
    const command = commands[cursor]
    if (command.key !== 'if' || command.indent >= row.indent) continue
    const end = matchingEndIf(commands, cursor)
    if (end > index) return cursor
  }
  return -1
}

export function makeCommand(key, indent = 0) {
  return { key, indent, value: {} }
}

/** 把命令列表修成结构合法的形状：缩进取整、丢弃孤立 else/endIf、补齐缺失 endIf。 */
export function normalizeCommands(commands) {
  const source = Array.isArray(commands) ? commands : []
  const output = []
  const openIfs = []

  for (const command of source) {
    if (!command || typeof command.key !== 'string') continue
    const next = {
      ...command,
      indent: Math.max(0, Math.round(Number(command.indent) || 0)),
      value: command.value && typeof command.value === 'object' ? command.value : {},
    }
    if (next.key === 'if') {
      output.push(next)
      openIfs.push(next.indent)
      continue
    }
    if (next.key === 'endIf') {
      const position = openIfs.lastIndexOf(next.indent)
      if (position < 0) continue
      openIfs.length = position
      output.push(next)
      continue
    }
    if (next.key === 'else') {
      if (!openIfs.length || openIfs[openIfs.length - 1] !== next.indent) continue
      output.push(next)
      continue
    }
    output.push(next)
  }

  for (let index = openIfs.length - 1; index >= 0; index--) {
    output.push({ key: 'endIf', indent: openIfs[index], value: {} })
  }
  return output
}

/** 上下移动只在同缩进、且不涉及分支行时允许。 */
export function canMoveCommand(commands, index, delta) {
  const target = index + delta
  if (index < 0 || target < 0 || target >= commands.length) return false
  const row = commands[index]
  const other = commands[target]
  if (!row || !other) return false
  if (isBranchKey(row.key) || isBranchKey(other.key)) return false
  return row.indent === other.indent
}

/** 删除一行时要连带删除的范围（[start, end]）；返回 null 表示不允许删除。 */
export function deleteRange(commands, index) {
  const row = commands[index]
  if (!row) return null
  if (row.key === 'endIf') return null
  if (row.key === 'if') {
    const end = matchingEndIf(commands, index)
    return end < 0 ? [index, index] : [index, end]
  }
  return [index, index]
}

export function nextCommonEventId(events) {
  let max = 0
  for (const event of events || []) max = Math.max(max, Number(event.id) || 0)
  return max + 1
}

export function padEventId(id) {
  return String(Number(id) || 0).padStart(4, '0')
}
