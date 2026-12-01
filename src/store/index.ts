import { createStore } from 'vuex'
import type { ActionContext } from 'vuex'
import type { CommonEvent, DataClass, Scene, SystemConfig, Tileset } from '@/types'
import settings from '@/settings'
import { normalizeSystemConfig, readProject } from '@/project/reader'
import type { ProjectPayload } from '@/project/reader'

const fs: typeof import('fs') = window.require('fs')
const path: typeof import('path') = window.require('path')
const { ipcRenderer }: typeof import('electron') = window.require('electron')

interface RootState {
  data: ProjectPayload['data']
  assetsPath: ProjectPayload['assetsPath']
  dataPath: ProjectPayload['dataPath']
  prefixPath: string
  projectStatus: ProjectPayload['projectStatus']
  isOpened: boolean
  dirty: boolean
}

/** 视图拿到的是副本，避免未提交的修改直接改动 store */
function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function createEmptyData(): ProjectPayload['data'] {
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

/** 先写临时文件再改名，避免中途失败留下半个文件 */
function writeFileAtomic(file: string, content: string) {
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, content)
  fs.renameSync(tmp, file)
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
    commonEvent: (state: RootState): CommonEvent[] => clone(state.data.commonEvent),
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
    writeCommonEvent: (state: RootState, commonEvent: CommonEvent[] = []) => {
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
    loadProject(state: RootState, { prefixPath, assetsPath, dataPath, projectStatus, data }: ProjectPayload) {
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
