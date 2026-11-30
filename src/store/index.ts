import { createStore } from 'vuex'
import type { ActionContext } from 'vuex'
import settings from '@/settings'
import type { DataClass, Scene, SystemConfig } from '@/types'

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

/** 业务数据统一以 JSON 字符串存放 */
interface ProjectData {
  scene: string
  gameDB: string
  storeDB: string
  systemDB: string
  commonEvent: string
  tileset: string
  systemConfig: string
}

interface RootState {
  data: ProjectData
  assetsPath: FileTree
  dataPath: Record<string, string>
  prefixPath: string
  projectStatus: Record<string, unknown>
  isOpened: boolean
}

interface LoadProjectPayload {
  prefixPath: string
  assetsPath: FileTree
  dataPath: Record<string, string>
  projectStatus: Record<string, unknown>
  data: ProjectData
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

export default createStore<RootState>({
  state: {
    data: {
      scene: '[]',
      gameDB: '[]',
      storeDB: '[]',
      systemDB: '[]',
      commonEvent: '[]',
      tileset: '[]',
      systemConfig: '{}',
    },

    assetsPath: {},
    dataPath: {},
    prefixPath: '',
    projectStatus: {},
    isOpened: false,
  },
  getters: {
    scene: (state: RootState): Scene[] => JSON.parse(state.data.scene),
    gameDB: (state: RootState): DataClass[] => JSON.parse(state.data.gameDB),
    storeDB: (state: RootState): DataClass[] => JSON.parse(state.data.storeDB),
    systemDB: (state: RootState): DataClass[] => JSON.parse(state.data.systemDB),
    commonEvent: (state: RootState): unknown[] => JSON.parse(state.data.commonEvent),
    tileset: (state: RootState): unknown[] => JSON.parse(state.data.tileset),
    systemConfig: (state: RootState): SystemConfig => JSON.parse(state.data.systemConfig),
  },
  mutations: {
    writeScene: (state: RootState, scene: Scene[] = []) => {
      state.data.scene = JSON.stringify(scene)
    },
    writeGameDB: (state: RootState, gameDB: DataClass[] = []) => {
      state.data.gameDB = JSON.stringify(gameDB)
    },
    writeStoreDB: (state: RootState, storeDB: DataClass[] = []) => {
      state.data.storeDB = JSON.stringify(storeDB)
    },
    writeSystemDB: (state: RootState, systemDB: DataClass[] = []) => {
      state.data.systemDB = JSON.stringify(systemDB)
    },
    writeCommonEvent: (state: RootState, commonEvent: unknown[] = []) => {
      state.data.commonEvent = JSON.stringify(commonEvent)
    },
    writeTileset: (state: RootState, tileset: unknown[] = []) => {
      state.data.tileset = JSON.stringify(tileset)
    },
    writeSystemConfig: (state: RootState, systemConfig: SystemConfig) => {
      state.data.systemConfig = JSON.stringify(systemConfig)
    },
    exit(state: RootState) {
      window.close()
    },
    devTools(state: RootState) {
      ipcRenderer.send('open-devtools')
    },
    newProject(state: RootState) {
      // TODO 项目创建功能
      console.log('该功能未完成，目前仅能打开 /template 目录下的模板项目.')
    },
    loadProject(state: RootState, { prefixPath, assetsPath, dataPath, projectStatus, data }: LoadProjectPayload) {
      state.prefixPath = prefixPath
      state.assetsPath = assetsPath
      state.dataPath = dataPath
      state.projectStatus = projectStatus
      Object.assign(state.data, data)
      state.isOpened = true
      document.title = (JSON.parse(state.data.systemConfig) as SystemConfig).gameTitle + ' - ' + settings.defaultTitle
    },
    closeProject: (state: RootState) => {
      if (!state.isOpened) {
        return false
      }
      state.data.scene = '[]'
      state.data.gameDB = '[]'
      state.data.storeDB = '[]'
      state.data.systemDB = '[]'
      state.data.commonEvent = '[]'
      state.data.tileset = '[]'
      state.data.systemConfig = '{}'
      state.assetsPath = {}
      state.dataPath = {}
      state.isOpened = false
      state.prefixPath = ''
      state.projectStatus = {}
      document.title = settings.defaultTitle
    },
    saveProject: (state: RootState) => {
      if (!state.isOpened) {
        return false
      }
      writeFileAtomic(path.join(state.prefixPath, 'game.project'), JSON.stringify(state.projectStatus))
      writeFileAtomic(state.dataPath['GameDB.json'], state.data.gameDB)
      writeFileAtomic(state.dataPath['StoreDB.json'], state.data.storeDB)
      writeFileAtomic(state.dataPath['SystemDB.json'], state.data.systemDB)
      writeFileAtomic(state.dataPath['Tileset.json'], state.data.tileset)
      writeFileAtomic(state.dataPath['CommonEvent.json'], state.data.commonEvent)
      writeFileAtomic(state.dataPath['SystemConfig.json'], state.data.systemConfig)
      const scene: Scene[] = JSON.parse(state.data.scene)
      for (let i = 0; i < scene.length; i++) {
        scene[i].id = i
        writeFileAtomic(
          path.join(state.prefixPath, 'Scene', 'Map_' + String(i).padStart(4, '0') + '.json'),
          JSON.stringify(scene[i])
        )
      }
      state.data.scene = JSON.stringify(scene)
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
        const prefixPath = path.dirname(picked[0]) + path.sep
        const files = scanDir(prefixPath) as ProjectFiles
        const readData = (name: string) => fs.readFileSync(files.Data[name] as string, 'utf-8')
        const scene: Scene[] = []
        for (const name of Object.keys(files.Scene || {})) {
          const match = /^Map_(\d+)\.json$/.exec(name)
          if (!match) {
            continue
          }
          scene[Number(match[1])] = JSON.parse(fs.readFileSync(files.Scene[name] as string, 'utf-8')) as Scene
        }
        commit('loadProject', {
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
            scene: JSON.stringify(scene),
            gameDB: readData('GameDB.json'),
            storeDB: readData('StoreDB.json'),
            systemDB: readData('SystemDB.json'),
            commonEvent: readData('CommonEvent.json'),
            tileset: readData('Tileset.json'),
            systemConfig: readData('SystemConfig.json'),
          },
        })
        return true
      } catch (err) {
        console.error('读取项目文件失败：', err)
        return false
      }
    },
  },
})
