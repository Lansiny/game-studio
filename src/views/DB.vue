<template>
  <div>
    <Main active-index="/DB">
      <el-affix :offset="0">
        <!-- <el-button type="primary">Offset top 120px</el-button> -->
      </el-affix>
    </Main>
  </div>
</template>

<script>
import Main from '@/layout/Main.vue'
export default {
  name: 'Database',
  components: { Main },
  data() {
    return {}
  },
  methods: {},
}
</script>

<style lang="less" scoped></style>
