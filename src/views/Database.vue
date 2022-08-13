<template>
  <div>
    <!-- 类列表 -->
    <Box x="2px" :w="classBoxW + 'px'" :h="classBoxH + 244 + 'px'" label="数据类">
      <label style="left: 8px; top: 14px">名称</label>
      <input
        v-model="currentClass.label"
        style="left: 52px; top: 14px; width: 228px"
        spellcheck="false"
        :title="'建议少于15个全角字符'"
      />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-class"
        :styleList="{ left: '4px', top: '36px', width: classBoxW - 12 + 'px', height: classBoxH - 36 + 'px' }"
        :list="dataList"
        :max="maxClass"
        :active="currentClassIndex"
        @onclick="onClick"
        @dblclick="onDblClick"
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
        @moveUp="onMoveUp"
        @moveDown="onMoveDown"
      />
      <button
        :style="{ left: '4px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="剪切-选中条目后 Ctrl + x"
        @click="onCut('data-class')"
      >
        剪切
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="复制-选中条目后 Ctrl + c"
        @click="onCopy('data-class')"
      >
        复制
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="粘贴-选中条目后 Ctrl + v"
        @click="onPaste('data-class')"
      >
        粘贴
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="清空-选中条目后 Delete"
        @click="onClear('data-class')"
      >
        清空
      </button>
      <button
        :style="{ left: '4px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="上移-选中条目后 Ctrl + ↑"
        @click="onMoveUp(currentClassIndex, 'data-class')"
      >
        上移
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="下移-选中条目后 Ctrl + ↓"
        @click="onMoveDown(currentClassIndex, 'data-class')"
      >
        下移
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="插入-选中条目后 Insert"
        @click="onInsert(currentClassIndex, 'data-class')"
      >
        插入
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="删除-选中条目后 Ctrl + Delete"
        @click="onDel(currentClassIndex, 'data-class')"
      >
        删除
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">注释</label>
      <textarea
        v-model="currentClass.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        :title="'这里可以写一些注释'"
      ></textarea>
    </Box>
    <!-- 项列表 -->
    <Box v-show="currentMode === 0" :x="classBoxW + 6 + 'px'" :w="classBoxW + 'px'" :h="classBoxH + 244 + 'px'" label="数据项">
      <label :style="{ left: '8px', top: '14px' }">名称</label>
      <input
        v-model="currentItem.label"
        style="left: 52px; top: 14px; width: 228px"
        spellcheck="false"
        :title="'建议少于15个全角字符'"
        :disabled="currentClass.settingMode === 1"
      />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-item"
        :styleList="{ left: '4px', top: '36px', width: classBoxW - 12 + 'px', height: classBoxH - 36 + 'px' }"
        :list="currentClass.itemList"
        :max="maxItem"
        :active="currentItemIndex"
        @onclick="onClick"
        @dblclick="onDblClick"
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
        @moveUp="onMoveUp"
        @moveDown="onMoveDown"
      />
      <button
        :style="{ left: '4px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="剪切-选中条目后 Ctrl + x"
        @click="onCut('data-item')"
      >
        剪切
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="复制-选中条目后 Ctrl + c"
        @click="onCopy('data-item')"
      >
        复制
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="粘贴-选中条目后 Ctrl + v"
        @click="onPaste('data-item')"
      >
        粘贴
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="清空-选中条目后 Delete"
        @click="onClear('data-item')"
      >
        清空
      </button>
      <button
        :style="{ left: '4px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="上移-选中条目后 Ctrl + ↑"
        @click="onMoveUp(currentItemIndex, 'data-item')"
      >
        上移
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="下移-选中条目后 Ctrl + ↓"
        @click="onMoveDown(currentItemIndex, 'data-item')"
      >
        下移
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="插入-选中条目后 Insert"
        @click="onInsert(currentItemIndex, 'data-item')"
      >
        插入
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="删除-选中条目后 Ctrl + Delete"
        @click="onDel(currentItemIndex, 'data-item')"
      >
        删除
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">注释</label>
      <textarea
        v-model="currentItem.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        :title="'这里可以写一些注释'"
      ></textarea>
    </Box>
    <!-- 属性列表 -->
    <Box v-show="currentMode === 1" :x="classBoxW + 6 + 'px'" :w="classBoxW + 'px'" :h="classBoxH + 244 + 'px'" label="数据属性">
      <label style="left: 8px; top: 14px">名称</label>
      <input
        v-model="currentAttr.label"
        style="left: 52px; top: 14px; width: 228px"
        spellcheck="false"
        :title="'建议少于15个全角字符'"
      />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-attr"
        :styleList="{ left: '4px', top: '36px', width: classBoxW - 12 + 'px', height: classBoxH - 36 + 'px' }"
        :list="currentClass.attr"
        :max="maxAttr"
        :active="currentAttrIndex"
        @onclick="onClick"
        @dblclick="onDblClick"
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
        @moveUp="onMoveUp"
        @moveDown="onMoveDown"
      />
      <button
        :style="{ left: '4px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="剪切-选中条目后 Ctrl + x"
        @click="onCut(0, 'data-attr')"
      >
        剪切
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="复制-选中条目后 Ctrl + c"
        @click="onCopy(0, 'data-attr')"
      >
        复制
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="粘贴-选中条目后 Ctrl + v"
        @click="onPaste(0, 'data-attr')"
      >
        粘贴
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="清空-选中条目后 Delete"
        @click="onClear(0, 'data-attr')"
      >
        清空
      </button>
      <button
        :style="{ left: '4px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="上移-选中条目后 Ctrl + ↑"
        @click="onMoveUp(currentAttrIndex, 'data-attr')"
      >
        上移
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="下移-选中条目后 Ctrl + ↓"
        @click="onMoveDown(currentAttrIndex, 'data-attr')"
      >
        下移
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="插入-选中条目后 Insert"
        @click="onInsert(currentAttrIndex, 'data-attr')"
      >
        插入
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="删除-选中条目后 Ctrl + Delete"
        @click="onDel(currentAttrIndex, 'data-attr')"
      >
        删除
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">注释</label>
      <textarea
        v-model="currentAttr.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        :title="'这里可以写一些注释'"
      ></textarea>
    </Box>
    <!-- 导航 -->
    <Box :x="2 * classBoxW + 10 + 'px'" :w="editBoxX + 'px'" h="48px">
      <button
        style="left: 4px; top: 4px; width: 60px; height: 48px"
        :class="{ active: currentMode === 0 }"
        @click="handleChangeToEditMode"
      >
        编辑<br />模式
      </button>
      <button
        style="left: 64px; top: 4px; width: 60px; height: 48px"
        :class="{ active: currentMode === 1 }"
        @click="handleChangeToDefineMode"
      >
        定义<br />模式
      </button>

      <label v-show="currentMode === 1" style="left: 140px; top: 6px">数据项命名方式</label>
      <select v-show="currentMode === 1" v-model="currentClass.settingMode" style="left: 244px; top: 6px; width: 90px">
        <option :value="0">手动设置</option>
        <option :value="1">关联类型</option>
      </select>

      <input
        v-show="currentMode === 1 && currentClass.settingMode === 1"
        v-model="currentClass.relationClass"
        style="left: 334px; top: 6px; width: 46px"
        type="number"
        :min="0"
        :max="dataList.length - 1"
        step="1"
        @mousewheel="handleInputNumberWheel"
      />
      <label v-show="currentMode === 1 && currentClass.settingMode === 1" style="left: 140px; top: 32px; width: 240px">
        {{ dataList[currentClass.relationClass] ? '【' + getlabel(dataList[currentClass.relationClass].label) + '】' : '' }}
      </label>
    </Box>
    <!-- 数据编辑 -->
    <Box v-if="currentMode === 0" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxX + 'px'" :h="classBoxH + 184 + 'px'"> </Box>
    <!-- 属性定义 -->
    <Box v-if="currentMode === 1" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxX + 'px'" :h="classBoxH + 184 + 'px'">
      <label style="left: 10px; top: 10px; width: 110px; text-align: right">属性设置方式</label>
      <select v-model="currentAttr.type" style="left: 130px; top: 8px; width: 150px" @change="handleChangeAttrType">
        <option :value="0">数值</option>
        <option :value="1">字符串</option>
        <option :value="2">开关</option>
        <option :value="3">资源路径选择</option>
        <option :value="4">数据项选择</option>
        <option :value="5">自定义选项</option>
      </select>
      <!-- 数值 -->
      <label v-show="currentAttr.type === 0" style="left: 10px; top: 30px; width: 110px; text-align: right"> 默认数值 </label>
      <input
        v-show="currentAttr.type === 0"
        v-model="currentAttr.defaultValue"
        style="left: 130px; top: 28px; width: 146px"
        type="number"
        @mousewheel="handleInputNumberWheel"
      />
      <!-- 字符串 -->
      <label v-show="currentAttr.type === 1" style="left: 10px; top: 30px; width: 110px; text-align: right"> 默认字符串 </label>
      <input
        v-show="currentAttr.type === 1"
        v-model="currentAttr.defaultValue"
        style="left: 130px; top: 28px; width: 146px"
        spellcheck="false"
      />
      <!-- 开关 -->
      <label v-show="currentAttr.type === 2" style="left: 10px; top: 30px; width: 110px; text-align: right"> 默认开关状态 </label>
      <select v-show="currentAttr.type === 2" v-model="currentAttr.defaultValue" style="left: 130px; top: 28px; width: 150px">
        <option :value="0">关闭</option>
        <option :value="1">打开</option>
      </select>
      <!-- 资源路径 -->
      <label v-show="currentAttr.type === 3" style="left: 10px; top: 30px; width: 110px; text-align: right"> 指定目录 </label>
      <label v-show="currentAttr.type === 3" style="left: 10px; top: 50px; width: 110px; text-align: right"> 默认资源路径 </label>
      <!-- 选择数据项 -->
      <label v-show="currentAttr.type === 4" style="left: 10px; top: 30px; width: 110px; text-align: right">
        指定范围(数据类)
      </label>
      <select v-show="currentAttr.type === 4" v-model="currentAttr.quoteClass" style="left: 130px; top: 28px; width: 150px">
        <option v-for="(item, index) in dataList" :key="'define-quote-class' + index" :value="index">
          {{ index + ' | ' + getlabel(item.label) }}
        </option>
      </select>
      <label v-show="currentAttr.type === 4" style="left: 10px; top: 50px; width: 110px; text-align: right"> 默认选项 </label>
      <select v-show="currentAttr.type === 4" v-model="currentAttr.defaultValue" style="left: 130px; top: 48px; width: 150px">
        <option
          v-for="(item, index) in dataList[currentAttr.quoteClass].itemList"
          :key="'define-quote-item' + index"
          :value="index"
        >
          {{ index + ' | ' + getlabel(item.label) }}
        </option>
      </select>
      <!-- 自定义选项 -->
      <label v-show="currentAttr.type === 5" style="left: 10px; top: 30px; width: 110px; text-align: right"> 选项名称 </label>
      <input
        v-show="currentAttr.type === 5"
        v-model="currentDefineOpt"
        style="left: 130px; top: 28px; width: 146px"
        spellcheck="false"
      />
      <label v-show="currentAttr.type === 5" style="left: 10px; top: 50px; width: 110px; text-align: right"> 选项列表 </label>
      <SelectionList
        v-show="currentAttr.type === 5"
        name="data-attr-option"
        :styleList="{ left: '130px', top: '48px', width: '146px', height: '132px' }"
        :list="currentAttr.options"
        :active="currentDefineOptIndex"
        :max="maxAttrOption"
        @onclick="onClick"
        @dblclick="onDblClick"
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
        @moveUp="onMoveUp"
        @moveDown="onMoveDown"
      />
      <label v-show="currentAttr.type === 5" style="left: 10px; top: 192px; width: 110px; text-align: right"> 选项操作 </label>
      <button
        v-show="currentAttr.type === 5"
        style="left: 130px; top: 188px; width: 36px"
        :disabled="currentDefineOptIndex <= 0"
        @click="onMoveUp(currentDefineOptIndex, null, 'data-attr-option')"
      >
        上移
      </button>
      <button
        v-show="currentAttr.type === 5"
        style="left: 168px; top: 188px; width: 36px"
        :disabled="currentDefineOptIndex >= currentAttr.options.length - 1"
        @click="onMoveDown(currentDefineOptIndex, null, 'data-attr-option')"
      >
        下移
      </button>
      <button
        v-show="currentAttr.type === 5"
        style="left: 206px; top: 188px; width: 36px"
        :disabled="currentAttr.options.length === maxAttrOption"
        @click="onInsert(currentDefineOptIndex, null, 'data-attr-option')"
      >
        插入
      </button>
      <button
        v-show="currentAttr.type === 5"
        style="left: 244px; top: 188px; width: 36px"
        :disabled="currentAttr.options.length === 0"
        @click="onDel(currentDefineOptIndex, null, 'data-attr-option')"
      >
        删除
      </button>
    </Box>
  </div>
</template>

<script>
import settings from '@/settings'
import Box from '@/components/Box.vue'
import SelectionList from '@/components/SelectionList.vue'

export default {
  name: 'Database',
  components: { Box, SelectionList },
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
      maxClass: 0,
      maxItem: 0,
      maxAttr: 0,
      maxAttrOption: 0,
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
      tmpClass: null,
      tmpItem: null,
      tmpAttr: null,
      tmpOpt: null,
    }
  },
  computed: {
    currentClass: {
      get() {
        return this.dataList[this.currentClassIndex]
      },
      set(val) {
        this.dataList[this.currentClassIndex] = JSON.parse(JSON.stringify(val))
      },
    },
    currentItem: {
      get() {
        return this.currentClass.itemList[this.currentItemIndex]
      },
      set(val) {
        this.dataList[this.currentClassIndex].itemList[this.currentItemIndex] = JSON.parse(JSON.stringify(val))
      },
    },
    currentAttr: {
      get() {
        return this.currentClass.attr[this.currentAttrIndex]
      },
      set(val) {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex] = JSON.parse(JSON.stringify(val))
      },
    },
    currentDefineOpt: {
      get() {
        return this.currentAttr.options[this.currentDefineOptIndex]
      },
      set(val) {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].options[this.currentDefineOptIndex] = JSON.parse(
          JSON.stringify(val)
        )
      },
    },
    classBoxH() {
      return this.innerH - 313
    },
    classBoxW() {
      return 288
    },
    editBoxX() {
      return this.innerW - 590
    },
  },
  mounted() {
    // const { locale } = useI18n()
    // locale.value = 'en_US'
    this.loadData()
    this.maxClass = settings.MaxDataClassQuantity
    this.maxItem = settings.MaxDataItemQuantity
    this.maxAttr = settings.MaxDataAttrQuantity
    this.maxAttrOption = settings.MaxDataAttrOptionQuantity
    this.dataClassTemplate = settings.dataClassTemplate
  },
  beforeDestroy() {},
  methods: {
    handleInputNumberWheel(e) {
      // INFO 这里什么也不用做, 只是为了让数值输入框的滚轮事件能够触发
    },
    handleInputNumberChange(e, min = -Infinity, max = Infinity) {
      // XXX 判断数值限制，需要改进
      if (e.target.value > max) {
        e.target.value = max
      }
      if (e.target.value < min) {
        e.target.value = min
      }
    },

    handleChangeAttrType(e) {
      console.log(e.target.value)
    },
    handleChangeToEditMode() {
      this.currentMode = 0
    },
    handleChangeToDefineMode() {
      this.currentMode = 1
    },
    getlabel(label, lenght = 16) {
      let str = label
      let canvas = document.createElement('canvas')
      let context = canvas.getContext('2d')
      context.font = '14px 宋体'
      let strWidth = context.measureText(str).width
      canvas = null
      context = null
      if (strWidth > 14 * (lenght - 1)) {
        return str.slice(0, lenght - 2) + '...'
      } else {
        return str
      }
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
    onClick(index, name) {
      if (name === 'data-class') {
        this.currentClassIndex = index
      } else if (name === 'data-item') {
        this.currentItemIndex = index
      } else if (name === 'data-attr') {
        this.currentAttrIndex = index
      } else if (name === 'data-attr-option') {
        this.currentDefineOptIndex = index
      }
    },
    onDblClick(index, name) {
      if (name === 'data-class') {
      } else if (name === 'data-item') {
      } else if (name === 'data-attr') {
      } else if (name === 'data-attr-option') {
      }
    },
    onCut(index, name) {
      this.onCopy(index, name)
      this.onClear(index, name)
    },
    onCopy(index, name) {
      if (name === 'data-class') {
        this.tmpClass = this.currentClass
      } else if (name === 'data-item') {
        this.tmpItem = this.currentItem
      } else if (name === 'data-attr') {
        this.tmpAttr = this.currentAttr
      } else if (name === 'data-attr-option') {
        this.tmpOpt = this.currentDefineOpt
      }
    },
    onPaste(index, name) {
      if (name === 'data-class') {
        this.currentClass = this.tmpClass
      } else if (name === 'data-item') {
        this.currentItem = this.tmpItem
      } else if (name === 'data-attr') {
        this.currentAttr = this.tmpAttr
      } else if (name === 'data-attr-option') {
        this.currentDefineOpt = this.tmpDefineOpt
      }
    },
    onClear(index, name) {
      if (name === 'data-class') {
        this.currentClass = this.dataClassTemplate
      } else if (name === 'data-item') {
        this.currentItem = this.dataClassTemplate.itemList[0]
      } else if (name === 'data-attr') {
        this.currentAttr = this.dataClassTemplate.attr[0]
      } else if (name === 'data-attr-option') {
        this.currentDefineOpt = this.dataClassTemplate.attr[0].options[0]
      }
    },
    onDel(index, name) {
      if (name === 'data-class') {
        if (this.dataList.length > 1) {
          this.dataList.splice(index, 1)
          if (index > 0 && index === this.dataList.length) {
            this.currentClassIndex = index - 1
          }
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length > 1) {
          this.currentClass.itemList.splice(index, 1)
          if (index > 0 && index === this.currentClass.itemList.length) {
            this.currentItemIndex = index - 1
          }
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length > 1) {
          this.currentClass.attr.splice(index, 1)
          if (index > 0 && index === this.currentClass.attr.length) {
            this.currentAttrIndex = index - 1
          }
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length > 1) {
          this.currentAttr.options.splice(index, 1)
          if (index > 0 && index === this.currentAttr.options.length) {
            this.currentDefineOptIndex = index - 1
          }
        }
      }
    },
    onInsert(index, name) {
      if (name === 'data-class') {
        if (this.dataList.length < this.maxClass) {
          this.dataList.splice(index + 1, 0, this.dataClassTemplate)
          this.currentClassIndex = index + 1
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length < this.maxItem) {
          this.currentClass.itemList.splice(index + 1, 0, this.dataClassTemplate.itemList[0])
          this.currentItemIndex = index + 1
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length < this.maxAttr) {
          this.currentClass.attr.splice(index + 1, 0, this.dataClassTemplate.attr[0])
          this.currentAttrIndex = index + 1
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length < this.maxAttrOption) {
          this.currentAttr.options.splice(index + 1, 0, this.dataClassTemplate.attr[0].options[0])
          this.currentDefineOptIndex = index + 1
        }
      }
    },
    onMoveUp(index, name) {
      if (name === 'data-class') {
        const temp = this.currentClass
        this.dataList.splice(index, 1)
        this.dataList.splice(index - 1, 0, temp)
        this.currentClassIndex = index - 1
      } else if (name === 'data-item') {
        if (index > 0) {
          const temp = this.currentItem
          this.currentClass.itemList.splice(index, 1)
          this.currentClass.itemList.splice(index - 1, 0, temp)
          this.currentItemIndex = index - 1
        }
      } else if (name === 'data-attr') {
        if (index > 0) {
          const temp = this.currentAttr
          this.currentClass.attr.splice(index, 1)
          this.currentClass.attr.splice(index - 1, 0, temp)
          this.currentAttrIndex = index - 1
        }
      } else if (name === 'data-attr-option') {
        if (index > 0) {
          const temp = this.currentDefineOpt
          this.currentAttr.options.splice(index, 1)
          this.currentAttr.options.splice(index - 1, 0, temp)
          this.currentDefineOptIndex = index - 1
        }
      }
    },
    onMoveDown(index, name) {
      if (name === 'data-class') {
        const temp = this.currentClass
        if (index < this.dataList.length - 1) {
          this.dataList.splice(index, 1)
          this.dataList.splice(index + 1, 0, temp)
          this.currentClassIndex = index + 1
        }
      } else if (name === 'data-item') {
        const temp = this.currentItem
        if (index < this.currentClass.itemList.length - 1) {
          this.currentClass.itemList.splice(index, 1)
          this.currentClass.itemList.splice(index + 1, 0, temp)
          this.currentItemIndex = index + 1
        }
      } else if (name === 'data-attr') {
        const temp = this.currentAttr
        if (index < this.currentClass.attr.length - 1) {
          this.currentClass.attr.splice(index, 1)
          this.currentClass.attr.splice(index + 1, 0, temp)
          this.currentAttrIndex = index + 1
        }
      } else if (name === 'data-attr-option') {
        const temp = this.currentAttr.options[index]
        if (index < this.currentAttr.options.length - 1) {
          this.currentAttr.options.splice(index, 1)
          this.currentAttr.options.splice(index + 1, 0, temp)
          this.currentDefineOptIndex = index + 1
        }
      }
    },
    onSelectUp(index, name) {
      if (name === 'data-class') {
        if (this.currentClassIndex > 0) {
          this.currentClassIndex -= 1
        }
      } else if (name === 'data-item') {
        if (this.currentItemIndex > 0) {
          this.currentItemIndex -= 1
        }
      } else if (name === 'data-attr') {
        if (this.currentAttrIndex > 0) {
          this.currentAttrIndex -= 1
        }
      } else if (name === 'data-attr-option') {
        if (this.currentDefineOptIndex > 0) {
          this.currentDefineOptIndex -= 1
        }
      }
    },
    onSelectDown(index, name) {
      if (name === 'data-class') {
        if (this.currentClassIndex <= this.maxClass - 1) {
          this.currentClassIndex += 1
        }
      } else if (name === 'data-item') {
        if (this.currentItemIndex <= this.maxItem - 1) {
          this.currentItemIndex += 1
        }
      } else if (name === 'data-attr') {
        if (this.currentAttrIndex <= this.maxAttr - 1) {
          this.currentAttrIndex += 1
        }
      } else if (name === 'data-attr-option') {
        if (this.currentDefineOptIndex <= this.maxAttrOption - 1) {
          this.currentDefineOptIndex += 1
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped></style>
