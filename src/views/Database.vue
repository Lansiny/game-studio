<template>
  <div v-if="dataList !== null">
    <!-- 类列表 -->
    <Box x="2px" :w="classBoxW + 'px'" :h="classBoxH + 252 + 'px'" label="数据类">
      <label style="left: 8px; top: 14px">{{ '名称' }}</label>
      <input
        v-model="currentClass.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        placeholder="&lt;空&gt;"
        title="建议不要超过14个全角字符."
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
        title="剪切（Ctrl + X）&#10;复制选中条目到剪贴板,同时清空选中条目."
        @click="onCut(0, 'data-class')"
      >
        {{ '剪切' }}
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="复制（Ctrl + C）&#10;复制选中条目到剪贴板."
        @click="onCopy(0, 'data-class')"
      >
        {{ '复制' }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="粘贴（Ctrl + V）&#10;在当前位置粘贴上一次复制或剪切的条目."
        @click="onPaste(0, 'data-class')"
      >
        {{ '粘贴' }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="清空（Ctrl + D）&#10;清空选中条目的内容."
        @click="onClear(0, 'data-class')"
      >
        {{ '清空' }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="插入（Insert）&#10;在选中项之后插入新的空项."
        @click="onInsert(0, 'data-class')"
      >
        {{ '插入' }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="删除（Delete）&#10;删除当前选中的项."
        @click="onDel(0, 'data-class')"
      >
        {{ '删除' }}
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">{{ '注释' }}</label>
      <textarea
        v-model="currentClass.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        placeholder="&lt;空&gt;"
        title=""
      ></textarea>
    </Box>
    <!-- 项列表 -->
    <Box
      v-if="currentMode === 0"
      :x="classBoxW + 6 + 'px'"
      :w="classBoxW + 'px'"
      :h="classBoxH + 252 + 'px'"
      label="数据项"
    >
      <label style="left: 8px; top: 14px">{{ '名称' }}</label>
      <input
        v-model="currentItem.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        title="建议不要超过14个全角字符."
        placeholder="&lt;空&gt;"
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
        title="剪切（Ctrl + X）&#10;复制选中条目到剪贴板,同时清空选中条目."
        @click="onCut(0, 'data-item')"
      >
        {{ '剪切' }}
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="复制（Ctrl + C）&#10;复制选中条目到剪贴板."
        @click="onCopy(0, 'data-item')"
      >
        {{ '复制' }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="粘贴（Ctrl + V）&#10;在当前位置粘贴上一次复制或剪切的条目."
        @click="onPaste(0, 'data-item')"
      >
        {{ '粘贴' }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="清空（Ctrl + D）&#10;清空选中条目的内容."
        @click="onClear(0, 'data-item')"
      >
        {{ '清空' }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="插入（Insert）&#10;在选中项之后插入新的空项."
        @click="onInsert(0, 'data-item')"
      >
        {{ '插入' }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="删除（Delete）&#10;删除当前选中的项."
        @click="onDel(0, 'data-item')"
      >
        {{ '删除' }}
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">{{ '注释' }}</label>
      <textarea
        v-model="currentItem.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        placeholder="&lt;空&gt;"
        title=""
      ></textarea>
    </Box>
    <!-- 属性列表 -->
    <Box
      v-if="currentMode === 1"
      :x="classBoxW + 6 + 'px'"
      :w="classBoxW + 'px'"
      :h="classBoxH + 252 + 'px'"
      label="数据属性"
    >
      <label style="left: 8px; top: 14px">{{ '名称' }}</label>
      <input
        v-model="currentAttr.label"
        style="left: 52px; top: 8px; width: 228px"
        spellcheck="false"
        placeholder="&lt;空&gt;"
        title="建议不要超过14个全角字符."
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
        title="剪切（Ctrl + X）&#10;复制选中条目到剪贴板,同时清空选中条目."
        @click="onCut(0, 'data-attr')"
      >
        {{ '剪切' }}
      </button>
      <button
        :style="{ left: '74px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="复制（Ctrl + C）&#10;复制选中条目到剪贴板."
        @click="onCopy(0, 'data-attr')"
      >
        {{ '复制' }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="粘贴（Ctrl + V）&#10;在当前位置粘贴上一次复制或剪切的条目."
        @click="onPaste(0, 'data-attr')"
      >
        {{ '粘贴' }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 6 + 'px', width: '70px' }"
        title="清空（Ctrl + D）&#10;清空选中条目的内容."
        @click="onClear(0, 'data-attr')"
      >
        {{ '清空' }}
      </button>
      <button
        :style="{ left: '144px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="插入（Insert）&#10;在选中项之后插入新的空项."
        @click="onInsert(0, 'data-attr')"
      >
        {{ '插入' }}
      </button>
      <button
        :style="{ left: '214px', top: classBoxH + 28 + 'px', width: '70px' }"
        title="删除（Delete）&#10;删除当前选中的项."
        @click="onDel(0, 'data-attr')"
      >
        {{ '删除' }}
      </button>
      <label :style="{ left: '8px', top: classBoxH + 52 + 'px' }">{{ '注释' }}</label>
      <textarea
        v-model="currentAttr.note"
        :style="{ left: '4px', top: classBoxH + 74 + 'px', width: classBoxW - 12 + 'px', height: '170px' }"
        spellcheck="false"
        placeholder="&lt;空&gt;"
        title=""
      ></textarea>
    </Box>
    <!-- 工具 -->
    <Box :x="2 * classBoxW + 10 + 'px'" :w="editBoxW + 'px'" h="56px" :label="dbLabel">
      <div class="db-toolbar">
        <div class="seg">
          <button :class="{ active: currentMode === 0 }" @click="handleChangeToEditMode">{{ '编辑' }}</button>
          <button :class="{ active: currentMode === 1 }" @click="handleChangeToDefineMode">{{ '定义' }}</button>
        </div>
        <template v-if="currentMode === 0">
          <span class="toolbar-text">{{ '数据项命名' }}</span>
          <select v-model="currentClass.namingMode" class="select-naming">
            <option :value="0">{{ '手动设置' }}</option>
            <option :value="1">{{ '参考类型' }}</option>
          </select>
          <select v-if="currentClass.namingMode === 1" v-model="currentClass.copyClass" class="select-copy">
            <option v-for="(dataClass, index) in dataList" :value="index" :key="'edit-copy-itemName' + index">
              {{ index + ' ' + dataClass.label }}
            </option>
          </select>
        </template>
        <span class="spacer"></span>
        <button
          class="ghost"
          title="1.更新数据项名称,更改关联类型后,此类型数据项的名称输入框会锁定,需要点击此按钮重新创建名称.&#10;2.刷新引用的场景列表"
          @click="handleRefresh"
        >
          {{ '更新数据' }}
        </button>
        <button
          class="primary"
          title="暂存当前编辑的数据库。&#10;在全局保存之前，关闭项目或退出此数据库的编辑，本次更改无效."
          @click="saveData"
        >
          {{ '暂存' }}
        </button>
      </div>
    </Box>
    <!-- 数据编辑 -->
    <Box v-if="currentMode === 0" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxW + 'px'" :h="classBoxH + 192 + 'px'">
      <div :style="{ width: editBoxW + 'px', height: classBoxH + 190 + 'px', overflow: 'auto', margin: '2px 0px' }">
        <div
          v-for="attr in visibleAttrs"
          :key="'edit-attr-' + attr.id"
          :style="{
            width: 600 + 'px',
            height: 32 + 'px',
            display: 'flex',
            alignItems: 'center',
          }"
        >
          <label
            style="position: relative; margin: 0 8px; width: 240px; text-align: right; white-space: nowrap"
            :title="attr.id + ' ' + attr.label + '\n' + attr.note"
          >
            {{ attr.label }}
          </label>
          <!-- 数值 -->
          <input
            v-if="attr.type === 1"
            v-model="currentItem.value[attr.id]"
            style="position: relative; text-align: center; width: 100px"
            type="number"
            @mousewheel="handleInputNumberWheel"
            @change="handleChangeInputNumber"
          />
          <!-- 字符串 -->
          <textarea
            v-if="attr.type === 2"
            v-model="currentItem.value[attr.id]"
            style="position: relative; text-align: left; width: 284px; height: 30px; padding: 0 8px; line-height: 28px"
            rows="1"
            spellcheck="false"
            @focus="handelFocusTextarea"
            @blur="handelBlurEditTextarea"
          >
          </textarea>
          <!-- 开关 -->
          <input
            v-if="attr.type === 3"
            :name="attr.label"
            v-model="currentItem.value[attr.id]"
            style="position: relative; width: 18px; height: 18px; top: 3px"
            type="checkbox"
          />
          <!-- 资源选择 -->
          <input
            v-if="attr.type === 4"
            v-model="currentItem.value[attr.id]"
            style="position: relative; text-align: left; width: 284px"
            type="text"
            spellcheck="false"
            :title="currentItem.value[attr.id]"
          />
          <button
            v-if="attr.type === 4"
            style="position: relative; width: 34px; height: 23px; top: -2px"
            @click="handleSelectAssets(attr)"
          >
            {{ '选择' }}
          </button>
          <!-- 数据项选择 -->
          <select
            v-if="attr.type === 5"
            v-model="currentItem.value[attr.id]"
            style="position: relative; text-align: left; width: 160px"
          >
            <option v-for="(item, index2) in getQuoteItemList(attr)" :key="'edit-quote-item' + index2" :value="index2">
              {{ index2 + ' ' + item.label }}
            </option>
          </select>
          <!-- 场景选择 -->
          <select
            v-if="attr.type === 7"
            v-model="currentItem.value[attr.id]"
            style="position: relative; text-align: left; width: 160px"
          >
            <option v-for="(item, index2) in sceneList" :key="'edit-scene' + index2" :value="index2">
              {{ index2 + ' ' + item.name }}
            </option>
          </select>
          <!-- 自定义选项 -->
          <select
            v-if="attr.type === 6"
            v-model="currentItem.value[attr.id]"
            style="position: relative; text-align: left; width: 160px"
          >
            <option v-for="(option, index2) in attr.options" :key="'edit-custom-option' + index2" :value="index2">
              {{ index2 + ' ' + option }}
            </option>
          </select>
        </div>
      </div>
    </Box>
    <!-- 属性定义 -->
    <Box v-if="currentMode === 1" :x="2 * classBoxW + 10 + 'px'" y="60px" :w="editBoxW + 'px'" :h="classBoxH + 192 + 'px'">
      <label style="left: 10px; top: 16px; width: 160px; text-align: right">{{ '属性类型' }}</label>
      <select v-model="currentAttr.type" style="left: 180px; top: 10px; width: 150px" @change="handleChangeAttrType">
        <option :value="0">{{ 'N/A' }}</option>
        <option :value="1">{{ '数值' }}</option>
        <option :value="2">{{ '字符串' }}</option>
        <option :value="3">{{ '开关' }}</option>
        <option :value="4">{{ '资源路径' }}</option>
        <option :value="5">{{ '数据项选择' }}</option>
        <option :value="6">{{ '自定义选项' }}</option>
        <option :value="7">{{ '场景选择' }}</option>
      </select>
      <!-- 数值 -->
      <label v-show="currentAttr.type === 1" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ '初始数值' }}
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
        {{ '初始内容' }}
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
        {{ '初始状态' }}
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
        {{ '默认选择目录' }}
      </label>
      <input
        v-show="currentAttr.type === 4"
        v-model="currentAttr.constraintDir"
        style="left: 180px; top: 40px; width: 284px; text-align: left"
        type="text"
        spellcheck="false"
        title="必须是Assets下的有效相对路径,否则打开Assets目录.&#10;(例: /Audio/BGM/,以‘/’分隔不同层级的目录)"
      />
      <button v-show="currentAttr.type === 4" style="left: 468px; width: 34px; height: 23px; top: 40px" @click="handleSelectDir">
        {{ '选择' }}
      </button>
      <!-- 选择数据项 -->
      <label v-show="currentAttr.type === 5" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ '指定数据类' }}
      </label>
      <select v-show="currentAttr.type === 5" v-model="currentAttr.quoteClass" style="left: 180px; top: 40px; width: 150px">
        <option v-for="item in dataList" :key="'define-quote-class' + item.id" :value="item.id">
          {{ item.id + ' ' + item.label }}
        </option>
      </select>
      <!-- 自定义选项 -->
      <label v-show="currentAttr.type === 6" style="left: 10px; top: 46px; width: 160px; text-align: right">
        {{ '选项名称' }}
      </label>
      <input
        v-show="currentAttr.type === 6"
        v-model="currentDefineOpt"
        style="left: 180px; top: 40px; width: 146px"
        spellcheck="false"
        placeholder="默认为选项0"
      />
      <label v-show="currentAttr.type === 6" style="left: 10px; top: 76px; width: 160px; text-align: right">
        {{ '选项列表' }}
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
        {{ '选项操作' }}
      </label>
      <button
        v-show="currentAttr.type === 6"
        style="left: 182px; top: 214px; width: 70px"
        :disabled="currentAttr.options.length === maxAttrOption"
        title="插入（Insert）&#10;在选中项之后插入新的空项."
        @click="onInsert(0, 'data-attr-option')"
      >
        {{ '插入' }}
      </button>
      <button
        v-show="currentAttr.type === 6"
        style="left: 258px; top: 214px; width: 70px"
        :disabled="currentAttr.options.length === 0"
        title="删除（Delete）&#10;删除当前选中的项."
        @click="onDel(0, 'data-attr-option')"
      >
        {{ '删除' }}
      </button>
    </Box>
  </div>
</template>

<script>
const { ipcRenderer } = window.require('electron')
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
      /** @type {import('@/types').DataClass | null} */
      dataClassTemplate: null,
      tmpClass: null,
      tmpItem: null,
      tmpAttr: null,
      tmpOpt: null,
      /** @type {import('@/types').DataClass[] | null} */
      dataList: null,
      /** @type {import('@/types').Scene[] | null} */
      sceneList: null,
      dataChanged: false,
      commitTimer: null,
    }
  },
  computed: {
    dbLabel() {
      return (
        {
          gameDB: '游戏数据库(GameDB)',
          storeDB: '储存数据库(StoreDB)',
          systemDB: '系统数据库(SystemDB)',
        }[this.currentDB] || ''
      )
    },
    visibleAttrs() {
      return this.currentClass.attr.filter(attr => {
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
    this.$options.unwatchData = this.$watch('dataList', this.handleDataListChange, { deep: true })
  },
  beforeDestroy() {
    if (this.$options.unwatchData) this.$options.unwatchData()
    if (this.dataChanged) this.saveData()
  },
  methods: {
    async handleSelectAssets(attr) {
      const prefix = this.$store.state.prefixPath
      try {
        const picked = await ipcRenderer.invoke('dialog:open', {
          title: '选择',
          defaultPath: path.join(prefix, '/Assets/', attr.constraintDir),
        })
        if (!picked || !picked.length) return
        this.currentItem.value[attr.id] = picked[0].split(path.join(prefix, '/Assets/'))[1]
      } catch (err) {
        return 0
      }
    },
    async handleSelectDir() {
      const prefix = this.$store.state.prefixPath
      try {
        const picked = await ipcRenderer.invoke('dialog:open', {
          title: '选择',
          defaultPath: path.join(prefix, '/Assets'),
          properties: ['openDirectory'],
        })
        if (!picked || !picked.length) return
        this.dataList[this.currentClassIndex].attr[this.currentAttrIndex].constraintDir = picked[0].split(
          path.join(prefix, '/Assets/')
        )[1]
      } catch (err) {
        return 0
      }
    },
    handleInputNumberWheel(e) {
      e.preventDefault()
      const step = Number(e.target.step) || 1
      const min = Number(e.target.min) || -Infinity
      const max = Number(e.target.max) || Infinity
      if (e.target.value > min && e.deltaY > 0) {
        e.target.value = parseInt(e.target.value) - step
      }
      if (e.target.value < max && e.deltaY < 0) {
        e.target.value = parseInt(e.target.value) + step
      }
    },
    handleChangeInputNumber(e) {
      const min = Number(e.target.min) || -Infinity
      const max = Number(e.target.max) || Infinity
      if (e.target.value < min) {
        e.target.value = min
      }
      if (e.target.value > max) {
        e.target.value = max
      }
    },
    makeDefaultValue(attr) {
      if (attr.defaultValue === null || attr.defaultValue === undefined) {
        return null
      }
      return JSON.parse(JSON.stringify(attr.defaultValue))
    },
    buildValues(attrList) {
      const value = {}
      for (const attr of attrList) {
        value[attr.id] = this.makeDefaultValue(attr)
      }
      return value
    },
    nextAttrId() {
      let max = -1
      for (const attr of this.currentClass.attr) {
        if (attr.id > max) max = attr.id
      }
      return max + 1
    },
    renumberClassIds() {
      this.dataList.forEach((dataClass, index) => {
        dataClass.id = index
      })
    },
    renumberItemIds(itemList) {
      itemList.forEach((item, index) => {
        item.id = index
      })
    },
    shiftClassRefs(from, delta) {
      for (const dataClass of this.dataList) {
        if (dataClass.copyClass >= from) dataClass.copyClass += delta
        for (const attr of dataClass.attr) {
          if (attr.quoteClass >= from) attr.quoteClass += delta
        }
      }
    },
    resetClassRefs(at) {
      for (const dataClass of this.dataList) {
        if (dataClass.copyClass === at) dataClass.copyClass = 0
        for (const attr of dataClass.attr) {
          if (attr.quoteClass === at) attr.quoteClass = 0
        }
      }
    },
    shiftItemRefs(classIndex, from, delta) {
      for (const dataClass of this.dataList) {
        for (const attr of dataClass.attr) {
          if (attr.type !== 5 || attr.quoteClass !== classIndex) continue
          for (const item of dataClass.itemList) {
            if (typeof item.value[attr.id] === 'number' && item.value[attr.id] >= from) {
              item.value[attr.id] += delta
            }
          }
        }
      }
    },
    resetItemRefs(classIndex, at) {
      for (const dataClass of this.dataList) {
        for (const attr of dataClass.attr) {
          if (attr.type !== 5 || attr.quoteClass !== classIndex) continue
          for (const item of dataClass.itemList) {
            if (item.value[attr.id] === at) item.value[attr.id] = 0
          }
        }
      }
    },
    shiftOptionRefs(attr, from, delta) {
      for (const item of this.currentClass.itemList) {
        if (typeof item.value[attr.id] === 'number' && item.value[attr.id] >= from) {
          item.value[attr.id] += delta
        }
      }
    },
    resetOptionRefs(attr, at) {
      for (const item of this.currentClass.itemList) {
        if (item.value[attr.id] === at) item.value[attr.id] = 0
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
      } else if (type === '7') {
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
        const copyClass = this.dataList[this.currentClass.copyClass]
        if (copyClass) {
          for (let i = 0; i < this.currentClass.itemList.length; i++) {
            this.currentClass.itemList[i].label = copyClass.itemList[i] ? copyClass.itemList[i].label : ''
          }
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
      e.target.style.height = '30px'
      e.target.style.zIndex = 'auto'
    },
    handelBlurDefineTextarea(e) {
      e.target.style.resize = 'none'
      e.target.style.width = '284px'
      e.target.style.height = '150px'
      e.target.style.zIndex = 'auto'
    },
    getQuoteItemList(attr) {
      return this.dataList[attr.quoteClass] ? this.dataList[attr.quoteClass].itemList : []
    },
    handleDataListChange() {
      this.dataChanged = true
      clearTimeout(this.commitTimer)
      this.commitTimer = setTimeout(() => this.saveData(), 200)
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
      clearTimeout(this.commitTimer)
      this.commitTimer = null
      if (this.dataList === null) return
      if (this.currentDB === 'gameDB') {
        this.$store.commit('writeGameDB', this.dataList)
      } else if (this.currentDB === 'storeDB') {
        this.$store.commit('writeStoreDB', this.dataList)
      } else if (this.currentDB === 'systemDB') {
        this.$store.commit('writeSystemDB', this.dataList)
      }
      this.dataChanged = false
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
        this.tmpClass = JSON.stringify(this.currentClass)
      } else if (name === 'data-item') {
        this.tmpItem = JSON.stringify(this.currentItem)
      } else if (name === 'data-attr') {
        this.tmpAttr = JSON.stringify(this.currentAttr)
      } else if (name === 'data-attr-option') {
        this.tmpOpt = this.currentDefineOpt
      }
    },
    onPaste(index, name) {
      if (name === 'data-class') {
        if (!this.tmpClass) return
        const id = this.currentClass.id
        const tmp = JSON.parse(this.tmpClass)
        tmp.id = id
        this.renumberItemIds(tmp.itemList)
        for (const item of tmp.itemList) {
          if (!item.value || Array.isArray(item.value)) item.value = {}
          for (const attr of tmp.attr) {
            if (!(attr.id in item.value)) item.value[attr.id] = this.makeDefaultValue(attr)
          }
        }
        this.dataList[this.currentClassIndex] = tmp
      } else if (name === 'data-item') {
        if (!this.tmpItem) return
        const id = this.currentItem.id
        const tmp = JSON.parse(this.tmpItem)
        tmp.id = id
        if (!tmp.value || Array.isArray(tmp.value)) tmp.value = {}
        for (const attr of this.currentClass.attr) {
          if (!(attr.id in tmp.value)) tmp.value[attr.id] = this.makeDefaultValue(attr)
        }
        this.currentClass.itemList[this.currentItemIndex] = tmp
      } else if (name === 'data-attr') {
        if (!this.tmpAttr) return
        const id = this.currentAttr.id
        const tmp = JSON.parse(this.tmpAttr)
        tmp.id = id
        this.currentClass.attr[this.currentAttrIndex] = tmp
        for (const item of this.currentClass.itemList) {
          item.value[id] = this.makeDefaultValue(tmp)
        }
        this.currentDefineOptIndex = 0
      } else if (name === 'data-attr-option') {
        this.currentAttr.options[this.currentDefineOptIndex] = this.tmpOpt
      }
    },
    onClear(index, name) {
      if (name === 'data-class') {
        const id = this.currentClass.id
        const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate))
        tmp.id = id
        this.renumberItemIds(tmp.itemList)
        for (const item of tmp.itemList) {
          item.value = this.buildValues(tmp.attr)
        }
        this.dataList[this.currentClassIndex] = tmp
        this.currentItemIndex = 0
        this.currentAttrIndex = 0
        this.currentDefineOptIndex = 0
      } else if (name === 'data-item') {
        const id = this.currentItem.id
        const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.itemList[0]))
        tmp.id = id
        tmp.value = this.buildValues(this.currentClass.attr)
        this.currentClass.itemList[this.currentItemIndex] = tmp
      } else if (name === 'data-attr') {
        const id = this.currentAttr.id
        const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.attr[0]))
        tmp.id = id
        this.currentClass.attr[this.currentAttrIndex] = tmp
        for (const item of this.currentClass.itemList) {
          item.value[id] = this.makeDefaultValue(tmp)
        }
        this.currentDefineOptIndex = 0
      } else if (name === 'data-attr-option') {
        this.currentAttr.options[this.currentDefineOptIndex] = this.dataClassTemplate.attr[0].options[0]
      }
    },
    onDel(index, name) {
      if (name === 'data-class') {
        if (this.dataList.length > 1) {
          const at = this.currentClassIndex
          this.resetClassRefs(at)
          this.dataList.splice(at, 1)
          this.renumberClassIds()
          this.shiftClassRefs(at + 1, -1)
          this.currentClassIndex = Math.min(at, this.dataList.length - 1)
          this.currentItemIndex = 0
          this.currentAttrIndex = 0
          this.currentDefineOptIndex = 0
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length > 1) {
          const at = this.currentItemIndex
          this.resetItemRefs(this.currentClassIndex, at)
          this.currentClass.itemList.splice(at, 1)
          this.renumberItemIds(this.currentClass.itemList)
          this.shiftItemRefs(this.currentClassIndex, at + 1, -1)
          this.currentItemIndex = Math.min(at, this.currentClass.itemList.length - 1)
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length > 1) {
          const at = this.currentAttrIndex
          const removed = this.currentClass.attr.splice(at, 1)[0]
          for (const item of this.currentClass.itemList) {
            delete item.value[removed.id]
          }
          this.currentAttrIndex = Math.min(at, this.currentClass.attr.length - 1)
          this.currentDefineOptIndex = 0
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length > 1) {
          const at = this.currentDefineOptIndex
          this.resetOptionRefs(this.currentAttr, at)
          this.currentAttr.options.splice(at, 1)
          this.shiftOptionRefs(this.currentAttr, at + 1, -1)
          this.currentDefineOptIndex = Math.min(at, this.currentAttr.options.length - 1)
        }
      }
    },
    onInsert(index, name) {
      if (name === 'data-class') {
        if (this.dataList.length < this.maxClass) {
          const at = this.currentClassIndex + 1
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate))
          tmp.id = at
          this.renumberItemIds(tmp.itemList)
          for (const item of tmp.itemList) {
            item.value = this.buildValues(tmp.attr)
          }
          this.shiftClassRefs(at, 1)
          this.dataList.splice(at, 0, tmp)
          this.renumberClassIds()
          this.currentClassIndex = at
          this.currentItemIndex = 0
          this.currentAttrIndex = 0
          this.currentDefineOptIndex = 0
        }
      } else if (name === 'data-item') {
        if (this.currentClass.itemList.length < this.maxItem) {
          const at = this.currentItemIndex + 1
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.itemList[0]))
          tmp.id = at
          tmp.value = this.buildValues(this.currentClass.attr)
          this.shiftItemRefs(this.currentClassIndex, at, 1)
          this.currentClass.itemList.splice(at, 0, tmp)
          this.renumberItemIds(this.currentClass.itemList)
          this.currentItemIndex = at
        }
      } else if (name === 'data-attr') {
        if (this.currentClass.attr.length < this.maxAttr) {
          const at = this.currentAttrIndex + 1
          const tmp = JSON.parse(JSON.stringify(this.dataClassTemplate.attr[0]))
          tmp.id = this.nextAttrId()
          this.currentClass.attr.splice(at, 0, tmp)
          for (const item of this.currentClass.itemList) {
            item.value[tmp.id] = this.makeDefaultValue(tmp)
          }
          this.currentAttrIndex = at
          this.currentDefineOptIndex = 0
        }
      } else if (name === 'data-attr-option') {
        if (this.currentAttr.options.length < this.maxAttrOption) {
          const at = this.currentDefineOptIndex + 1
          this.shiftOptionRefs(this.currentAttr, at, 1)
          this.currentAttr.options.splice(at, 0, '')
          this.currentDefineOptIndex = at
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
        if (this.currentClassIndex < this.dataList.length - 1) {
          this.currentClassIndex += 1
        }
      } else if (name === 'data-item') {
        if (this.currentItemIndex < this.currentClass.itemList.length - 1) {
          this.currentItemIndex += 1
        }
      } else if (name === 'data-attr') {
        if (this.currentAttrIndex < this.currentClass.attr.length - 1) {
          this.currentAttrIndex += 1
          this.currentDefineOptIndex = 0
        }
      } else if (name === 'data-attr-option') {
        if (this.currentDefineOptIndex < this.currentAttr.options.length - 1) {
          this.currentDefineOptIndex += 1
        }
      }
    },
  },
}
</script>

<style scoped>
.db-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  padding: 0 12px;
}

.db-toolbar button {
  position: static;
  height: 30px;
  padding: 0 16px;
}

.seg {
  display: flex;
  gap: 2px;
  padding: 2px;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.seg button {
  height: 24px;
  padding: 0 14px;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  border-radius: var(--radius-sm);
}

.seg button:hover {
  background: var(--bg-3);
  border-color: transparent;
  color: var(--text);
}

.seg button.active {
  background: var(--accent);
  border-color: transparent;
  color: #fff;
}

.toolbar-text {
  margin-left: 6px;
  color: var(--text-muted);
  font-size: 14px;
}

.db-toolbar select {
  position: static;
  height: 28px;
  font-size: 14px;
}

.select-naming {
  width: 108px;
}

.select-copy {
  width: 154px;
}

.spacer {
  flex: 1;
}

.db-toolbar .ghost {
  background: transparent;
  border-color: var(--border);
  color: var(--text-muted);
}

.db-toolbar .ghost:hover {
  background: var(--bg-3);
  border-color: var(--border-strong);
  color: var(--text);
}

.db-toolbar .primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}

.db-toolbar .primary:hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
}
</style>
