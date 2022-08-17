<template>
  <div>Tileset</div>
</template>

<script>
export default {
  name: 'Tileset',
  data() {
    return {
      tilesetList: [],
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
