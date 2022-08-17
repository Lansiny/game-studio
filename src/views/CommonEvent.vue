<template>
  <div>CommonEvent</div>
</template>

<script>

export default {
  name: 'CommonEvent',
  data() {
    return {
      commonEventList: [],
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
