<template>
  <div v-if="dataList !== null">
    <!-- 类列表 -->
    <Box x="2px" :w="classBoxW + 'px'" :h="classBoxH + 252 + 'px'" :label="$t('database.dataClass')">
      <label style="left: 8px; top: 14px">{{ $t('database.label') }}</label>
      <input
        v-model="currentClass.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        :placeholder="$t('database.emptyPlaceholder')"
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
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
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
        :placeholder="$t('database.emptyPlaceholder')"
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
      <label style="left: 8px; top: 14px">{{ $t('database.label') }}</label>
      <input
        v-model="currentItem.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        :title="$t('database.labelTips')"
        :placeholder="$t('database.emptyPlaceholder')"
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
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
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
        :placeholder="$t('database.emptyPlaceholder')"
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
        :placeholder="$t('database.emptyPlaceholder')"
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
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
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
        :placeholder="$t('database.emptyPlaceholder')"
        :title="$t('database.noteTips')"
      ></textarea>
    </Box>
    <!-- 工具 -->
    <Box :x="2 * classBoxW + 10 + 'px'" :w="editBoxW + 'px'" h="56px" :label="$t('database.' + currentDB)">
      <button
        style="left: 10px; top: 12px; width: 48px; height: 36px"
        :class="{ active: currentMode === 0 }"
        @click="handleChangeToEditMode"
      >
        {{ $t('database.editMode') }}
      </button>
      <button
        style="left: 58px; top: 12px; width: 48px; height: 36px"
        :class="{ active: currentMode === 1 }"
        @click="handleChangeToDefineMode"
      >
        {{ $t('database.defineMode') }}
      </button>

      <!-- // TODO 需要自动刷新数据项 -->
      <label v-show="currentMode === 0" style="left: 130px; top: 16px">{{ $t('database.namingMode') }}</label>
      <select v-show="currentMode === 0" v-model="currentClass.namingMode" style="left: 210px; top: 12px; width: 90px">
        <option :value="0">{{ $t('database.namingModeManual') }}</option>
        <option :value="1">{{ $t('database.namingModeCopyClass') }}</option>
      </select>
      <select
        v-show="currentMode === 0 && currentClass.namingMode === 1"
        v-model="currentClass.copyClass"
        style="left: 300px; top: 12px; width: 154px"
      >
        <option v-for="(dataClass, index) in dataList" :value="index" :key="'edit-copy-itemName' + index">
          {{ index + ' ' + dataClass.label }}
        </option>
      </select>
      <button
        :style="{ left: editBoxW - 156 + 'px', top: '10px', width: '70px', height: '36px' }"
        :title="$t('database.refreshTips')"
        @click="handleRefresh"
      >
        {{ $t('database.refresh') }}
      </button>

      <button
        :style="{ left: editBoxW - 78 + 'px', top: '10px', width: '70px', height: '36px' }"
        :title="$t('database.tmpSaveTips')"
        @click="saveData"
      >
        {{ $t('database.tmpSave') }}
      </button>
    </Box>
    <!-- 数据编辑 -->
    <Box v-if="currentMode === 0" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxW + 'px'" :h="classBoxH + 192 + 'px'">
      <div :style="{ width: editBoxW + 'px', height: classBoxH + 190 + 'px', overflow: 'auto', margin: '2px 0px' }">
        <div
          v-for="(value, index) in valueEditList"
          :style="{
            width: 600 + 'px',
            height: 26 + 'px',
          }"
        >
          <label
            style="position: relative; margin: 0 8px; width: 240px; text-align: right; white-space: nowrap"
            :title="attrEditList[index].id + ' ' + attrEditList[index].label + '\n' + attrEditList[index].note"
          >
            {{ attrEditList[index].label }}
          </label>
          <!-- 数值 -->
          <input
            v-if="attrEditList[index].type === 1"
            v-model="currentItem.value[index]"
            style="position: relative; text-align: center; width: 100px"
            type="number"
            @mousewheel="handleInputNumberWheel"
            @change="handleChangeInputNumber"
          />
          <!-- 字符串 -->
          <textarea
            v-if="attrEditList[index].type === 2"
            v-model="currentItem.value[index]"
            style="position: relative; text-align: left; width: 284px; height: 20px"
            rows="1"
            spellcheck="false"
            @focus="handelFocusTextarea"
            @blur="handelBlurEditTextarea"
          >
          </textarea>
          <!-- 开关 -->
          <input
            v-if="attrEditList[index].type === 3"
            :name="attrEditList[index].label"
            v-model="currentItem.value[index]"
            style="position: relative; width: 18px; height: 18px; top: 3px"
            type="checkbox"
          />
          <!-- 资源选择 -->
          <input
            v-if="attrEditList[index].type === 4"
            v-model="currentItem.value[index]"
            style="position: relative; text-align: left; width: 284px"
            type="text"
            spellcheck="false"
            :title="currentItem.value[index]"
          />
          <button
            v-if="attrEditList[index].type === 4"
            style="position: relative; width: 34px; height: 23px; top: -2px"
            @click="handleSelectAssets(index)"
          >
            {{ $t('database.file') }}
          </button>
          <!-- 数据项选择 -->
          <select
            v-if="attrEditList[index].type === 5"
            v-model="currentItem.value[index]"
            style="position: relative; text-align: left; width: 160px"
          >
            <option v-for="(item, index2) in getQuoteItemList(index)" :key="'edit-quote-item' + index2" :value="index2">
              {{ index2 + ' ' + item.label }}
            </option>
          </select>
          <!-- 场景选择 -->
          <select
            v-if="attrEditList[index].type === 7"
            v-model="currentItem.value[index]"
            style="position: relative; text-align: left; width: 160px"
          >
            <option v-for="(item, index2) in sceneList" :key="'edit-scene' + index2" :value="index2">
              {{ index2 + ' ' + item.name }}
            </option>
          </select>
          <!-- 自定义选项 -->
          <select
            v-if="attrEditList[index].type === 6"
            v-model="currentItem.value[index]"
            style="position: relative; text-align: left; width: 160px"
          >
            <option v-for="(option, index2) in getCustomOptionList(index)" :key="'edit-custom-option' + index2" :value="index2">
              {{ index2 + ' ' + option }}
            </option>
          </select>
        </div>
      </div>
    </Box>
    <!-- 属性定义 -->
    <Box v-if="currentMode === 1" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxW + 'px'" :h="classBoxH + 192 + 'px'">
      <label style="left: 10px; top: 16px; width: 160px; text-align: right">{{ $t('database.attrType') }}</label>
      <select v-model="currentAttr.type" style="left: 180px; top: 10px; width: 150px" @change="handleChangeAttrType">
        <option :value="0">{{ $t('database.disable') }}</option>
        <option :value="1">{{ $t('database.number') }}</option>
        <option :value="2">{{ $t('database.string') }}</option>
        <option :value="3">{{ $t('database.bool') }}</option>
        <option :value="4">{{ $t('database.assets') }}</option>
        <option :value="5">{{ $t('database.items') }}</option>
        <option :value="6">{{ $t('database.custom') }}</option>
        <option :value="7">{{ $t('database.scene') }}</option>
      </select>
      <!-- 数值 -->
      <label v-show="currentAttr.type === 1" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.initNumber') }}
      </label>
      <input
        v-show="currentAttr.type === 1"
        v-model="currentAttr.defaultValue"
        style="left: 180px; top: 40px; width: 100px"
        type="number"
        @mousewheel="handleInputNumberWheel"
        @change="handleChangeInputNumber"
      />
      <!-- 字符串 -->
      <label v-show="currentAttr.type === 2" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.initString') }}
      </label>
      <textarea
        v-show="currentAttr.type === 2"
        v-model="currentAttr.defaultValue"
        style="left: 180px; top: 40px; width: 284px; height: 150px"
        spellcheck="false"
        @focus="handelFocusTextarea"
        @blur="handelBlurDefineTextarea"
      ></textarea>
      <!-- 开关 -->
      <label v-show="currentAttr.type === 3" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.initBool') }}
      </label>
      <input
        v-show="currentAttr.type === 3"
        :name="currentAttr.label"
        v-model="currentAttr.defaultValue"
        style="left: 180px; top: 44px; width: 18px; height: 18px"
        type="checkbox"
      />
      <!-- 资源路径 -->
      <label v-show="currentAttr.type === 4" style="left: 10px; top: 46px; width: 284px; text-align: right">
        {{ $t('database.constraintDir') }}
      </label>
      <input
        v-show="currentAttr.type === 4"
        v-model="currentAttr.constraintDir"
        style="left: 180px; top: 40px; width: 284px; text-align: left"
        type="text"
        spellcheck="false"
        :title="$t('database.constraintDirTips')"
      />
      <button v-show="currentAttr.type === 4" style="left: 468px; width: 34px; height: 23px; top: 40px" @click="handleSelectDir">
        {{ $t('database.file') }}
      </button>
      <!-- 选择数据项 -->
      <label v-show="currentAttr.type === 5" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ $t('database.quoteClass') }}
      </label>
      <select v-show="currentAttr.type === 5" v-model="currentAttr.quoteClass" style="left: 180px; top: 40px; width: 150px">
        <option v-for="item in dataList" :key="'define-quote-class' + item.id" :value="item.id">
          {{ item.id + ' ' + item.label }}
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
        @cut="onCut"
        @copy="onCopy"
        @paste="onPaste"
        @clear="onClear"
        @del="onDel"
        @insert="onInsert"
        @selectUp="onSelectUp"
        @selectDown="onSelectDown"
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
const { dialog } = window.require('@electron/remote')
const path = window.require('path')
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
      sceneList: null,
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
        return attr.label.replace(/(^\s*)|(\s*$)/g, '') !== ''
      })
    },
    currentClass() {
      return this.dataList[this.currentClassIndex]
    },
    currentItem() {
      return this.dataList[this.currentClassIndex].itemList[this.currentItemIndex]
    },
    currentAttr() {
      return this.dataList[this.currentClassIndex].attr[this.currentAttrIndex]
    },
    currentDefineOpt() {
      return this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].options[this.currentDefineOptIndex]
    },
    classBoxH() {
      return this.innerH - 288
    },
    classBoxW() {
      return 288
    },
    editBoxW() {
      return this.innerW - 590
    },
  },
  mounted() {
    this.loadData()
    this.maxClass = settings.MaxDataClassQuantity
    this.maxItem = settings.MaxDataItemQuantity
    this.maxAttr = settings.MaxDataAttrQuantity
    this.maxAttrOption = settings.MaxDataAttrOptionQuantity
    this.dataClassTemplate = settings.dataClassTemplate
    this.sceneList = this.$store.getters.scene
  },
  beforeDestroy() {},
  methods: {
    handleSelectAssets(index) {
      try {
        const prefix = this.$store.state.prefixPath
        const defaultPath = path.join(prefix, '/Assets/', this.attrEditList[index].constraintDir)
        let filePath = ''
        filePath = dialog.showOpenDialogSync({ title: this.$t('database.file'), defaultPath })[0]
        const val = filePath.split(path.join(prefix, '/Assets/'))[1]
        this.dataList[this.currentClassIndex].itemList[this.currentItemIndex].value[this.attrEditList[index].id] = val
      } catch (err) {
        return 0
      }
    },
    handleSelectDir() {
      try {
        const prefix = this.$store.state.prefixPath
        const defaultPath = path.join(prefix, '/Assets')
        let filePath = ''
        filePath = dialog.showOpenDialogSync({ title: this.$t('database.file'), defaultPath, properties: ['openDirectory'] })[0]
        const val = filePath.split(path.join(prefix, '/Assets/'))[1]
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].constraintDir = val
      } catch (err) {
        return 0
      }
    },
    handleInputNumberWheel(e, min = -Infinity, max = Infinity, step = 1) {
      e.preventDefault()
      const _step = e.target.step || step
      const _min = e.target.min || min
      const _max = e.target.max || max
      if (e.target.value > _min && e.deltaY > 0) {
        e.target.value = parseInt(e.target.value) - _step
      }
      if (e.target.value < _max && e.deltaY < 0) {
        e.target.value = parseInt(e.target.value) + _step
      }
    },
    handleChangeInputNumber(e, min = -Infinity, max = Infinity) {
      const _min = e.target.min || min
      const _max = e.target.max || max
      if (e.target.value < _min) {
        e.target.value = _min
      }
      if (e.target.value > _max) {
        e.target.value = _max
      }
    },
    handleChangeAttrType(e) {
      const type = e.target.value
      if (type === '0') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].defaultValue = null
      } else if (type === '1') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].defaultValue = 0
      } else if (type === '2') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].defaultValue = ''
      } else if (type === '3') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].defaultValue = 0
      } else if (type === '4') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].defaultValue = ''
      } else if (type === '5') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].defaultValue = 0
      } else if (type === '6') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].defaultValue = 0
      }
    },
    handleChangeToEditMode() {
      this.currentMode = 0
    },
    handleChangeToDefineMode() {
      this.currentMode = 1
    },
    handleRefresh() {
      if (this.currentClass.namingMode) {
        const itemList = this.dataList[this.currentClass.copyClass].itemList
        for (let i = 0; i < this.currentClass.itemList.length; i++) {
          this.currentClass.itemList[i].label = itemList[i] ? itemList[i].label : ''
        }
      }
      this.sceneList = this.$store.getters.scene
    },
    handelFocusTextarea(e) {
      e.target.style.resize = 'both'
      e.target.style.zIndex = 999
    },
    handelBlurEditTextarea(e) {
      e.target.style.resize = 'none'
      e.target.style.width = '284px'
      e.target.style.height = '20px'
      e.target.style.zIndex = 'auto'
    },
    handelBlurDefineTextarea(e) {
      e.target.style.resize = 'none'
      e.target.style.width = '284px'
      e.target.style.height = '150px'
      e.target.style.zIndex = 'auto'
    },
    getCustomOptionList(index) {
      return this.currentClass.attr[index] ? this.currentClass.attr[index].options : []
    },
    getQuoteItemList(index) {
      return this.dataList[this.attrEditList[index].quoteClass] ? this.dataList[this.attrEditList[index].quoteClass].itemList : []
    },
    getDefineQuoteItemList(index) {
      return this.dataList[index] ? this.dataList[index].itemList : []
    },
    loadData() {
      if (this.currentDB === 'gameDB') {
        this.dataList = this.$store.getters.gameDB
      } else if (this.currentDB === 'storeDB') {
        this.dataList = this.$store.getters.storeDB
      } else if (this.currentDB === 'systemDB') {
        this.dataList = this.$store.getters.systemDB
      }
    },
    saveData() {
      if (this.currentDB === 'gameDB') {
        this.$store.commit('writeGameDB', this.dataList)
      } else if (this.currentDB === 'storeDB') {
        this.$store.commit('writeStoreDB', this.dataList)
      } else if (this.currentDB === 'systemDB') {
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
        const id = this.currentClass.id
        this.dataList[this.currentClassIndex] = JSON.parse(JSON.stringify(this.tmpClass))
        this.dataList[this.currentClassIndex].id = id
      } else if (name === 'data-item') {
        const id = this.currentItem.id
        this.dataList[this.currentClassIndex].itemList[this.currentItemIndex] = JSON.parse(JSON.stringify(this.tmpItem))
        this.dataList[this.currentClassIndex].itemList[this.currentItemIndex].id = id
      } else if (name === 'data-attr') {
        const id = this.currentAttr.id
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex] = JSON.parse(JSON.stringify(this.tmpAttr))
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].id = id
      } else if (name === 'data-attr-option') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].options[this.currentDefineOptIndex] = this.tmpDefineOpt
      }
    },
    onClear(index, name) {
      if (name === 'data-class') {
        const id = this.currentClass.id
        this.dataList[this.currentClassIndex] = JSON.parse(JSON.stringify(this.dataClassTemplate))
        this.dataList[this.currentClassIndex].id = id
      } else if (name === 'data-item') {
        const id = this.currentItem.id
        const tmp = this.dataClassTemplate.itemList[0]
        tmp.value[0] = this.currentClass.attr[0].defaultValue
        for (let i = 1; i < this.currentClass.attr.length; i++) {
          tmp.value.push(this.currentClass.attr[i].defaultValue)
        }
        this.dataList[this.currentClassIndex].itemList[this.currentItemIndex] = JSON.parse(JSON.stringify(tmp))
        this.dataList[this.currentClassIndex].itemList[this.currentItemIndex].id = id
      } else if (name === 'data-attr') {
        const id = this.currentAttr.id
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex] = JSON.parse(
          JSON.stringify(this.dataClassTemplate.attr[0])
        )
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].id = id
      } else if (name === 'data-attr-option') {
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].options[this.currentDefineOptIndex] =
          this.dataClassTemplate.attr[0].options[0]
      }
    },
    onDel(index, name) {
      if (name === 'data-class') {
        if (this.dataList.length > 1) {
          if (this.currentClassIndex === this.dataList.length - 1) {
            this.currentClassIndex -= 1
          }
          this.dataList.pop()
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length > 1) {
          this.currentClass.itemList.pop()
          if (this.currentItemIndex > 0) {
            this.currentItemIndex -= 1
          }
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length > 1) {
          if (this.currentAttrIndex === this.currentClass.attr.length - 1) {
            this.currentAttrIndex -= 1
          }
          this.currentClass.attr.pop()
          for (let i = 0; i < this.currentClass.itemList.length; i++) {
            this.currentClass.itemList[i].value.pop()
          }
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length > 1) {
          if (this.currentDefineOptIndex === this.currentAttr.options.length - 1) {
            this.currentDefineOptIndex -= 1
          }
          this.currentAttr.options.pop()
        }
      }
    },
    onInsert(index, name) {
      if (name === 'data-class') {
        if (this.dataList.length < this.maxClass) {
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate))
          tmp.id = this.dataList.length
          this.dataList.push(tmp)
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length < this.maxItem) {
          let tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.itemList[0]))
          tmp.value[0] = this.currentClass.attr[0].defaultValue
          for (let i = 1; i < this.currentClass.attr.length; i++) {
            tmp.value.push(this.currentClass.attr[i].defaultValue)
          }
          tmp = JSON.parse(JSON.stringify(tmp))
          tmp.id = this.currentClass.itemList.length
          this.currentClass.itemList.push(tmp)
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length < this.maxAttr) {
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.attr[0]))
          tmp.id = this.currentClass.attr.length
          this.currentClass.attr.push(tmp)
          for (let i = 0; i < this.currentClass.itemList.length; i++) {
            this.currentClass.itemList[i].value.push('')
          }
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length < this.maxAttrOption) {
          this.currentAttr.options.push('')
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
