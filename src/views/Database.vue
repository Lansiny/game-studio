<template>
  <div>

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
