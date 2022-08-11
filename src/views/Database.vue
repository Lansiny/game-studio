<template>
  <div>
    <Box x="4px" width="260px" :height="classBoxH + 'px'" label="数据类">
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-class"
        :list="dataList"
        :emptyItem="dataClassTemplate"
        :max="1000"
        :defaultActive="currentClass"
      />
    </Box>
    <Box :x="260 + 24 + 'px'" width="260px" :height="innerHeight - 90 + 'px'" label="数据项">
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-item"
        :list="dataList[currentClass].itemList"
        :emptyItem="dataClassTemplate.itemList[0]"
        :max="10000"
        :defaultActive="currentItem"
      />
    </Box>

    <Button :x="142 + 'px'" :y="classBoxH + 34 + 'px'" label="更改上限" />
    <Button :x="220 + 'px'" :y="classBoxH + 34 + 'px'" label="类定义" />
    <Label x="6px" :y="classBoxH + 38 + 'px'">说明</Label>
    <Textarea x="8px" :y="classBoxH + 62 + 'px'" width="266px" height="195px" :text="dataList[currentClass].note" />
  </div>
</template>

<script>
import settings from '@/settings'
import Box from '@/components/Box.vue'
import SelectionList from '@/components/SelectionList.vue'
import Button from '@/components/Button.vue'
import Textarea from '@/components/Textarea.vue'
import Label from '@/components/Label.vue'

export default {
  name: 'Database',
  components: { Box, SelectionList, Button, Textarea, Label },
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
      text1: 'aa',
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
          note: '在这里设置跟角色有关的数据',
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
  computed: {
    classBoxH() {
      return this.innerHeight - 460
    },
  },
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
