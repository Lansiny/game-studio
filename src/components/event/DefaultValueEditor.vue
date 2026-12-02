<template>
  <label v-if="row.type === 2" class="check-line">
    <input type="checkbox" :checked="boolValue" @change="row.default = $event.target.checked" />
    <span>默认开</span>
  </label>
  <input
    v-else-if="row.type === 1 || row.type === 3"
    class="default-input"
    :value="row.default === null || row.default === undefined ? '' : row.default"
    placeholder="默认值"
    @input="row.default = $event.target.value"
  />
  <input
    v-else
    class="default-input"
    type="number"
    :value="row.default"
    placeholder="默认值"
    @input="row.default = Number($event.target.value)"
  />
</template>

<script>
export default {
  name: 'DefaultValueEditor',
  props: {
    row: {
      type: Object,
      required: true,
    },
  },
  computed: {
    boolValue() {
      return this.row.default === true || this.row.default === 1
    },
  },
}
</script>

<style scoped>
.default-input {
  position: static;
  flex: 1 1 0;
  min-width: 0;
  height: 28px;
  font-size: 12px;
}

.check-line {
  position: static;
  flex: 1 1 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
}

.check-line input {
  position: static;
  width: 16px;
  height: 16px;
  margin: 0;
}
</style>
