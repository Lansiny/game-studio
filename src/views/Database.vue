<template>
  <div>
    <Box label="数据类" width="260px" :height="innerHeight - 460 + 'px'" :x="0 + 'px'" :y="'0px'">
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-class"
        :list="dataList"
        :emptyItem="dataClassTemplate"
        :max="1000"
        :defaultActive="currentClass"
      />
    </Box>
    <Box label="数据项" width="260px" :height="innerHeight - 90 + 'px'" :x="260 + 24 + 'px'" :y="'0px'">
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-item"
        :list="dataList[currentClass].itemList"
        :emptyItem="dataClassTemplate.itemList[0]"
        :max="10000"
        :defaultActive="currentItem"
      />
    </Box>
  </div>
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
  },
  data() {
    return {
      innerHeight: 0,
      currentClass: 0,
      currentItem: 0,
      dataClassTemplate: null,
      dbNname: {
        GameDB: '游戏数据库',
        UserDB: '动态数据库',
        SysDB: '系统数据库',
      },
      dataList: [
        {
          label: '角色',
          note: '',
          settingMode: 0,
          relationClass: 0,
          attr: [
            {
              label: '',
              note: '',
              type: 0,
              defaultValue: 0,
              constraintDir: '',
              quoteClass: 0,
              options: [''],
            },
          ],
          itemList: [{ label: 'a', note: '', value: [0] }],
        },
      ],
    }
  },
  computed: {},
  mounted() {
    this.loadData()
    this.handleResize()
    this.dataClassTemplate = settings.dataClassTemplate
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    handleResize() {
      this.innerHeight = window.innerHeight
    },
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
