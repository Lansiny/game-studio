<template>
  <div id="app">
    <Menu></Menu>
    <Tabs></Tabs>
  </div>
</template>

<script>
import settings from '@/settings'
import Menu from '@/layout/Menu.vue'
import Tabs from '@/layout/Tabs.vue'

export default {
  name: 'App',
  components: { Menu, Tabs },
  data() {
    return {}
  },
  methods: {},
  mounted() {
    document.title = settings.defaultTitle
  },
}
</script>

<style lang="scss" scoped></style>
