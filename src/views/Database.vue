<template>
  <div>
    <!-- 类列表 -->
    <Box x="4px" w="272px" :h="classBoxH + 244 + 'px'" label="数据类">
      <Label x="8px" y="14px">名称</Label>
      <input
        v-model="currentClass.label"
        :style="{ left: '54px', top: '12px', width: '204px' }"
        spellcheck="false"
        placeholder="<空> 建议少于18个字符"
      />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-class"
        x="4px"
        y="36px"
        w="260px"
        :h="classBoxH + 'px'"
        :list="dataList"
        :emptyItem="dataClassTemplate"
        :max="1000"
        :active="currentClassIndex"
        @onclick="handelSelectClass"
      />
      <button
        :style="{ left: '194px', top: classBoxH + 44 + 'px', width: '72px', height: '24px' }"
        @click="handleChangeLimit('Class')"
      >
        更改上限
      </button>
      <Label x="8px" :y="classBoxH + 54 + 'px'">备注</Label>
      <textarea
        v-model="currentClass.note"
        :style="{ left: '4px', top: classBoxH + 72 + 'px', width: '258px', height: '170px' }"
        spellcheck="false"
        placeholder="<空>"
      ></textarea>
    </Box>
    <!-- 项列表 -->
    <Box v-show="currentMode === 0" x="280px" w="272px" :h="classBoxH + 244 + 'px'" label="数据项">
      <Label x="8px" y="14px">名称</Label>
      <input
        v-model="currentItem.label"
        :style="{ left: '54px', top: '12px', width: '204px' }"
        spellcheck="false"
        placeholder="<空> 建议少于18个字符"
        :disabled="currentClass.settingMode === 1"
      />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-item"
        x="4px"
        y="36px"
        w="260px"
        :h="classBoxH + 'px'"
        :list="currentClass.itemList"
        :emptyItem="dataClassTemplate.itemList[0]"
        :max="10000"
        :active="currentItemIndex"
        @onclick="handelSelectItem"
      />
      <button
        :style="{ left: '194px', top: classBoxH + 44 + 'px', width: '72px', height: '24px' }"
        @click="handleChangeLimit('Item')"
      >
        更改上限
      </button>
      <Label x="8px" :y="classBoxH + 54 + 'px'">备注</Label>
      <textarea
        v-model="currentItem.note"
        :style="{ left: '4px', top: classBoxH + 72 + 'px', width: '258px', height: '170px' }"
        spellcheck="false"
        placeholder="<空>"
      ></textarea>
    </Box>
    <!-- 属性列表 -->
    <Box v-show="currentMode === 1" x="280px" w="272px" :h="classBoxH + 244 + 'px'" label="数据属性">
      <Label x="8px" y="14px">名称</Label>
      <input
        v-model="currentAttr.label"
        :style="{ left: '54px', top: '12px', width: '204px' }"
        spellcheck="false"
        placeholder="<空> 建议少于18个字符"
      />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-item"
        x="4px"
        y="36px"
        w="260px"
        :h="classBoxH + 'px'"
        :list="currentClass.attr"
        :emptyItem="dataClassTemplate.attr[0]"
        :max="100"
        :active="currentAttrIndex"
        @onclick="handelSelectAttr"
      />
      <button
        :style="{ left: '194px', top: classBoxH + 44 + 'px', width: '72px', height: '24px' }"
        @click="handleChangeLimit('Attr')"
      >
        更改上限
      </button>
      <Label x="8px" :y="classBoxH + 54 + 'px'">备注</Label>
      <textarea
        v-model="currentAttr.note"
        :style="{ left: '4px', top: classBoxH + 72 + 'px', width: '258px', height: '170px' }"
        spellcheck="false"
        placeholder="<空>"
      ></textarea>
    </Box>
    <!-- 导航 -->
    <Box x="556px" w="720px" h="48px">
      <button
        :style="{ left: '4px', top: '4px', width: '60px', height: '48px' }"
        :class="{ active: currentMode === 0 }"
        @click="handleChangeToEditMode"
      >
        编辑<br />模式
      </button>
      <button
        :style="{ left: '64px', top: '4px', width: '60px', height: '48px' }"
        :class="{ active: currentMode === 1 }"
        @click="handleChangeToDefineMode"
      >
        定义<br />模式
      </button>

      <Label v-show="currentMode === 1" :x="140 + 'px'" y="10px">数据项命名方式</Label>
      <select
        v-show="currentMode === 1"
        v-model="currentClass.settingMode"
        :style="{ left: 228 + 'px', top: '8px', width: '90px', height: '18px' }"
      >
        <option :value="0">手动设置</option>
        <option :value="1">关联类型</option>
      </select>

      <input
        v-show="currentMode === 1 && currentClass.settingMode === 1"
        v-model="currentClass.relationClass"
        :style="{ left: '318px', top: '8px', width: '40px' }"
        type="number"
        :min="0"
        :max="dataList.length - 1"
        step="1"
        @mousewheel="handleInputNumberWheel"
      />
      <Label v-show="currentMode === 1 && currentClass.settingMode === 1" x="134px" y="32px" w="240px">
        {{ dataList[currentClass.relationClass] ? '【' + getLabel(dataList[currentClass.relationClass].label) + '】' : '' }}
      </Label>
    </Box>
    <!-- 面板 -->
    <Box v-if="currentMode === 0" x="556px" y="60px" w="720px" :h="classBoxH + 184 + 'px'"> </Box>
    <Box v-if="currentMode === 1" x="556px" y="60px" w="720px" :h="classBoxH + 184 + 'px'">
      <Label x="10px" y="10px" w="110px" textAlign="right">属性设置方式</Label>
      <select v-model="currentAttr.type" :style="{ left: '130px', top: '8px', width: '150px' }">
        <option :value="0">数值</option>
        <option :value="1">字符串</option>
        <option :value="2">开关</option>
        <option :value="3">资源路径选择</option>
        <option :value="4">数据项选择</option>
        <option :value="5">自定义选项</option>
      </select>
      <!-- 数值 -->
      <Label v-show="currentAttr.type === 0" x="10px" y="30px" w="110px" textAlign="right">默认数值</Label>
      <input
        v-show="currentAttr.type === 0"
        v-model="currentAttr.defaultValue"
        :style="{ left: '130px', top: '28px', width: '142px' }"
        type="number"
        @mousewheel="handleInputNumberWheel"
      />
      <!-- 字符串 -->
      <Label v-show="currentAttr.type === 1" x="10px" y="30px" w="110px" textAlign="right">默认字符串</Label>
      <input
        v-show="currentAttr.type === 1"
        v-model="currentAttr.defaultValue"
        :style="{ left: '130px', top: '28px', width: '142px' }"
        spellcheck="false"
      />
      <!-- 开关 -->
      <Label v-show="currentAttr.type === 2" x="10px" y="30px" w="110px" textAlign="right">默认开关状态</Label>
      <select
        v-show="currentAttr.type === 2"
        v-model="currentAttr.defaultValue"
        :style="{ left: '130px', top: '28px', width: '150px' }"
      >
        <option :value="0">关闭</option>
        <option :value="1">打开</option>
      </select>
      <!-- 资源路径 -->
      <Label v-show="currentAttr.type === 3" x="10px" y="30px" w="110px" textAlign="right">指定目录</Label>
      <Label v-show="currentAttr.type === 3" x="10px" y="50px" w="110px" textAlign="right">默认资源路径</Label>
      <!-- 选择数据项 -->
      <Label v-show="currentAttr.type === 4" x="10px" y="30px" w="110px" textAlign="right">指定范围(数据类)</Label>
      <select
        v-show="currentAttr.type === 4"
        v-model="currentAttr.quoteClass"
        :style="{ left: '130px', top: '28px', width: '150px' }"
      >
        <option v-for="(item, index) in dataList" :key="'define-quote-class' + index" :value="index">
          {{ index + ' | ' + getLabel(item.label) }}
        </option>
      </select>
      <Label v-show="currentAttr.type === 4" x="10px" y="50px" w="110px" textAlign="right">默认选项</Label>
      <select
        v-show="currentAttr.type === 4"
        v-model="currentAttr.defaultValue"
        :style="{ left: '130px', top: '48px', width: '150px' }"
      >
        <option
          v-for="(item, index) in dataList[currentAttr.quoteClass].itemList"
          :key="'define-quote-item' + index"
          :value="index"
        >
          {{ index + ' | ' + getLabel(item.label) }}
        </option>
      </select>
      <!-- 自定义选项 -->
      <Label v-show="currentAttr.type === 5" x="10px" y="30px" w="110px" textAlign="right">选项名称</Label>
      <input
        v-show="currentAttr.type === 5"
        v-model="currentAttr.options[currentDefineOptIndex]"
        :style="{ left: '130px', top: '28px', width: '142px' }"
        spellcheck="false"
      />
      <Label v-show="currentAttr.type === 5" x="10px" y="50px" w="110px" textAlign="right">选项列表</Label>
      <SelectionList
        v-show="currentAttr.type === 5"
        name="define-custom-option"
        x="130px"
        y="48px"
        w="146px"
        h="132px"
        :list="currentAttr.options"
        :active="currentDefineOptIndex"
        @onclick="handelSelectDefineOpt"
      />
      <Label v-show="currentAttr.type === 5" x="10px" y="192px" w="110px" textAlign="right">选项操作</Label>
      <button
        style="left: 130px; top: 188px; width: 36px; height: 20px"
        :disabled="currentDefineOptIndex <= 0"
        @click="HandleOptMoveUp"
      >
        上移
      </button>
      <button
        style="left: 168px; top: 188px; width: 36px; height: 20px"
        :disabled="currentDefineOptIndex >= currentAttr.options.length - 1"
        @click="HandleOptMoveDown"
      >
        下移
      </button>
      <button
        style="left: 206px; top: 188px; width: 36px; height: 20px"
        :disabled="currentAttr.options.length == 20"
        @click="HandleOptInsert"
      >
        插入
      </button>
      <button
        style="left: 244px; top: 188px; width: 36px; height: 20px"
        :disabled="currentAttr.options.length > 0"
        @click="HandleOptRemove"
      >
        移除
      </button>
    </Box>
  </div>
</template>

<script>
import settings from '@/settings'
import Box from '@/components/Box.vue'
import SelectionList from '@/components/SelectionList.vue'
import Label from '@/components/Label.vue'

export default {
  name: 'Database',
  components: { Box, SelectionList, Label },
  props: {
    currentDB: {
      type: String,
      required: true,
    },
    innerH: {
      type: Number,
      required: true,
    },
    innerW: {
      type: Number,
      required: true,
    },
  },
  data() {
    return {
      currentClassIndex: 0,
      currentItemIndex: 0,
      currentAttrIndex: 0,
      currentDefineOptIndex: 0,
      currentMode: 1,
      dataClassTemplate: null,
      dataList: [
        {
          label: '一二三四五',
          note: '',
          settingMode: 0,
          relationClass: 0,
          attr: [
            { label: 'a', note: '', type: 5, defaultValue: null, constraintDir: '', quoteClass: 0, options: ['aa', 'bb'] },
            { label: 'b', note: '', type: 0, defaultValue: null, constraintDir: '', quoteClass: 0, options: [''] },
          ],
          itemList: [{ label: '一', note: '', value: [null] }],
        },
        {
          label: '六七八九十',
          note: '',
          settingMode: 0,
          relationClass: 0,
          attr: [
            { label: 'A', note: '', type: 0, defaultValue: null, constraintDir: '', quoteClass: 0, options: [''] },
            { label: 'B', note: '', type: 0, defaultValue: null, constraintDir: '', quoteClass: 0, options: [''] },
          ],
          itemList: [{ label: '1', note: '', value: [null] }],
        },
      ],
    }
  },
  computed: {
    currentAttr() {
      return this.dataList[this.currentClassIndex].attr[this.currentAttrIndex]
    },
    currentClass() {
      return this.dataList[this.currentClassIndex]
    },
    currentItem() {
      return this.dataList[this.currentClassIndex].itemList[this.currentItemIndex]
    },
    classBoxH() {
      return this.innerH - 440
    },
  },
  mounted() {
    // const { locale } = useI18n()
    // locale.value = 'en_US'
    this.loadData()
    this.dataClassTemplate = settings.dataClassTemplate
  },
  beforeDestroy() {},
  methods: {
    handleInputNumberWheel(e) {
      // INFO 好像啥也不用干
    },
    handelInputNumberChange(e, min = -Infinity, max = Infinity) {
      // XXX 需要改进
      if (e.target.value > max) {
        e.target.value = max
      }
      if (e.target.value < min) {
        e.target.value = min
      }
    },
    HandleOptMoveUp() {
      const index = this.currentDefineOptIndex
      const temp = this.currentAttr.options[index]
      if (index > 0) {
        this.currentAttr.options.splice(index, 1)
        this.currentAttr.options.splice(index - 1, 0, temp)
        this.currentDefineOptIndex = index - 1
      }
    },
    HandleOptMoveDown() {
      const index = this.currentDefineOptIndex
      const temp = this.currentAttr.options[index]
      if (index < this.currentAttr.options.length - 1) {
        this.currentAttr.options.splice(index, 1)
        this.currentAttr.options.splice(index + 1, 0, temp)
        this.currentDefineOptIndex = index + 1
      }
    },
    HandleOptInsert() {
      const index = this.currentDefineOptIndex
      this.currentAttr.options.splice(index + 1, 0, '')
      this.currentDefineOptIndex = index + 1
    },
    HandleOptRemove() {
      const index = this.currentDefineOptIndex
      this.currentAttr.options.splice(index, 1)
      if (index > 0 && index === this.currentAttr.options.length) {
        this.currentDefineOptIndex = index - 1
      }
    },
    handelSelectDefineOpt(index) {
      this.currentDefineOptIndex = index
    },
    getLabel(label, lenght = 18) {
      let str = label
      let canvas = document.createElement('canvas')
      let context = canvas.getContext('2d')
      context.font = '12px 宋体'
      let strWidth = context.measureText(str).width
      canvas = null
      context = null
      if (strWidth > 12 * (lenght - 1)) {
        return str.slice(0, lenght - 2) + '...'
      } else {
        return str
      }
    },
    handleChangeToEditMode() {
      this.currentMode = 0
    },
    handleChangeToDefineMode() {
      this.currentMode = 1
    },
    handleChangeLimit(type) {
      console.log(type)
    },
    handelSelectClass(index) {
      this.currentClassIndex = index
    },
    handelSelectItem(index) {
      this.currentItemIndex = index
    },
    handelSelectAttr(index) {
      this.currentAttrIndex = index
    },
    loadData() {
      // if (this.currentDB ==='GameDB') {
      // } else if (this.currentDB === 'UserDB') {
      // } else if (this.currentDB === 'SysDB') {
      // }
    },
    saveData() {
      // if (this.currentDB === 'GameDB') {
      // } else if (this.currentDB === 'UserDB') {
      // } else if (this.currentDB === 'SysDB') {
      // }
    },
  },
}
</script>

<style lang="scss" scoped></style>
