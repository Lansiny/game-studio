<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Project" :is-all-enable="isAllEnable"> </Menu></el-aside>
      <el-container>
        <el-main>
          <!-- TODO 项目界面优化 -->
          <el-button-group>
            <el-button @click="handleNewProjectBtn"> 新建 </el-button>
            <el-button @click="handleOpenProjectBtn">打开</el-button>
            <el-button :disabled="!isAllEnable" @click="handleCloseProjectBtn">关闭</el-button>
            <el-button :disabled="!isAllEnable" @click="handelSaveProject">保存</el-button>
          </el-button-group>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
const { dialog } = window.require('@electron/remote')
import { ElMessage, ElLoading } from 'element-plus'
import settings from '@/settings'
const path = window.require('path')
const fs = window.require('fs')

export default {
  name: 'Project',
  components: { Menu },
  data() {
    return {
      pathList: {},
      prefixPath: '',
      isAllEnable: false,
    }
  },
  mounted() {
    document.title = settings.defaultTitle
    this.isAllEnable = this.$store.getters.isAlreadyOpenProject
  },
  methods: {
    loadFile(prefixPath, pathList) {
      if (!this.prefixPath) {
        return false
      }
      this.checkDir(pathList, prefixPath)
      return pathList
    },
    checkDir: function (assets, dir) {
      const assetList = fs.readdirSync(dir, 'utf-8')
      for (var i = 0; i < assetList.length; i++) {
        const asset = path.join(dir.toString(), assetList[i])
        const stat = fs.lstatSync(asset)
        if (stat.isDirectory()) {
          assets[assetList[i]] = {}
          this.checkDir(assets[assetList[i]], path.join(asset, '/'))
        } else {
          assets[assetList[i]] = asset.toString()
        }
      }
    },
    handelSaveProject() {
      const loading = ElLoading.service({ lock: true, text: '正在保存...' })
      // this.$store.commit('Database/writeGameDB', GameDB.dataList)
      // this.$store.commit('Database/writeActiveDB', ActiveDB.dataList)
      // this.$store.commit('Database/writeSystemDB', SystemDB.dataList)
      // this.$store.commit('CommonEvent/write', CommonEvent.commonEventList)
      // this.$store.commit('Tileset/write', Tileset.tilesetList)
      // this.$store.commit('DisplayConfig/write', DisplayConfig)
      // this.$store.commit('SystemConfig/write', SystemConfig)
      // this.$store.commit('Scene/write', Scene)
      // this.$store.commit('Resource/write', Resource)
      // this.$store.commit('Editor/writeStatus', EditorStatus)
      // this.$store.commit('Editor/writeConfig', EditorConfig)
      loading.close()
      // TODO 项目保存功能
      ElMessage('该功能未完成.')
      
    },
    handleNewProjectBtn() {
      const loading = ElLoading.service({ lock: true, text: '正在创建...' })
      loading.close()
      // TODO 项目创建功能
      ElMessage('该功能未完成，目前仅能打开 /extraResources/template 目录下的模板项目.')
    },
    handleCloseProjectBtn() {
      const loading = ElLoading.service({ lock: true, text: '正在关闭...' })

      this.$store.commit('Database/clear')

      this.$store.commit('CommonEvent/clear')
      this.$store.commit('Tileset/clear')
      this.$store.commit('DisplayConfig/clear')
      this.$store.commit('SystemConfig/clear')
      this.$store.commit('Scene/clear')
      this.$store.commit('Resource/clear')
      this.$store.commit('Editor/clear')

      this.$store.commit('Project/setProjectCloseStatus')

      document.title = settings.defaultTitle
      this.isAllEnable = false
      loading.close()
    },
    handleOpenProjectBtn() {
      const projectPath = dialog.showOpenDialogSync({
        title: '打开项目',
        defaultPath: 'game.project',
        filters: [{ name: 'Project', extensions: ['project'] }],
      })[0]
      const loading = ElLoading.service({ lock: true, text: '正在读取...' })

      const tmpArr = projectPath.split('\\')
      tmpArr.pop()
      this.prefixPath = tmpArr.join('\\') + '\\'
      this.isShowProgressDialog = true

      const files = this.loadFile(this.prefixPath, this.pathList)

      const ActiveDB = JSON.parse(fs.readFileSync(files.Data['ActiveDB.json'], 'utf-8'))
      const GameDB = JSON.parse(fs.readFileSync(files.Data['GameDB.json'], 'utf-8'))
      const SystemDB = JSON.parse(fs.readFileSync(files.Data['SystemDB.json'], 'utf-8'))
      const Tileset = JSON.parse(fs.readFileSync(files.Data['Tileset.json'], 'utf-8'))
      const SystemConfig = JSON.parse(fs.readFileSync(files.Data['SystemConfig.json'], 'utf-8'))
      const DisplayConfig = JSON.parse(fs.readFileSync(files.Data['DisplayConfig.json'], 'utf-8'))
      const CommonEvent = JSON.parse(fs.readFileSync(files.Data['CommonEvent.json'], 'utf-8'))
      const EditorStatus = JSON.parse(fs.readFileSync(files['EditorStatus.json'], 'utf-8'))
      const EditorConfig = JSON.parse(fs.readFileSync(files['EditorConfig.json'], 'utf-8'))
      const Resource = {
        Audio: files.Audio,
        Effect: files.Effect,
        Font: files.Font,
        Graphic: files.Graphic,
        System: files.System,
        Video: files.Video,
      }
      const Scene = []
      for (let key in files.Scene) {
        const stat = fs.lstatSync(files.Scene[key])
        if (!stat.isDirectory()) {
          Scene.push(JSON.parse(fs.readFileSync(files.Scene[key], 'utf-8')))
        }
      }

      this.$store.commit('Database/writeGameDB', GameDB.dataList)
      this.$store.commit('Database/writeActiveDB', ActiveDB.dataList)
      this.$store.commit('Database/writeSystemDB', SystemDB.dataList)
      this.$store.commit('CommonEvent/write', CommonEvent.commonEventList)
      this.$store.commit('Tileset/write', Tileset.tilesetList)
      this.$store.commit('DisplayConfig/write', DisplayConfig)
      this.$store.commit('SystemConfig/write', SystemConfig)
      this.$store.commit('Scene/write', Scene)
      this.$store.commit('Resource/write', Resource)
      this.$store.commit('Editor/writeStatus', EditorStatus)
      this.$store.commit('Editor/writeConfig', EditorConfig)

      this.$store.commit('Project/setProjectOpenStatus')
      this.$store.commit('Project/setPrefixPath', this.prefixPath)
      document.title = this.$store.getters.editorTitle
      this.isAllEnable = true

      loading.close()
    },
  },
}
</script>

<style lang="less" scoped></style>
