<template>
  <!-- TODO 项目界面优化 -->
  <el-container>
    <el-main>
      <el-button-group>
        <el-button @click="handleNewProjectBtn"> 新建 </el-button>
        <el-button @click="handleOpenProjectBtn">打开</el-button>
        <el-button :disabled="!this.$store.state.isOpened" @click="handleCloseProjectBtn">关闭</el-button>
        <el-button :disabled="!this.$store.state.isOpened" @click="handelSaveProject">保存</el-button>
        <el-button :disabled="!this.$store.state.isOpened" @click="handelOpenAssetsSelectDialog">打开资源选择器</el-button>
      </el-button-group>
      <AssetsSelectDialog
        :assets-type="assetsType"
        :is-show="isShowAssetsSelectDialog"
        :cancel="handleCloseAssetsSelectDialog"
        :confirm="handleConfirmAssetsSelectDialog"
        :assetsDir="assetsDir"
      />
    </el-main>
  </el-container>
</template>

<script>
const { dialog } = window.require('@electron/remote')
import { ElMessage, ElLoading } from 'element-plus'
const path = window.require('path')
const fs = window.require('fs')
import AssetsSelectDialog from '@/layout/AssetsSelectDialog.vue'

export default {
  name: 'Project',
  components: {
    AssetsSelectDialog,
  },
  data() {
    return {
      pathList: {},
      prefixPath: '',
      isShowAssetsSelectDialog: false,
      assetsType: 'Graphic',
      assetsDir: {},
    }
  },
  mounted() {
    this.$store.commit('setCurrentPage', this.$route.path)
    document.title = this.$store.getters.editorTitle
  },
  methods: {
    handleNodeClickAssetsSelectDialog(data) {
      // console.log(data)
    },
    handleConfirmAssetsSelectDialog() {
      this.isShowAssetsSelectDialog = false
    },
    handleCloseAssetsSelectDialog() {
      this.isShowAssetsSelectDialog = false
    },
    handelOpenAssetsSelectDialog() {
      this.assetsDir = this.$store.getters.resourceList['Graphic']['Picture']
      this.assetsType = 'Graphic'
      this.isShowAssetsSelectDialog = true
    },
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
    getSceneFileName(num) {
      if (num <= 9999 && num > 999) {
        return num
      } else if (num <= 999 && num > 99) {
        return '0' + num
      } else if (num <= 99 && num > 9) {
        return '00' + num
      } else if (num <= 9 && num >= 0) {
        return '000' + num
      }
    },
    handelSaveProject() {
      const loading = ElLoading.service({ lock: true, text: '正在保存...' })
      const files = this.$store.getters.files

      fs.writeFileSync(files.Data['GameDB.json'], JSON.stringify({ dataList: this.$store.getters.gameDB }))
      fs.writeFileSync(files.Data['ActiveDB.json'], JSON.stringify({ dataList: this.$store.getters.activeDB }))
      fs.writeFileSync(files.Data['SystemDB.json'], JSON.stringify({ dataList: this.$store.getters.systemDB }))
      fs.writeFileSync(files.Data['Tileset.json'], JSON.stringify({ tilesetList: this.$store.getters.tilesetList }))
      fs.writeFileSync(files.Data['CommonEvent.json'], JSON.stringify({ commonEventList: this.$store.getters.commonEventList }))
      fs.writeFileSync(files.Data['SystemConfig.json'], JSON.stringify(this.$store.getters.systemConfig))
      fs.writeFileSync(files['EditorStatus.json'], JSON.stringify(this.$store.getters.editorStatus))
      fs.writeFileSync(files['EditorConfig.json'], JSON.stringify(this.$store.getters.editorConfig))

      const Scene = this.$store.getters.sceneList
      for (let i = 0; i < Scene.length; i++) {
        fs.writeFileSync(
          path.join(this.$store.state.prefixPath, '/Scene', '/Map_' + this.getSceneFileName(Scene[i].id) + '.json'),
          JSON.stringify(Scene[i])
        )
      }

      loading.close()
    },
    handleNewProjectBtn() {
      const loading = ElLoading.service({ lock: true, text: '正在创建...' })
      loading.close()
      // TODO 项目创建功能
      ElMessage('该功能未完成，目前仅能打开 /extraResources/template 目录下的模板项目.')
    },
    handleCloseProjectBtn() {
      const loading = ElLoading.service({ lock: true, text: '正在关闭...' })
      this.$store.commit('close')
      document.title = this.$store.getters.editorTitle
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
      const CommonEvent = JSON.parse(fs.readFileSync(files.Data['CommonEvent.json'], 'utf-8'))
      const EditorStatus = JSON.parse(fs.readFileSync(files['EditorStatus.json'], 'utf-8'))
      const EditorConfig = JSON.parse(fs.readFileSync(files['EditorConfig.json'], 'utf-8'))

      const Scene = []
      for (let key in files.Scene) {
        if (key) {
          const stat = fs.lstatSync(files.Scene[key])
          if (!stat.isDirectory()) {
            const index = parseInt(key.split('_')[1].split('.')[0])
            Scene[index] = JSON.parse(fs.readFileSync(files.Scene[key], 'utf-8'))
            Scene[index].id = index
          }
        }
      }
      const Resource = {
        Audio: files.Audio,
        Graphic: files.Graphic,
        Video: files.Video,
      }

      this.$store.commit('writeGameDB', GameDB.dataList)
      this.$store.commit('writeActiveDB', ActiveDB.dataList)
      this.$store.commit('writeSystemDB', SystemDB.dataList)
      this.$store.commit('writeCommonEventList', CommonEvent.commonEventList)
      this.$store.commit('writeTilesetList', Tileset.tilesetList)
      this.$store.commit('writeSystemConfig', SystemConfig)
      this.$store.commit('writeSceneList', Scene)
      this.$store.commit('writeResourceList', Resource)
      this.$store.commit('writeEditorStatus', EditorStatus)
      this.$store.commit('writeEditorConfig', EditorConfig)
      this.$store.commit('setFiles', files)
      this.$store.commit('setProjectOpenStatus')
      this.$store.commit('setPrefixPath', this.prefixPath)

      document.title = this.$store.getters.editorTitle
      loading.close()
    },
  },
}
</script>

<style lang="scss" scoped></style>
