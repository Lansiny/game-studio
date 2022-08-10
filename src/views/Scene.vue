<template>
  <div>Scene</div>
</template>

<script>
export default {
  name: 'Scene',
  props: {
    isShow: {
      type: Boolean,
      required: true,
      default() {
        return false
      },
    },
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
