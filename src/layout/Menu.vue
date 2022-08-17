<template>
  <div class="menu" v-if="menu !== null">
    <div
      v-for="(item, itemIndex) in menu"
      :key="'menu' + itemIndex"
      :class="{ 'menu-item': true, 'menu-item-active': activeItemIndex === itemIndex, 'menu-item-active-off': !isClick }"
      :style="{ 'z-index': isClick ? 1000 : 'auto' }"
      tabindex="-1"
      @click="clickItem(itemIndex)"
      @mouseenter="mouseenterItem(itemIndex)"
    >
      {{ item.label }}
      <div class="submenu" v-show="activeItemIndex === itemIndex" :style="{ width: getSubmenuWidth(itemIndex) + 'px' }">
        <div
          v-for="(subitem, subitemIndex) in item.submenu"
          :key="'submenu' + item.label + subitem.label + subitemIndex"
          :class="{
            'submenu-item': subitem.type !== 'divider',
            'submenu-divider': subitem.type === 'divider',
            'submenu-item-disabled': subitem.disabled && subitem.type !== 'divider',
          }"
          @click="$emit('clickMenuItem', subitem.handle, subitem.type, subitem.disabled)"
        >
          {{ subitem.label ? subitem.label : '' }}
        </div>
      </div>
    </div>
    <div v-show="isClick" class="submenu-modal" @click="clickModal" />
  </div>
</template>

<script>
export default {
  name: 'Menu',
  props: {
    menu: {
      type: Array,
      required: true,
      default() {
        return null
      },
    },
  },
  data() {
    return {
      isClick: false,
      activeItemIndex: null,
    }
  },
  mounted() {},
  methods: {
    getSubmenuWidth(index) {
      let labelLength = 0
      for (let i = 0; i < this.menu[index].submenu.length; i++) {
        const label = this.menu[index].submenu[i].label
        if (label && label.length > labelLength) {
          labelLength = label.length
        }
      }
      return 100 + 13 * labelLength
    },
    clickItem(index) {
      if (this.isClick) {
        this.clickModal()
      } else {
        this.activeItemIndex = index
        this.isClick = true
      }
    },
    clickModal() {
      this.activeItemIndex = null
      this.isClick = false
    },
    mouseenterItem(index) {
      if (this.isClick) {
        this.activeItemIndex = index
      }
    },
  },
}
</script>

<style scoped>
.menu {
  height: 18px;
  width: 100%;
  background-color: var(--color-light);
}

.menu-item {
  position: relative;
  display: block;
  float: left;
  line-height: 1.4;
  padding: 0 6px;
  height: 17px;
  width: auto;
  user-select: none;
  background-color: var(--color-menu-bg);
  border: 1px solid var(--color-menu-bg);
}

.menu-item-active {
  background-color: var(--color-menu-item-active-bg);
  border: 1px solid var(--color-menu-item-active-border);
}

.menu-item-active:hover {
  background-color: var(--color-menu-item-active-bg);
  border: 1px solid var(--color-menu-item-active-border);
}

.menu-item-active-off:hover {
  background-color: var(--color-menu-item-hover-bg);
  border: 1px solid var(--color-menu-item-hover-border);
}

.submenu-modal {
  width: 100%;
  height: 100%;
  position: absolute;
  z-index: 999;
  /* background-color: black;
  opacity: 0.1; */
}
.submenu {
  position: absolute;
  left: -1px;
  top: 18px;
  /* font-size: 13px; */
  line-height: 1.4;
  padding: 2px;
  width: 500px;
  user-select: none;
  background-color: var(--color-bg);
  border: 1px solid var(--color-grey-light3);
  z-index: 1001;
}

.submenu-divider {
  margin: 4px 0px;
  margin-left: 30px;
  width: calc(100% - 30px);
  height: 1px;
  background-color: var(--color-grey-light3);
}

.submenu-item {
  width: calc(100% - 30px);
  padding: 3px 0px;
  padding-left: 30px;
}

.submenu-item:hover {
  background-color: var(--color-menu-item-hover-border);
}

.submenu-item-disabled {
  color: var(--color-text-disabled);
}

.submenu-item-disabled:hover {
  background-color: var(--color-bg);
}
</style>
