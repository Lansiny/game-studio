<template>
  <el-container>
    <el-main>
      <el-button-group>
        <el-button @click="handleNewProject"> 新建 </el-button>
        <el-button @click="handleOpenProject">打开</el-button>
        <el-button :disabled="!this.$store.state.isOpened" @click="handleCloseProject">关闭</el-button>
        <el-button :disabled="!this.$store.state.isOpened" @click="handelSaveProject">保存</el-button>
        <el-button @click="handleToDatabase">打开数据库</el-button>
      </el-button-group>
    </el-main>
  </el-container>
</template>

<script>
const { dialog } = window.require('@electron/remote')
import { ElMessage, ElLoading } from 'element-plus'
const path = window.require('path')
const fs = window.require('fs')
export default {
  name: 'Project',
  data() {
    return {
      pathList: {},
      prefixPath: '',
    }
  },
  mounted() {
    this.$store.commit('setCurrentPage', this.$route.path)
    document.title = this.$store.getters.editorTitle
  },
  methods: {
    handleToDatabase() {
      // sessionStorage.setItem("gameDB", this.$store.state.data.gameDB);
      // let newUrl = this.$router.resolve({ path: '/Database' })
      // const win = window.open(newUrl.href, '_blank')
      // console.log(win)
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
    handleNewProject() {
      const loading = ElLoading.service({ lock: true, text: '正在创建...' })
      ElMessage('该功能未完成，目前仅能打开 /extraResources/template 目录下的模板项目.')
      this.$store.commit('newProject')
      loading.close()
    },
    handleOpenProject() {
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
      this.$store.commit('openProject', files)
      loading.close()
    },
    handleCloseProject() {
      const loading = ElLoading.service({ lock: true, text: '正在关闭...' })
      this.$store.commit('closeProject')
      loading.close()
    },
    handelSaveProject() {
      const loading = ElLoading.service({ lock: true, text: '正在保存...' })
      this.$store.commit('saveProject')
      loading.close()
    },
  },
}
</script>

<style lang="scss" scoped></style>
