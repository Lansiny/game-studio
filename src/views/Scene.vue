<template>
  <div>Scene</div>
</template>

<script>
export default {
  name: 'Scene',
  props: {
  },
  data() {
    return {
      sceneList: [],
    }
  },
  computed: {},
  mounted() {
    this.loadData()
  },
  beforeDestroy() {},
  methods: {
    loadData() {},
    saveData() {},
  },
}
</script>

<style lang="scss" scoped></style>
