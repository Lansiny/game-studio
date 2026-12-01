import { createStore } from 'vuex'
import type { ActionContext } from 'vuex'
import type { DataClass, Scene, SystemConfig, Tileset } from '@/types'
import settings from '@/settings'

const fs: typeof import('fs') = window.require('fs')
const path: typeof import('path') = window.require('path')
const { ipcRenderer }: typeof import('electron') = window.require('electron')

/** 文件树：目录是子树，文件是绝对路径 */
interface FileTree {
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
interface ProjectData {
  scene: Scene[]
  gameDB: DataClass[]
  storeDB: DataClass[]
  systemDB: DataClass[]
  commonEvent: unknown[]
  tileset: Tileset[]
  systemConfig: SystemConfig
}

interface RootState {
  data: ProjectData
  assetsPath: FileTree
  dataPath: Record<string, string>
  prefixPath: string
  projectStatus: Record<string, unknown>
  isOpened: boolean
  dirty: boolean
}

interface LoadProjectPayload {
  prefixPath: string
  assetsPath: FileTree
  dataPath: Record<string, string>
  projectStatus: Record<string, unknown>
  data: ProjectData
}

/** 视图拿到的是副本，避免未提交的修改直接改动 store */
function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function createEmptyData(): ProjectData {
  return {
    scene: [],
    gameDB: [],
    storeDB: [],
    systemDB: [],
    commonEvent: [],
    tileset: [],
    systemConfig: JSON.parse(JSON.stringify(settings.systemConfigTemplate)) as SystemConfig,
  }
}

/** 老项目的 SystemConfig 缺字段时按模板补齐，并把旧字段迁到新字段 */
function normalizeSystemConfig(raw: Partial<SystemConfig> | null | undefined): SystemConfig {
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

/** 先写临时文件再改名，避免中途失败留下半个文件 */
function writeFileAtomic(file: string, content: string) {
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, content)
  fs.renameSync(tmp, file)
}

/** 递归扫描目录，返回「名字 -> 绝对路径」或「名字 -> 子树」 */
function scanDir(dir: string): FileTree {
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

/** 按固定结构读取一个项目目录 */
function readProject(prefixPath: string): LoadProjectPayload {
  const files = scanDir(prefixPath) as ProjectFiles
  const readJSON = (name: string) => JSON.parse(fs.readFileSync(files.Data[name] as string, 'utf-8'))
  const scene: Scene[] = []
  for (const name of Object.keys(files.Scene || {})) {
    const match = /^Map_(\d+)\.json$/.exec(name)
    if (!match) {
      continue
    }
    scene[Number(match[1])] = JSON.parse(fs.readFileSync(files.Scene[name] as string, 'utf-8')) as Scene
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
      commonEvent: readJSON('CommonEvent.json') as unknown[],
      tileset: readJSON('Tileset.json') as Tileset[],
      systemConfig: normalizeSystemConfig(readJSON('SystemConfig.json') as Partial<SystemConfig>),
    },
  }
}

/** 模板项目目录 */
function templatePath(): string {
  return path.join(process.cwd(), 'template')
}

export interface CreateProjectResult {
  ok: boolean
  message: string
}

export default createStore<RootState>({
  state: {
    data: createEmptyData(),

    assetsPath: {},
    dataPath: {},
    prefixPath: '',
    projectStatus: {},
    isOpened: false,
    dirty: false,
  },
  getters: {
    scene: (state: RootState): Scene[] => clone(state.data.scene),
    gameDB: (state: RootState): DataClass[] => clone(state.data.gameDB),
    storeDB: (state: RootState): DataClass[] => clone(state.data.storeDB),
    systemDB: (state: RootState): DataClass[] => clone(state.data.systemDB),
    commonEvent: (state: RootState): unknown[] => clone(state.data.commonEvent),
    tileset: (state: RootState): Tileset[] => clone(state.data.tileset),
    systemConfig: (state: RootState): SystemConfig => clone(state.data.systemConfig),
    isDirty: (state: RootState): boolean => state.dirty,
  },
  mutations: {
    writeScene: (state: RootState, scene: Scene[] = []) => {
      state.data.scene = clone(scene)
      state.dirty = true
    },
    writeGameDB: (state: RootState, gameDB: DataClass[] = []) => {
      state.data.gameDB = clone(gameDB)
      state.dirty = true
    },
    writeStoreDB: (state: RootState, storeDB: DataClass[] = []) => {
      state.data.storeDB = clone(storeDB)
      state.dirty = true
    },
    writeSystemDB: (state: RootState, systemDB: DataClass[] = []) => {
      state.data.systemDB = clone(systemDB)
      state.dirty = true
    },
    writeCommonEvent: (state: RootState, commonEvent: unknown[] = []) => {
      state.data.commonEvent = clone(commonEvent)
      state.dirty = true
    },
    writeTileset: (state: RootState, tileset: Tileset[] = []) => {
      state.data.tileset = clone(tileset)
      state.dirty = true
    },
    writeSystemConfig: (state: RootState, systemConfig: SystemConfig) => {
      const next = normalizeSystemConfig(systemConfig)
      if (JSON.stringify(next) === JSON.stringify(state.data.systemConfig)) {
        return
      }
      state.data.systemConfig = next
      state.dirty = true
    },
    loadProject(state: RootState, { prefixPath, assetsPath, dataPath, projectStatus, data }: LoadProjectPayload) {
      state.prefixPath = prefixPath
      state.assetsPath = assetsPath
      state.dataPath = dataPath
      state.projectStatus = projectStatus
      state.data = clone(data)
      state.data.systemConfig = normalizeSystemConfig(state.data.systemConfig)
      state.isOpened = true
      state.dirty = false
    },
    closeProject: (state: RootState) => {
      if (!state.isOpened) {
        return false
      }
      state.data = createEmptyData()
      state.assetsPath = {}
      state.dataPath = {}
      state.isOpened = false
      state.dirty = false
      state.prefixPath = ''
      state.projectStatus = {}
    },
    saveProject: (state: RootState) => {
      if (!state.isOpened) {
        return false
      }
      writeFileAtomic(path.join(state.prefixPath, 'game.project'), JSON.stringify(state.projectStatus))
      writeFileAtomic(state.dataPath['GameDB.json'], JSON.stringify(state.data.gameDB))
      writeFileAtomic(state.dataPath['StoreDB.json'], JSON.stringify(state.data.storeDB))
      writeFileAtomic(state.dataPath['SystemDB.json'], JSON.stringify(state.data.systemDB))
      writeFileAtomic(state.dataPath['Tileset.json'], JSON.stringify(state.data.tileset))
      writeFileAtomic(state.dataPath['CommonEvent.json'], JSON.stringify(state.data.commonEvent))
      writeFileAtomic(state.dataPath['SystemConfig.json'], JSON.stringify(state.data.systemConfig))

      const scene = state.data.scene
      for (let i = 0; i < scene.length; i++) {
        scene[i].id = i
        writeFileAtomic(
          path.join(state.prefixPath, 'Scene', 'Map_' + String(i).padStart(4, '0') + '.json'),
          JSON.stringify(scene[i])
        )
      }
      // 清单里已不存在的场景文件一并删除，避免下次打开时被重新读入
      const sceneDir = path.join(state.prefixPath, 'Scene')
      if (fs.existsSync(sceneDir)) {
        for (const file of fs.readdirSync(sceneDir)) {
          const match = /^Map_(\d+)\.json$/.exec(file)
          if (match && Number(match[1]) >= scene.length) {
            fs.unlinkSync(path.join(sceneDir, file))
          }
        }
      }
      state.dirty = false
    },
  },
  actions: {
    async openProject({ commit }: ActionContext<RootState, RootState>): Promise<boolean> {
      let picked: string[] = []
      try {
        picked = (await ipcRenderer.invoke('dialog:open', {
          title: '打开项目',
          defaultPath: 'game.project',
          filters: [{ name: 'Project', extensions: ['project'] }],
        })) as string[]
      } catch (err) {
        console.error('打开项目失败：', err)
        return false
      }
      if (!picked || !picked.length) {
        return false
      }
      try {
        commit('loadProject', readProject(path.dirname(picked[0]) + path.sep))
        return true
      } catch (err) {
        console.error('读取项目文件失败：', err)
        return false
      }
    },
    async createProject({ commit }: ActionContext<RootState, RootState>, dir: string): Promise<CreateProjectResult> {
      try {
        const target = path.resolve(dir)
        const template = path.resolve(templatePath())
        const rel = path.relative(template, target)
        if (rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel))) {
          return { ok: false, message: '不能在模板目录内部创建项目。' }
        }
        if (!fs.existsSync(template)) {
          return { ok: false, message: '找不到模板目录：' + template }
        }
        if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
          return { ok: false, message: '请选择一个空目录作为新项目目录。' }
        }
        fs.mkdirSync(target, { recursive: true })
        fs.cpSync(template, target, { recursive: true })
        // 项目名取目录名，写回 SystemConfig
        const configPath = path.join(target, 'Data', 'SystemConfig.json')
        const config = normalizeSystemConfig(JSON.parse(fs.readFileSync(configPath, 'utf-8')) as Partial<SystemConfig>)
        config.gameTitle = path.basename(target)
        fs.writeFileSync(configPath, JSON.stringify(config))
        commit('loadProject', readProject(target + path.sep))
        return { ok: true, message: '' }
      } catch (err) {
        console.error('新建项目失败：', err)
        return { ok: false, message: '新建项目失败：' + String(err) }
      }
    },
  },
})
