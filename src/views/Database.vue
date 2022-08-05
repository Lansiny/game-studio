<template>
  <el-container> database </el-container>
</template>

<script>
import { ElLoading } from 'element-plus'

import settings from '@/settings'

export default {
  name: 'Database',
  data() {
    return {}
  },
  computed: {},
  watch: {},
  mounted() {
    this.$store.commit('setCurrentPage', this.$route.path)
  },
  beforeDestroy() {},
  methods: {},
}
</script>

<style lang="scss" scoped></style>
