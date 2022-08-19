<template>
  <div v-if="dataList !== null">
    <!-- 类列表 -->
    <Box x="2px" :w="classBoxW + 'px'" :h="classBoxH + 252 + 'px'" :label="$t('database.dataClass')">
      <label style="left: 8px; top: 14px">{{ $t('database.label') }}</label>
      <input
        v-model="currentClass.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        :title="$t('database.labelTips')"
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
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
        @moveUp="onMoveUp"
        @moveDown="onMoveDown"
      />
      <button
        :style="{ left: '4px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.cutTips')"
        @click="onCut(0, 'data-class')"
      >
        {{ $t('database.cut') }}
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.copyTips')"
        @click="onCopy(0, 'data-class')"
      >
        {{ $t('database.copy') }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.pasteTips')"
        @click="onPaste(0, 'data-class')"
      >
        {{ $t('database.paste') }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.clearTips')"
        @click="onClear(0, 'data-class')"
      >
        {{ $t('database.clear') }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        :title="$t('database.insertTips')"
        @click="onInsert(0, 'data-class')"
      >
        {{ $t('database.insert') }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        :title="$t('database.delTips')"
        @click="onDel(0, 'data-class')"
      >
        {{ $t('database.del') }}
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">{{ $t('database.note') }}</label>
      <textarea
        v-model="currentClass.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        :title="$t('database.noteTips')"
      ></textarea>
    </Box>
    <!-- 项列表 -->
    <Box
      v-if="currentMode === 0"
      :x="classBoxW + 6 + 'px'"
      :w="classBoxW + 'px'"
      :h="classBoxH + 252 + 'px'"
      :label="$t('database.dataItem')"
    >
      <label :style="{ left: '8px', top: '14px' }">{{ $t('database.label') }}</label>
      <input
        v-model="currentItem.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        :title="$t('database.labelTips')"
        :disabled="currentClass.namingMode === 1"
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
        :title="$t('database.cutTips')"
        @click="onCut(0, 'data-item')"
      >
        {{ $t('database.cut') }}
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.copyTips')"
        @click="onCopy(0, 'data-item')"
      >
        {{ $t('database.copy') }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.pasteTips')"
        @click="onPaste(0, 'data-item')"
      >
        {{ $t('database.paste') }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.clearTips')"
        @click="onClear(0, 'data-item')"
      >
        {{ $t('database.clear') }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        :title="$t('database.insertTips')"
        @click="onInsert(0, 'data-item')"
      >
        {{ $t('database.insert') }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        :title="$t('database.delTips')"
        @click="onDel(0, 'data-item')"
      >
        {{ $t('database.del') }}
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">{{ $t('database.note') }}</label>
      <textarea
        v-model="currentItem.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        :title="$t('database.noteTips')"
      ></textarea>
    </Box>
    <!-- 属性列表 -->
    <Box
      v-if="currentMode === 1"
      :x="classBoxW + 6 + 'px'"
      :w="classBoxW + 'px'"
      :h="classBoxH + 252 + 'px'"
      :label="$t('database.dataAttr')"
    >
      <label style="left: 8px; top: 14px">{{ $t('database.label') }}</label>
      <input
        v-model="currentAttr.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        :title="$t('database.labelTips')"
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
        :title="$t('database.cutTips')"
        @click="onCut(0, 'data-attr')"
      >
        {{ $t('database.cut') }}
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.copyTips')"
        @click="onCopy(0, 'data-attr')"
      >
        {{ $t('database.copy') }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.pasteTips')"
        @click="onPaste(0, 'data-attr')"
      >
        {{ $t('database.paste') }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        :title="$t('database.clearTips')"
        @click="onClear(0, 'data-attr')"
      >
        {{ $t('database.clear') }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        :title="$t('database.insertTips')"
        @click="onInsert(0, 'data-attr')"
      >
        {{ $t('database.insert') }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        :title="$t('database.delTips')"
        @click="onDel(0, 'data-attr')"
      >
        {{ $t('database.del') }}
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">{{ $t('database.note') }}</label>
      <textarea
        v-model="currentAttr.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        :title="$t('database.noteTips')"
      ></textarea>
    </Box>
    <!-- 工具 -->
    <Box :x="2 * classBoxW + 10 + 'px'" :w="editBoxX + 'px'" h="56px">
      <button
        style="left: 4px; top: 4px; width: 48px; height: 48px"
        :class="{ active: currentMode === 0 }"
        @click="handleChangeToEditMode"
      >
        {{ $t('database.editMode') }}
      </button>
      <button
        style="left: 52px; top: 4px; width: 48px; height: 48px"
        :class="{ active: currentMode === 1 }"
        @click="handleChangeToDefineMode"
      >
        {{ $t('database.defineMode') }}
      </button>

      <!-- // TODO 需要自动刷新数据项 -->
      <label v-show="currentMode === 0" style="left: 130px; top: 12px">{{ $t('database.namingMode') }}</label>
      <select v-show="currentMode === 0" v-model="currentClass.namingMode" style="left: 210px; top: 6px; width: 90px">
        <option :value="0">{{ $t('database.namingModeManual') }}</option>
        <option :value="1">{{ $t('database.namingModeCopyClass') }}</option>
      </select>
      <select
        v-show="currentMode === 0 && currentClass.namingMode === 1"
        v-model="currentClass.copyClass"
        style="left: 300px; top: 6px; width: 154px"
      >
        <option v-for="(dataClass, index) in dataList" :value="index" :key="'edit-copy-itemName' + index">
          {{ index + ' ' + getlabel(dataClass.label) }}
        </option>
      </select>
      <button
        v-show="currentMode === 0 && currentClass.namingMode === 1"
        style="left: 460px; top: 7px; width: 70px"
        :title="$t('database.refreshItemNameTips')"
        @click="handleRefreshItemName"
      >
        {{ $t('database.refreshItemName') }}
      </button>
      <button
        :style="{ left: editBoxX - 76 + 'px', top: '7px', width: '70px' }"
        :title="$t('database.tmpSaveTips')"
        @click="saveData"
      >
        {{ $t('database.tmpSave') }}
      </button>
    </Box>
    <!-- 数据编辑 -->
    <Box v-if="currentMode === 0" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxX + 'px'" :h="classBoxH + 192 + 'px'">
      <div
        :style="{
          left: 350 + 'px',
          height: classBoxH + 192 + 'px',
          width: '1px',
          'background-color': 'var(--color-box-border)',
          position: 'absolute',
        }"
      ></div>
      <label
        v-for="(attr, index) in attrEditList"
        :style="{
          left: getEditInputX(index) + 'px',
          top: getEditInputY(index) + 'px',
          width: '160px',
          'text-align': 'left',
          'white-space': 'nowrap',
        }"
        :title="attr.note"
      >
        {{ getlabel(attr.label, 12) }}
      </label>
      <div
        v-for="(value, index) in valueEditList"
        :style="{
          left: getEditInputX(index) + 166 + 'px',
          top: getEditInputY(index) - 6 + 'px',
          position: 'absolute',
        }"
      >
        <input
          v-if="getAttrType(index, 1)"
          v-model="currentItem.value[index]"
          style="text-align: center; width: 150px"
          type="number"
          @mousewheel="handleInputNumberWheel"
        />
        <textarea
          v-if="getAttrType(index, 2)"
          v-model="currentItem.value[index]"
          style="text-align: left; width: 150px; height: 20px"
          rows="1"
          spellcheck="false"
          @focus="handelFocusTextarea"
          @blur="handelBlurEditTextarea"
        >
        </textarea>

        <select v-if="getAttrType(index, 3)" v-model="currentItem.value[index]" style="text-align: left; width: 150px">
          <option :value="0">{{ $t('database.close') }}</option>
          <option :value="1">{{ $t('database.open') }}</option>
        </select>

        <select v-if="getAttrType(index, 5)" v-model="currentItem.value[index]" style="text-align: left; width: 154px">
          <option v-for="(item, index2) in getQuoteItemList(index)" :key="'edit-quote-item' + index2" :value="index2">
            {{ index2 + ' ' + getlabel(item.label) }}
          </option>
        </select>

        <select v-if="getAttrType(index, 6)" v-model="currentItem.value[index]" style="text-align: left; width: 154px">
          <option v-for="(option, index2) in getCustomOptionList(index)" :key="'edit-custom-option' + index2" :value="index2">
            {{ index2 + ' ' + getlabel(option) }}
          </option>
        </select>
      </div>
    </Box>
    <!-- 属性定义 -->
    <Box v-if="currentMode === 1" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxX + 'px'" :h="classBoxH + 192 + 'px'">
      <label style="left: 10px; top: 16px; width: 160px; text-align: right">{{ $t('database.attrType') }}</label>
      <select v-model="currentAttr.type" style="left: 180px; top: 10px; width: 150px" @change="handleChangeAttrType">
        <option :value="0">{{ $t('database.disable') }}</option>
        <option :value="1">{{ $t('database.number') }}</option>
        <option :value="2">{{ $t('database.string') }}</option>
        <option :value="3">{{ $t('database.bool') }}</option>
        <option :value="4">{{ $t('database.assets') }}</option>
        <option :value="5">{{ $t('database.items') }}</option>
        <option :value="6">{{ $t('database.custom') }}</option>
      </select>
      <!-- 数值 -->
      <label v-show="currentAttr.type === 1" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.initNumber') }}
      </label>
      <input
        v-show="currentAttr.type === 1"
        v-model="currentAttr.defaultValue"
        style="left: 180px; top: 40px; width: 146px"
        type="number"
        @mousewheel="handleInputNumberWheel"
      />
      <!-- 字符串 -->
      <label v-show="currentAttr.type === 2" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.initString') }}
      </label>
      <textarea
        v-show="currentAttr.type === 2"
        v-model="currentAttr.defaultValue"
        style="left: 180px; top: 40px; width: 300px; height: 150px"
        spellcheck="false"
        @focus="handelFocusTextarea"
        @blur="handelBlurDefineTextarea"
      ></textarea>
      <!-- 开关 -->
      <label v-show="currentAttr.type === 3" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.initBool') }}
      </label>
      <select v-show="currentAttr.type === 3" v-model="currentAttr.defaultValue" style="left: 180px; top: 40px; width: 150px">
        <option :value="0">{{ $t('database.close') }}</option>
        <option :value="1">{{ $t('database.open') }}</option>
      </select>
      <!-- 资源路径 -->
      <label v-show="currentAttr.type === 4" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.constraintDir') }}
      </label>
      <!-- 选择数据项 -->
      <label v-show="currentAttr.type === 5" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.quoteClass') }}
      </label>
      <select v-show="currentAttr.type === 5" v-model="currentAttr.quoteClass" style="left: 180px; top: 40px; width: 150px">
        <option v-for="(item, index) in dataList" :key="'define-quote-class' + index" :value="index">
          {{ index + ' ' + getlabel(item.label) }}
        </option>
      </select>
      <label v-show="currentAttr.type === 5" style="left: 10px; top: 76px; width: 160px; text-align: right">
        {{ $t('database.initItem') }}</label
      >
      <select v-show="currentAttr.type === 5" v-model="currentAttr.defaultValue" style="left: 180px; top: 70px; width: 150px">
        <option
          v-for="(item, index) in dataList[currentAttr.quoteClass].itemList"
          :key="'define-quote-item' + index"
          :value="index"
        >
          {{ index + ' ' + getlabel(item.label) }}
        </option>
      </select>
      <!-- 自定义选项 -->
      <label v-show="currentAttr.type === 6" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.optionLabel') }}
      </label>
      <input
        v-show="currentAttr.type === 6"
        v-model="currentDefineOpt"
        style="left: 180px; top: 40px; width: 146px"
        spellcheck="false"
        :placeholder="$t('database.optionLabelTips')"
      />
      <label v-show="currentAttr.type === 6" style="left: 10px; top: 76px; width: 160px; text-align: right">
        {{ $t('database.optionList') }}
      </label>
      <SelectionList
        v-show="currentAttr.type === 6"
        name="data-attr-option"
        :styleList="{ left: '180px', top: '70px', width: '146px', height: '132px' }"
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
      <label v-show="currentAttr.type === 6" style="left: 10px; top: 218px; width: 160px; text-align: right">
        {{ $t('database.optionLabelctl') }}
      </label>
      <button
        v-show="currentAttr.type === 6"
        style="left: 182px; top: 214px; width: 70px"
        :disabled="currentAttr.options.length === maxAttrOption"
        :title="$t('database.insertTips')"
        @click="onInsert(0, 'data-attr-option')"
      >
        {{ $t('database.insert') }}
      </button>
      <button
        v-show="currentAttr.type === 6"
        style="left: 258px; top: 214px; width: 70px"
        :disabled="currentAttr.options.length === 0"
        :title="$t('database.delTips')"
        @click="onDel(0, 'data-attr-option')"
      >
        {{ $t('database.del') }}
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
      default() {
        return null
      },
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
      currentMode: 0,
      dataClassTemplate: null,
      tmpClass: null,
      tmpItem: null,
      tmpAttr: null,
      tmpOpt: null,
      dataList: null,
      editAttrPage: 1,
    }
  },
  computed: {
    attrEditList() {
      return this.currentClass.attr.filter((attr, index) => {
        return attr.label.replace(/(^\s*)|(\s*$)/g, '') !== ''
      })
    },
    valueEditList() {
      return this.currentItem.value.filter((val, index) => {
        const attr = this.currentClass.attr[index]
        return attr.type !== 0 && attr.label.replace(/(^\s*)|(\s*$)/g, '') !== ''
      })
    },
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
    init() {
      this.currentClassIndex = 0
      this.currentItemIndex = 0
      this.currentAttrIndex = 0
      this.currentDefineOptIndex = 0
      this.editAttrPage = 1
      this.tmpClass = null
      this.tmpItem = null
      this.tmpAttr = null
      this.tmpOpt = null
    },
    handleInputNumberWheel(e) {
      // INFO 这里什么也不用做, 只是为了让数值输入框的滚轮事件能够触发
    },
    handleInputNumberChange(e, min = -Infinity, max = Infinity) {
      // TODO 判断数值限制
    },

    handleChangeAttrType(e) {
      // TODO 转换值类型
      console.log(e.target.value)
    },
    handleChangeToEditMode() {
      this.currentMode = 0
    },
    handleChangeToDefineMode() {
      this.currentMode = 1
    },
    handleRefreshItemName() {
      const itemList = this.dataList[this.currentClass.copyClass].itemList
      for (let i = 0; i < this.currentClass.itemList.length; i++) {
        this.currentClass.itemList[i].label = itemList[i] ? itemList[i].label : ''
      }
    },
    handelFocusTextarea(e) {
      e.target.style.resize = 'both'
      e.target.style.zIndex = 999
    },
    handelBlurEditTextarea(e) {
      e.target.style.resize = 'none'
      e.target.style.width = '150px'
      e.target.style.height = '20px'
      e.target.style.zIndex = 'auto'
    },
    handelBlurDefineTextarea(e) {
      e.target.style.resize = 'none'
      e.target.style.width = '300px'
      e.target.style.height = '150px'
      e.target.style.zIndex = 'auto'
    },
    // TODO 计算排版 最小窗口竖排最多23项
    getEditInputX(index) {
      //  editAttrPage
      const x = index % 46
      if (x / 23 <= 1) {
        return 4
      } else {
        return 4
      }
    },
    getEditInputY(index) {
      const x = index % 46
      if (x / 23 <= 1) {
        return 10 + index * 26
      } else {
        return 10 + (index - 23) * 26
      }
    },
    getCustomOptionList(index) {
      return this.currentClass.attr[index].options
    },
    getQuoteItemList(index) {
      return this.dataList[this.currentClass.attr[index].quoteClass].itemList
    },
    getAttrType(index, type) {
      return this.currentClass.attr[index].type === type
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
      if (this.currentDB === 'GameDB') {
        this.dataList = this.$store.getters.gameDB
      } else if (this.currentDB === 'StoreDB') {
        this.dataList = this.$store.getters.storeDB
      } else if (this.currentDB === 'SystemDB') {
        this.dataList = this.$store.getters.systemDB
      }
    },
    saveData() {
      if (this.currentDB === 'GameDB') {
        this.$store.commit('writeGameDB', this.dataList)
      } else if (this.currentDB === 'StoreDB') {
        this.$store.commit('writeStoreDB', this.dataList)
      } else if (this.currentDB === 'SystemDB') {
        this.$store.commit('writeSystemDB', this.dataList)
      }
    },
    onClick(index, name) {
      if (name === 'data-class') {
        this.currentClassIndex = index
        this.currentItemIndex = 0
        this.currentAttrIndex = 0
      } else if (name === 'data-item') {
        this.currentItemIndex = index
      } else if (name === 'data-attr') {
        this.currentAttrIndex = index
        this.currentDefineOptIndex = 0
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
      console.log()
      if (name === 'data-class') {
        if (this.dataList.length > 1) {
          this.dataList.splice(this.currentClassIndex, 1)
          if (this.currentClassIndex > 0) {
            this.currentClassIndex -= 1
          }
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length > 1) {
          this.currentClass.itemList.splice(this.currentItemIndex, 1)
          if (this.currentItemIndex > 0) {
            this.currentItemIndex -= 1
          }
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length > 1) {
          this.currentClass.attr.splice(this.currentAttrIndex, 1)
          for (let i = 0; i < this.currentClass.itemList.length; i++) {
            this.currentClass.itemList[i].value.splice(this.currentAttrIndex, 1)
          }
          if (this.currentAttrIndex > 0) {
            this.currentAttrIndex -= 1
          }
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length > 1) {
          this.currentAttr.options.splice(this.currentDefineOptIndex, 1)
          if (this.currentDefineOptIndex > 0) {
            this.currentDefineOptIndex -= 1
          }
        }
      }
    },
    onInsert(index, name) {
      if (name === 'data-class') {
        if (this.dataList.length < this.maxClass) {
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate))
          this.dataList.splice(this.currentClassIndex + 1, 0, tmp)
          this.currentClassIndex += 1
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length < this.maxItem) {
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.itemList[0]))
          tmp.value[0] = this.currentClass.attr[0].defaultValue
          for (let i = 1; i < this.currentClass.attr.length; i++) {
            tmp.value.push(this.currentClass.attr[i].defaultValue)
          }
          this.currentClass.itemList.splice(this.currentItemIndex + 1, 0, JSON.parse(JSON.stringify(tmp)))
          this.currentItemIndex += 1
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length < this.maxAttr) {
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.attr[0]))
          this.currentClass.attr.splice(this.currentAttrIndex + 1, 0, tmp)
          for (let i = 0; i < this.currentClass.itemList.length; i++) {
            this.currentClass.itemList[i].value.splice(this.currentAttrIndex + 1, 0, '')
          }
          this.currentAttrIndex += 1
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length < this.maxAttrOption) {
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.attr[0].options[0]))
          this.currentAttr.options.splice(this.currentDefineOptIndex + 1, 0, tmp)
          this.currentDefineOptIndex += 1
        }
      }
    },
    onMoveUp(index, name) {
      if (name === 'data-class') {
        if (this.currentClassIndex > 0) {
          const temp = this.currentClass
          this.dataList.splice(this.currentClassIndex, 1)
          this.dataList.splice(this.currentClassIndex - 1, 0, temp)
          this.currentClassIndex -= 1
        }
      } else if (name === 'data-item') {
        if (this.currentItemIndex > 0) {
          const temp = this.currentItem
          this.currentClass.itemList.splice(this.currentItemIndex, 1)
          this.currentClass.itemList.splice(this.currentItemIndex - 1, 0, temp)
          this.currentItemIndex -= 1
        }
      } else if (name === 'data-attr') {
        if (this.currentAttrIndex > 0) {
          const temp = this.currentAttr
          this.currentClass.attr.splice(this.currentAttrIndex, 1)
          this.currentClass.attr.splice(this.currentAttrIndex - 1, 0, temp)
          this.currentAttrIndex -= 1
        }
      } else if (name === 'data-attr-option') {
        if (this.currentDefineOptIndex > 0) {
          const temp = this.currentDefineOpt
          this.currentAttr.options.splice(this.currentDefineOptIndex, 1)
          this.currentAttr.options.splice(this.currentDefineOptIndex - 1, 0, temp)
          this.currentDefineOptIndex -= 1
        }
      }
    },
    onMoveDown(index, name) {
      if (name === 'data-class') {
        const temp = this.currentClass
        if (this.currentClassIndex <= this.dataList.length - 1) {
          this.dataList.splice(this.currentClassIndex, 1)
          this.dataList.splice(this.currentClassIndex, 0, temp)
          this.currentClassIndex += 1
        }
      } else if (name === 'data-item') {
        const temp = this.currentItem
        if (this.currentItemIndex <= this.currentClass.itemList.length - 1) {
          this.currentClass.itemList.splice(this.currentItemIndex, 1)
          this.currentClass.itemList.splice(this.currentItemIndex + 1, 0, temp)
          this.currentItemIndex += 1
        }
      } else if (name === 'data-attr') {
        const temp = this.currentAttr
        if (this.currentAttrIndex <= this.currentClass.attr.length - 1) {
          this.currentClass.attr.splice(this.currentAttrIndex, 1)
          this.currentClass.attr.splice(this.currentAttrIndex + 1, 0, temp)
          this.currentAttrIndex += 1
        }
      } else if (name === 'data-attr-option') {
        const temp = this.currentAttr.options[this.currentDefineOptIndex]
        if (this.currentDefineOptIndex <= this.currentAttr.options.length - 1) {
          this.currentAttr.options.splice(this.currentDefineOptIndex, 1)
          this.currentAttr.options.splice(this.currentDefineOptIndex + 1, 0, temp)
          this.currentDefineOptIndex += 1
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
