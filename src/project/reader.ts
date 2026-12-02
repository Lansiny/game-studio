// 项目目录的读取与 SystemConfig 归一化。编辑器和游戏运行时共用这一份，避免两边解析逐渐分叉。
import type { Command, CommonEvent, DataClass, Event, EventPage, Scene, ScriptParam, SystemConfig, Tileset } from '@/types'
import settings from '@/settings'

const fs: typeof import('fs') = window.require('fs')
const path: typeof import('path') = window.require('path')

/** 文件树：目录是子树，文件是绝对路径 */
export interface FileTree {
  [name: string]: string | FileTree
}

/** 项目根目录的固定结构 */
interface ProjectFiles extends FileTree {
  Data: FileTree
  Scene: FileTree
  Assets: FileTree
  'game.project': string
}

/** 业务数据在 store 里以对象保存，写盘时才序列化 */
export interface ProjectData {
  scene: Scene[]
  gameDB: DataClass[]
  storeDB: DataClass[]
  systemDB: DataClass[]
  commonEvent: CommonEvent[]
  tileset: Tileset[]
  systemConfig: SystemConfig
}

export interface ProjectPayload {
  prefixPath: string
  assetsPath: FileTree
  dataPath: Record<string, string>
  projectStatus: Record<string, unknown>
  data: ProjectData
}

/** 递归扫描目录，返回「名字 -> 绝对路径」或「名字 -> 子树」 */
export function scanDir(dir: string): FileTree {
  const result: FileTree = {}
  for (const name of fs.readdirSync(dir, 'utf-8')) {
    const target = path.join(dir, name)
    if (fs.lstatSync(target).isDirectory()) {
      result[name] = scanDir(target)
    } else {
      result[name] = target
    }
  }
  return result
}

/** 老项目的 SystemConfig 缺字段时按模板补齐，并把旧字段迁到新字段 */
export function normalizeSystemConfig(raw: Partial<SystemConfig> | null | undefined): SystemConfig {
  const template = JSON.parse(JSON.stringify(settings.systemConfigTemplate)) as SystemConfig
  const source = (raw || {}) as Record<string, unknown>
  const config = { ...template } as SystemConfig & Record<string, unknown>
  for (const key of Object.keys(source)) {
    if (key in template) config[key] = source[key]
  }

  if (config.tileWidth !== 32 && config.tileWidth !== 48) config.tileWidth = 48
  if (config.tileHeight !== 32 && config.tileHeight !== 48) config.tileHeight = 48

  // 旧字段 maxFPS / minFPS / moveSpeed 迁移
  const legacyFPS = Number(source.fps ?? source.maxFPS)
  config.fps = legacyFPS === 30 ? 30 : 60
  const legacySpeedMap: Record<number, number> = { 1: 0, 2: 1, 4: 2, 6: 3, 8: 4, 12: 5 }
  const legacyLevel = legacySpeedMap[Number(source.moveSpeed)]
  const clampLevel = (value: unknown, fallback: number) => {
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return fallback
    return Math.min(5, Math.max(0, Math.round(parsed)))
  }
  config.playerSpeedLevel = clampLevel(source.playerSpeedLevel ?? legacyLevel, 2)
  config.eventSpeedLevel = clampLevel(source.eventSpeedLevel ?? legacyLevel, 2)

  config.playerStep = Number(config.playerStep) === 0.5 ? 0.5 : 1
  config.eventStep = Number(config.eventStep) === 0.5 ? 0.5 : 1

  const fonts = Array.isArray(config.fontFamilies) ? config.fontFamilies.filter(Boolean).map(String) : []
  while (fonts.length < 4) fonts.push(template.fontFamilies[fonts.length])
  config.fontFamilies = fonts.slice(0, 4)

  config.gameVersion = typeof config.gameVersion === 'string' && config.gameVersion.trim() ? config.gameVersion.trim() : template.gameVersion
  config.width = Math.min(3840, Math.max(320, Math.round(Number(config.width) || 768)))
  config.height = Math.min(2160, Math.max(240, Math.round(Number(config.height) || 576)))

  delete config.maxFPS
  delete config.minFPS
  delete config.moveSpeed
  return config as SystemConfig
}

export function normalizeCommand(raw: Partial<Command> | null | undefined): Command {
  const source = raw || {}
  const command: Command = {
    key: typeof source.key === 'string' ? source.key : '',
    indent: Math.max(0, Math.floor(Number(source.indent) || 0)),
    value: source.value && typeof source.value === 'object' ? { ...source.value } : {},
  }
  if (source.extra && typeof source.extra === 'object') command.extra = { ...source.extra }
  return command
}

export function normalizeEventPage(raw: Partial<EventPage> | null | undefined): EventPage {
  const source = raw || {}
  const graphic = source.graphic || ({} as EventPage['graphic'])
  return {
    conditions: Array.isArray(source.conditions)
      ? source.conditions.map((item) => ({
          ...item,
          db: item.db === 'storeDB' || item.db === 'systemDB' ? item.db : 'gameDB',
        }))
      : [],
    graphic: {
      characterName: typeof graphic.characterName === 'string' ? graphic.characterName : '',
      characterIndex: Math.max(0, Math.floor(Number(graphic.characterIndex) || 0)),
      direction: Number(graphic.direction) || 2,
      pattern: Math.max(0, Math.floor(Number(graphic.pattern) || 0)),
      tileId: Math.max(0, Math.floor(Number(graphic.tileId) || 0)),
    },
    trigger: [0, 1, 2, 3, 4].includes(Number(source.trigger)) ? (Number(source.trigger) as EventPage['trigger']) : 0,
    priority: [0, 1, 2].includes(Number(source.priority)) ? (Number(source.priority) as EventPage['priority']) : 1,
    through: Boolean(source.through),
    commonEventId: Math.max(0, Math.floor(Number(source.commonEventId) || 0)),
  }
}

export function normalizeEvent(raw: Partial<Event> | null | undefined): Event {
  const source = raw || {}
  return {
    id: Number(source.id) || 0,
    name: typeof source.name === 'string' ? source.name : '',
    x: Math.max(0, Math.floor(Number(source.x) || 0)),
    y: Math.max(0, Math.floor(Number(source.y) || 0)),
    pages: Array.isArray(source.pages) ? source.pages.map(normalizeEventPage) : [],
  }
}

function normalizeScriptParam(raw: Partial<ScriptParam> | null | undefined): ScriptParam {
  const source = raw || {}
  const type = [0, 1, 2, 3].includes(Number(source.type)) ? (Number(source.type) as ScriptParam['type']) : 0
  let fallback: ScriptParam['default'] = 0
  if (type === 1) fallback = ''
  if (type === 2) fallback = false
  if (type === 3) fallback = null
  return {
    name: typeof source.name === 'string' && source.name ? source.name : '',
    type,
    default: source.default === undefined ? fallback : source.default,
  }
}

export function normalizeCommonEvent(raw: Partial<CommonEvent> | null | undefined): CommonEvent {
  const source = raw || {}
  // 旧数据把参数/返回值放在 script 里，读取时迁到顶层
  const legacy = (source.script || {}) as Partial<CommonEvent['script']> & { params?: unknown[]; returns?: unknown[] }
  const rawParams = Array.isArray(source.params) ? source.params : Array.isArray(legacy.params) ? legacy.params : []
  const rawReturns = Array.isArray(source.returns) ? source.returns : Array.isArray(legacy.returns) ? legacy.returns : []
  const rawLocals = Array.isArray(source.locals) ? source.locals : []
  const returnSource = source.returnSource
  const normalizedReturnSource =
    returnSource && [0, 1, 2].includes(Number(returnSource.scope))
      ? {
          scope: Number(returnSource.scope) as 0 | 1 | 2,
          index: Math.max(0, Math.floor(Number(returnSource.index) || 0)),
          value: returnSource.value,
        }
      : undefined
  return {
    id: Number(source.id) || 0,
    name: typeof source.name === 'string' ? source.name : '',
    kind: Number(source.kind) === 1 ? 1 : 0,
    trigger: [0, 1, 2].includes(Number(source.trigger)) ? (Number(source.trigger) as CommonEvent['trigger']) : 0,
    switchId: Math.max(0, Math.floor(Number(source.switchId) || 0)),
    params: rawParams.map((param) => normalizeScriptParam(param as Partial<ScriptParam>)),
    locals: rawLocals.map((param) => normalizeScriptParam(param as Partial<ScriptParam>)),
    returns: rawReturns.map((param) => normalizeScriptParam(param as Partial<ScriptParam>)),
    returnSource: normalizedReturnSource,
    commands: Array.isArray(source.commands) ? source.commands.map(normalizeCommand) : [],
    script: {
      body: typeof legacy.body === 'string' ? legacy.body : '',
    },
  }
}

/** 按固定结构读取一个项目目录 */
export function readProject(prefixPath: string): ProjectPayload {
  const files = scanDir(prefixPath) as ProjectFiles
  const readJSON = (name: string) => JSON.parse(fs.readFileSync(files.Data[name] as string, 'utf-8'))
  const scene: Scene[] = []
  for (const name of Object.keys(files.Scene || {})) {
    const match = /^Map_(\d+)\.json$/.exec(name)
    if (!match) {
      continue
    }
    const parsed = JSON.parse(fs.readFileSync(files.Scene[name] as string, 'utf-8')) as Scene
    parsed.event = Array.isArray(parsed.event) ? parsed.event.map(normalizeEvent) : []
    scene[Number(match[1])] = parsed
  }
  return {
    prefixPath,
    assetsPath: files.Assets,
    dataPath: {
      'StoreDB.json': files.Data['StoreDB.json'] as string,
      'GameDB.json': files.Data['GameDB.json'] as string,
      'SystemDB.json': files.Data['SystemDB.json'] as string,
      'Tileset.json': files.Data['Tileset.json'] as string,
      'SystemConfig.json': files.Data['SystemConfig.json'] as string,
      'CommonEvent.json': files.Data['CommonEvent.json'] as string,
    },
    projectStatus: JSON.parse(fs.readFileSync(files['game.project'], 'utf-8')) as Record<string, unknown>,
    data: {
      scene,
      gameDB: readJSON('GameDB.json') as DataClass[],
      storeDB: readJSON('StoreDB.json') as DataClass[],
      systemDB: readJSON('SystemDB.json') as DataClass[],
      commonEvent: (readJSON('CommonEvent.json') as Partial<CommonEvent>[]).map(normalizeCommonEvent),
      tileset: readJSON('Tileset.json') as Tileset[],
      systemConfig: normalizeSystemConfig(readJSON('SystemConfig.json') as Partial<SystemConfig>),
    },
  }
}
