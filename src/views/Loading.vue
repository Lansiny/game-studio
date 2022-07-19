<template>
  <div class="loading" @click="start">Loading......</div>
</template>

<script>
import Main from '@/layout/Main.vue'
import router from '@/router'
export default {
  name: 'Loading',
  components: { Main },
  data() {
    return {}
  },
  methods: {
    start() {
      router.push('/scene')
    },
  },
}
</script>

<style lang="less" scoped>
.loading {
  height: 100vh;
}
</style>
