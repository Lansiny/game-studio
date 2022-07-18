<template>
  <div>
    <div class="navbar">
      <div class="logo">
        <span class="logo-text">{{ title }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import settings from '@/settings'

export default {
  name: 'Navbar',
  data() {
    return {
      title: settings.title,
    }
  },
}
</script>

<style lang="less" scoped>
.navbar {
  .logo {
    margin-top: 1.5vh;
    .logo-text {
      font-size: 1.5em;
      color: #fff;
    }
  }
}
</style>
