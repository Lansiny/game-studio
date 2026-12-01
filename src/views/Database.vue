<template>
  <div v-if="dataList !== null" class="db-layout">
    <!-- 数据类 -->
    <section class="panel">
      <div class="panel-head">{{ '数据类' }}</div>
      <div class="field-row">
        <label>{{ '名称' }}</label>
        <input
          v-model="currentClass.label"
          class="field-input"
          spellcheck="false"
          placeholder="&lt;空&gt;"
          title="建议不要超过14个全角字符."
        />
      </div>
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-class"
        :styleList="{ position: 'static', flex: '1 1 0', minHeight: '0' }"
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
      <div class="actions">
        <button title="剪切（Ctrl + X）&#10;复制选中条目到剪贴板,同时清空选中条目." @click="onCut(0, 'data-class')">
          {{ '剪切' }}
        </button>
        <button title="复制（Ctrl + C）&#10;复制选中条目到剪贴板." @click="onCopy(0, 'data-class')">
          {{ '复制' }}
        </button>
        <button title="粘贴（Ctrl + V）&#10;在当前位置粘贴上一次复制或剪切的条目." @click="onPaste(0, 'data-class')">
          {{ '粘贴' }}
        </button>
        <button title="清空（Ctrl + D）&#10;清空选中条目的内容." @click="onClear(0, 'data-class')">
          {{ '清空' }}
        </button>
        <button title="插入（Insert）&#10;在选中项之后插入新的空项." @click="onInsert(0, 'data-class')">
          {{ '插入' }}
        </button>
        <button title="删除（Delete）&#10;删除当前选中的项." @click="onDel(0, 'data-class')">
          {{ '删除' }}
        </button>
      </div>
      <div class="note-block">
        <label>{{ '注释' }}</label>
        <textarea v-model="currentClass.note" spellcheck="false" placeholder="&lt;空&gt;" title=""></textarea>
      </div>
    </section>

    <!-- 数据项 / 数据属性 -->
    <section class="panel">
      <div class="panel-head">{{ currentMode === 0 ? '数据项' : '数据属性' }}</div>
      <div class="field-row">
        <label>{{ '名称' }}</label>
        <input
          v-if="currentMode === 0"
          v-model="currentItem.label"
          class="field-input"
          spellcheck="false"
          placeholder="&lt;空&gt;"
          title="建议不要超过14个全角字符."
          :disabled="currentClass.namingMode === 1"
        />
        <input
          v-else
          v-model="currentAttr.label"
          class="field-input"
          spellcheck="false"
          placeholder="&lt;空&gt;"
          title="建议不要超过14个全角字符."
        />
      </div>
      <SelectionList
        v-if="currentMode === 0"
        name="data-item"
        :styleList="{ position: 'static', flex: '1 1 0', minHeight: '0' }"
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
      <SelectionList
        v-else
        name="data-attr"
        :styleList="{ position: 'static', flex: '1 1 0', minHeight: '0' }"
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
      <div class="actions">
        <button title="剪切（Ctrl + X）&#10;复制选中条目到剪贴板,同时清空选中条目." @click="onCut(0, listName)">
          {{ '剪切' }}
        </button>
        <button title="复制（Ctrl + C）&#10;复制选中条目到剪贴板." @click="onCopy(0, listName)">
          {{ '复制' }}
        </button>
        <button title="粘贴（Ctrl + V）&#10;在当前位置粘贴上一次复制或剪切的条目." @click="onPaste(0, listName)">
          {{ '粘贴' }}
        </button>
        <button title="清空（Ctrl + D）&#10;清空选中条目的内容." @click="onClear(0, listName)">
          {{ '清空' }}
        </button>
        <button title="插入（Insert）&#10;在选中项之后插入新的空项." @click="onInsert(0, listName)">
          {{ '插入' }}
        </button>
        <button title="删除（Delete）&#10;删除当前选中的项." @click="onDel(0, listName)">
          {{ '删除' }}
        </button>
      </div>
      <div class="note-block">
        <label>{{ '注释' }}</label>
        <textarea
          v-if="currentMode === 0"
          v-model="currentItem.note"
          spellcheck="false"
          placeholder="&lt;空&gt;"
          title=""
        ></textarea>
        <textarea
          v-else
          v-model="currentAttr.note"
          spellcheck="false"
          placeholder="&lt;空&gt;"
          title=""
        ></textarea>
      </div>
    </section>

    <div class="editor-col">
      <!-- 工具 -->
      <section class="panel toolbar-panel">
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
      </section>

      <!-- 数据编辑 -->
      <section v-if="currentMode === 0" class="panel editor-panel">
        <div class="panel-head">{{ dbLabel }}</div>
        <div class="editor-body">
          <div v-for="attr in visibleAttrs" :key="'edit-attr-' + attr.id" class="attr-row">
            <label :title="attr.id + ' ' + attr.label + '\n' + attr.note">{{ attr.label }}</label>
            <div class="attr-value">
              <!-- 数值 -->
              <input
                v-if="attr.type === 1"
                v-model="currentItem.value[attr.id]"
                class="w-160"
                type="number"
                @mousewheel="handleInputNumberWheel"
                @change="handleChangeInputNumber"
              />
              <!-- 字符串 -->
              <textarea
                v-if="attr.type === 2"
                v-model="currentItem.value[attr.id]"
                class="w-460 h-30 single-line"
                spellcheck="false"
                @focus="handelFocusTextarea"
                @blur="handelBlurEditTextarea"
              ></textarea>
              <!-- 开关 -->
              <input
                v-if="attr.type === 3"
                :name="attr.label"
                v-model="currentItem.value[attr.id]"
                class="checkbox"
                type="checkbox"
              />
              <!-- 资源选择 -->
              <template v-if="attr.type === 4">
                <input
                  v-model="currentItem.value[attr.id]"
                  class="grow"
                  type="text"
                  spellcheck="false"
                  :title="currentItem.value[attr.id]"
                />
                <button class="compact" @click="handleSelectAssets(attr)">{{ '选择' }}</button>
              </template>
              <!-- 数据项选择 -->
              <select v-if="attr.type === 5" v-model="currentItem.value[attr.id]" class="w-260">
                <option v-for="(item, index2) in getQuoteItemList(attr)" :key="'edit-quote-item' + index2" :value="index2">
                  {{ index2 + ' ' + item.label }}
                </option>
              </select>
              <!-- 自定义选项 -->
              <select v-if="attr.type === 6" v-model="currentItem.value[attr.id]" class="w-260">
                <option v-for="(option, index2) in attr.options" :key="'edit-custom-option' + index2" :value="index2">
                  {{ index2 + ' ' + option }}
                </option>
              </select>
              <!-- 场景选择 -->
              <select v-if="attr.type === 7" v-model="currentItem.value[attr.id]" class="w-260">
                <option v-for="(item, index2) in sceneList" :key="'edit-scene' + index2" :value="index2">
                  {{ index2 + ' ' + item.name }}
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <!-- 属性定义 -->
      <section v-else class="panel editor-panel">
        <div class="panel-head">{{ dbLabel }}</div>
        <div class="editor-body">
          <div class="attr-row">
            <label>{{ '属性类型' }}</label>
            <div class="attr-value">
              <select v-model="currentAttr.type" class="w-260" @change="handleChangeAttrType">
                <option :value="0">{{ 'N/A' }}</option>
                <option :value="1">{{ '数值' }}</option>
                <option :value="2">{{ '字符串' }}</option>
                <option :value="3">{{ '开关' }}</option>
                <option :value="4">{{ '资源路径' }}</option>
                <option :value="5">{{ '数据项选择' }}</option>
                <option :value="6">{{ '自定义选项' }}</option>
                <option :value="7">{{ '场景选择' }}</option>
              </select>
            </div>
          </div>
          <!-- 数值 -->
          <div v-show="currentAttr.type === 1" class="attr-row">
            <label>{{ '初始数值' }}</label>
            <div class="attr-value">
              <input
                v-model="currentAttr.defaultValue"
                class="w-160"
                type="number"
                @mousewheel="handleInputNumberWheel"
                @change="handleChangeInputNumber"
              />
            </div>
          </div>
          <!-- 字符串 -->
          <div v-show="currentAttr.type === 2" class="attr-row">
            <label>{{ '初始内容' }}</label>
            <div class="attr-value">
              <textarea
                v-model="currentAttr.defaultValue"
                class="w-460 h-150"
                spellcheck="false"
                @focus="handelFocusTextarea"
                @blur="handelBlurDefineTextarea"
              ></textarea>
            </div>
          </div>
          <!-- 开关 -->
          <div v-show="currentAttr.type === 3" class="attr-row">
            <label>{{ '初始状态' }}</label>
            <div class="attr-value">
              <input :name="currentAttr.label" v-model="currentAttr.defaultValue" class="checkbox" type="checkbox" />
            </div>
          </div>
          <!-- 资源路径 -->
          <div v-show="currentAttr.type === 4" class="attr-row">
            <label>{{ '默认选择目录' }}</label>
            <div class="attr-value">
              <input
                v-model="currentAttr.constraintDir"
                class="grow"
                type="text"
                spellcheck="false"
                title="必须是Assets下的有效相对路径,否则打开Assets目录.&#10;(例: /Audio/BGM/,以‘/’分隔不同层级的目录)"
              />
              <button class="compact" @click="handleSelectDir">{{ '选择' }}</button>
            </div>
          </div>
          <!-- 选择数据项 -->
          <div v-show="currentAttr.type === 5" class="attr-row">
            <label>{{ '引用数据库' }}</label>
            <div class="attr-value">
              <select v-model="currentAttr.quoteDB" class="w-260" @change="handleChangeQuoteDB">
                <option value="">{{ '当前数据库' }}</option>
                <option value="gameDB">{{ '游戏数据库(GameDB)' }}</option>
                <option value="storeDB">{{ '储存数据库(StoreDB)' }}</option>
                <option value="systemDB">{{ '系统数据库(SystemDB)' }}</option>
              </select>
            </div>
          </div>
          <div v-show="currentAttr.type === 5" class="attr-row">
            <label>{{ '指定数据类' }}</label>
            <div class="attr-value">
              <select v-model="currentAttr.quoteClass" class="w-260">
                <option v-for="item in quoteClassList" :key="'define-quote-class' + item.id" :value="item.id">
                  {{ item.id + ' ' + item.label }}
                </option>
              </select>
            </div>
          </div>
          <!-- 自定义选项 -->
          <div v-show="currentAttr.type === 6" class="attr-row">
            <label>{{ '选项名称' }}</label>
            <div class="attr-value">
              <input v-model="currentDefineOpt" class="w-260" spellcheck="false" placeholder="默认为选项0" />
            </div>
          </div>
          <div v-show="currentAttr.type === 6" class="attr-row option-row">
            <label>{{ '选项列表' }}</label>
            <div class="attr-value option-block">
              <SelectionList
                name="data-attr-option"
                :styleList="{ position: 'static', width: '260px', height: '150px' }"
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
              <div class="actions inline-2">
                <button
                  :disabled="currentAttr.options.length === maxAttrOption"
                  title="插入（Insert）&#10;在选中项之后插入新的空项."
                  @click="onInsert(0, 'data-attr-option')"
                >
                  {{ '插入' }}
                </button>
                <button
                  :disabled="currentAttr.options.length === 0"
                  title="删除（Delete）&#10;删除当前选中的项."
                  @click="onDel(0, 'data-attr-option')"
                >
                  {{ '删除' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>


<script>
const { ipcRenderer } = window.require('electron')
const path = window.require('path')
import settings from '@/settings'
import SelectionList from '@/components/SelectionList.vue'

export default {
  name: 'Database',
  components: { SelectionList },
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
      /** @type {Record<string, import('@/types').DataClass[]> | null} 三个数据库的副本，供跨库引用取列表 */
      dbLists: null,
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
    listName() {
      return this.currentMode === 0 ? 'data-item' : 'data-attr'
    },
    quoteClassList() {
      const db = this.currentAttr.quoteDB
      if (!db || db === this.currentDB) return this.dataList
      return (this.dbLists && this.dbLists[db]) || []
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
    this.dbLists = {
      gameDB: this.$store.getters.gameDB,
      storeDB: this.$store.getters.storeDB,
      systemDB: this.$store.getters.systemDB,
    }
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
          if (attr.type !== 5) continue
          if (attr.quoteDB && attr.quoteDB !== this.currentDB) continue
          if (attr.quoteClass >= from) attr.quoteClass += delta
        }
      }
    },
    resetClassRefs(at) {
      for (const dataClass of this.dataList) {
        if (dataClass.copyClass === at) dataClass.copyClass = 0
        for (const attr of dataClass.attr) {
          if (attr.type !== 5) continue
          if (attr.quoteDB && attr.quoteDB !== this.currentDB) continue
          if (attr.quoteClass === at) attr.quoteClass = 0
        }
      }
    },
    shiftItemRefs(classIndex, from, delta) {
      for (const dataClass of this.dataList) {
        for (const attr of dataClass.attr) {
          if (attr.type !== 5 || attr.quoteClass !== classIndex) continue
          if (attr.quoteDB && attr.quoteDB !== this.currentDB) continue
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
          if (attr.quoteDB && attr.quoteDB !== this.currentDB) continue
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
    handleChangeQuoteDB() {
      this.currentAttr.quoteClass = 0
    },
    getQuoteItemList(attr) {
      const db = attr.quoteDB && attr.quoteDB !== this.currentDB ? this.dbLists && this.dbLists[attr.quoteDB] : this.dataList
      if (!db) return []
      return db[attr.quoteClass] ? db[attr.quoteClass].itemList : []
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
.db-layout {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 288px 288px minmax(440px, 1fr);
  gap: 10px;
  padding: 10px;
  min-height: 0;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  padding: 12px;
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
  overflow: hidden;
}

.panel-head {
  flex: 0 0 auto;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.field-row {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-row label {
  position: static;
  width: 36px;
  color: var(--text-muted);
  font-size: 14px;
}

.field-input {
  position: static;
  flex: 1;
  min-width: 0;
}

.actions {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.actions button {
  position: static;
  height: 26px;
  padding: 0;
  font-size: 13px;
}

.inline-2 {
  grid-template-columns: repeat(2, 100px);
}

.note-block {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.note-block label {
  position: static;
  color: var(--text-muted);
  font-size: 13px;
}

.note-block textarea {
  position: static;
  width: 100%;
  height: 110px;
}

.editor-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
}

.toolbar-panel {
  flex: 0 0 auto;
  padding: 8px 12px;
}

.editor-panel {
  flex: 1 1 0;
  min-height: 0;
}

.editor-body {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 4px;
}

.attr-row {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  align-items: start;
  gap: 10px;
  min-height: 30px;
}

.attr-row > label {
  position: static;
  padding-top: 6px;
  text-align: right;
  color: var(--text-muted);
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attr-value {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.attr-value input,
.attr-value select,
.attr-value textarea,
.attr-value button {
  position: static;
}

.w-160 {
  width: 160px;
}

.w-260 {
  width: 260px;
}

.w-460 {
  width: 460px;
  max-width: 100%;
}

.grow {
  flex: 1 1 0;
  min-width: 0;
}

.h-30 {
  height: 30px;
}

.h-150 {
  height: 150px;
}

.single-line {
  padding: 0 8px;
  line-height: 28px;
}

.checkbox {
  width: 18px;
  height: 18px;
  margin: 0;
}

.compact {
  width: 64px;
  height: 26px;
}

.option-block {
  flex-direction: column;
  align-items: flex-start;
}

.db-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
}

.db-toolbar button {
  position: static;
  height: 28px;
  padding: 0 14px;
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
  height: 22px;
  padding: 0 12px;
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
