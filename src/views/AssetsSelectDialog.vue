<template>
  <el-dialog v-model="isShow" top="8vh" :title="'选择资源-' + dirName" width="80%" @open="openAssetsSelector">
    <el-row>
      <el-col :span="6" style="background-color: #fff">
        <el-scrollbar height="57vh">
          <el-tree
            :data="treeList"
            :props="defaultProps"
            @node-click="nodeClick"
            :highlight-current="true"
            :check-on-click-node="true"
            :default-expanded-keys="defaultExpandedKeys"
          />
        </el-scrollbar>
      </el-col>
      <el-col :span="18">
        <el-scrollbar height="57vh">
          <img style="margin: 5px" v-if="assetsType === 'Graphic' && this.currentNode" :src="imgPath" />
        </el-scrollbar>
      </el-col>
    </el-row>
    <template #footer>
      <span>
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: 'AssetsSelectDialog',
  props: {
    isShow: {
      type: Boolean,
      required: true,
      default() {
        return false
      },
    },
    assetsType: {
      type: String,
      required: true,
      validator(value) {
        return ['Graphic', 'Audio', 'Video'].includes(value)
      },
      default() {
        return 'Graphic'
      },
    },
    assetsDir: {
      type: Object,
      required: true,
      default() {
        return {}
      },
    },
    cancel: {
      type: Function,
      required: true,
    },
    confirm: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      treeList: [],
      defaultProps: {
        children: 'children',
        label: 'label',
      },
      dataId: 1,
      currentNode: null,
      dirName: '',
      defaultExpandedKeys: [],
    }
  },
  computed: {
    imgPath() {
      if (this.assetsType === 'Graphic' && this.currentNode) {
        return this.currentNode.value
      }
      return ''
    },
  },
  methods: {
    nodeClick(data) {
      if (data.value) {
        this.currentNode = data
        console.log(this.currentNode)
      }
    },
    openAssetsSelector() {
      this.treeList = []
      this.checkDir(this.assetsDir, this.treeList)
    },
    checkDir(obj, list) {
      for (let key in obj) {
        if (typeof obj[key] !== 'string') {
          list.push({
            id: this.dataId,
            label: key,
            children: [],
          })
          this.dataId += 1
          this.checkDir(obj[key], list[list.length - 1].children)
        } else {
          list.push({
            id: this.dataId,
            label: key,
            value: obj[key],
          })
          this.dataId += 1
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.el-row {
  height: 57vh;
  // border: 1px solid #b9c2d0;
}
</style>
