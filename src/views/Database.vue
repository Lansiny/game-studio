<template>
  <el-dialog
    v-model="isShow"
    top="5vh"
    width="1200px"
    :close-on-press-escape="false"
    :draggable="true"
    :close-on-click-modal="false"
  >
    <template #header>{{ dbNname[currentDB] }}</template>
    <el-row :gutter="4">
      <!-- 类列表 -->
      <el-col :span="4"> </el-col>
      <!-- 项列表 -->
      <el-col :span="4"> </el-col>
      <!-- 编辑面板 -->
      <el-col :span="16">

      </el-col>
    </el-row>
    <!-- 更改上限 -->

    <template #footer>
      <button @click="saveData">应用</button>
      <button @click="saveData">确定</button>
      <button @click="loadData">还原</button>
      <button @click="loadData">取消</button>
    </template>
  </el-dialog>
</template>

<script>
import Box from '@/components/Box.vue'
import SelectionList from '@/components/SelectionList.vue'
import settings from '@/settings'

export default {
  name: 'Database',
  components: { Box, SelectionList },
  props: {
    currentDB: {
      type: String,
      required: true,
      default() {
        return 'GameDB'
      },
    },
    isShow: {
      type: Boolean,
      required: true,
      default() {
        return false
      },
    },
  },
  data() {
    return {
      dbNname: {
        GameDB: '游戏数据库',
        UserDB: '动态数据库',
        SysDB: '系统数据库',
      },
      dataList: [
        {
          name: '',
          note: '',
          settingMode: 0,
          relationClass: 0,
          attr: [
            {
              name: '',
              note: '',
              type: 0,
              defaultValue: 0,
              constraintDir: '',
              quoteClass: 0,
              options: [''],
            },
          ],
          itemList: [{ name: '', note: '', value: [0] }],
        },
      ],
    }
  },
  computed: {},
  mounted() {
    this.loadData()
    this.dataClassTemplate = settings.dataClassTemplate
  },
  beforeDestroy() {},
  methods: {
    loadData() {
      // if (this.currentDB ==='GameDB') {
      // } else if (this.currentDB === 'UserDB') {
      // } else if (this.currentDB === 'SysDB') {
      // }
    },
    saveData() {
      // if (this.currentDB === 'GameDB') {
      // } else if (this.currentDB === 'UserDB') {
      // } else if (this.currentDB === 'SysDB') {
      // }
    },
  },
}
</script>

<style lang="scss" scoped></style>
