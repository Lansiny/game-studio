<template>
  <div>
    <el-container class="container">
      <el-aside>
        <Menu active-index="/Database"></Menu>
      </el-aside>
      <el-container>
        <el-main>
          <el-row v-if="dataList !== null" :gutter="4">
            <!-- 类型列表 -->
            <el-col :span="6">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据类</span>
                      <div class="card-hearder-btn">
                        <el-button @click="onChangeLimitBtn('数据类')">更改上限</el-button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(type, index) in dataList"
                      :key="'type' + index"
                      :class="{ 'li-active': selectTypeIndex === index }"
                      :index="'type' + index"
                      :title="type.typeDesc"
                      @click="selectType(index)"
                    >
                      <span class="label-list-id">{{ index + '&emsp;' }}</span>
                      <span class="label-list-name">{{ ellipsis(type.typeName) }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 数据项列表 -->
            <el-col v-if="!isAttrDefineMode" :span="6">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据项</span>
                      <div class="card-hearder-btn">
                        <el-button @click="onChangeLimitBtn('数据项')">更改上限</el-button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(item, index) in dataList[selectTypeIndex].itemList"
                      :key="'item' + index"
                      :class="{ 'li-active': selectItemIndex === index }"
                      :index="'item' + index"
                      @click="selectItem(index)"
                    >
                      <span class="label-list-id">{{ index + '&emsp;' }}</span>
                      <span class="label-list-name">{{ ellipsis(item.itemName) }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 目前问题，属性设置更改后数据项无法同步 -->
            <!-- 数据项编辑 v-show="!isAttrDefineMode"-->
            <el-col v-if="!isAttrDefineMode" :span="12">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px', height: '100%', 'overflow-y': 'auto' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据项编辑</span>
                    </div>
                  </template>
                  <el-form :inline="true" label-width="130px" label-position="top">
                    <el-form-item label="数据项名称">
                      <el-input ref="itemName" v-model="itemObj.itemName" :style="{ width: '280px' }" />
                    </el-form-item>
                    <el-divider />
                    <el-form-item v-for="(attr, index) in itemAttrEditList" :key="'attr' + index" :label="attr.attrName">
                      <el-input-number
                        v-if="attr.valueType === 'Number'"
                        v-model="itemObj.value[index].default.valueNumber"
                        :style="{ width: '135px' }"
                        controls-position="right"
                      />
                      <el-input
                        v-if="attr.valueType === 'String'"
                        v-model="itemObj.value[index].default.valueString"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 1, maxRows: 6 }"
                      />
                      <el-switch
                        v-if="attr.valueType === 'Switch'"
                        v-model="itemObj.value[index].default.valueSwitch"
                        width="36px"
                        active-text="是"
                        inactive-text="否"
                        style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
                      />
                      <el-select
                        v-if="attr.valueType === 'Quote'"
                        v-model="itemObj.value[index].default.valueQuote.typeIndex"
                        placeholder="类型"
                        :style="{ width: '280px' }"
                        filterable
                        @change="selectEditModeQuoteTypeIndex"
                        @visible-change="selectEditModeQuoteTypeIndexClear(index)"
                      >
                        <el-option
                          v-for="(type, index2) in dataList"
                          :key="'quoteTypeIndex' + index2"
                          :label="'类型 ' + index2 + '\t&emsp;' + type.typeName"
                          :value="index2"
                        />
                      </el-select>
                      <el-select
                        v-if="attr.valueType === 'Quote'"
                        v-model="itemObj.value[index].default.valueQuote.itemIndex"
                        placeholder="数据项"
                        :style="{ width: '280px' }"
                        filterable
                      >
                        <el-option
                          v-for="(item, index2) in dataList[editModeSelectQuoteTypeIndex].itemList"
                          :key="'quoteItemIndex' + index2"
                          :label="'数据项 ' + index2 + '\t&emsp;' + item.itemName"
                          :value="index2"
                        />
                      </el-select>

                      <el-select
                        v-if="attr.valueType === 'Select' && attr.default.valueSelect.selectType === 'Manual'"
                        v-model="itemObj.value[index].default.valueSelect.optionDefaultIndex"
                        placeholder="选项"
                        :style="{ width: '280px' }"
                        filterable
                      >
                        <el-option
                          v-for="(option, index2) in itemObj.value[index].default.valueSelect.options"
                          :key="'manualOptionIndex' + index2"
                          :label="index2 + '\t&emsp;' + option"
                          :value="index2"
                        />
                      </el-select>

                      <el-select
                        v-if="attr.valueType === 'Select' && attr.default.valueSelect.selectType === 'Item'"
                        v-model="itemObj.value[index].default.valueSelect.optionDefaultIndex"
                        placeholder="选项"
                        :style="{ width: '280px' }"
                        filterable
                      >
                        <el-option
                          v-for="(option, index2) in dataList[attr.default.valueSelect.typeIndex].itemList"
                          :key="'ItemOptionIndex' + index2"
                          :label="index2 + '\t&emsp;' + option.itemName"
                          :value="index2"
                        />
                      </el-select>
                      <!-- 还差资源路径选择 -->
                    </el-form-item>

                    <el-divider />
                    <!-- 数据项操作 -->
                    <el-form-item v-if="!isAttrDefineMode" label="数据项操作">
                      <el-button-group>
                        <el-button @click="itemCut">剪切</el-button>
                        <el-button @click="itemCopy">复制</el-button>
                        <el-button @click="itemPaste">粘贴</el-button>
                        <el-button @click="itemClaer">重置</el-button>
                      </el-button-group>
                    </el-form-item>
                  </el-form>
                </el-card>
              </div>
            </el-col>

            <!-- 属性列表 -->
            <el-col v-if="isAttrDefineMode" :span="6">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">属性</span>
                      <div class="card-hearder-btn">
                        <el-button @click="onChangeLimitBtn('属性')">更改上限</el-button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(attr, index) in dataList[selectTypeIndex].attrList"
                      :key="'attr' + index"
                      :class="{ 'li-active': selectAttrIndex === index, 'li-disabled': isTypeDefineMode }"
                      :index="'attr' + index"
                      :title="attr.attrDesc"
                      @click="selectAttr(index)"
                    >
                      <span class="label-list-id">{{ index + '&emsp;' }}</span>
                      <span class="label-list-name">{{ ellipsis(attr.attrName) }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 属性定义 -->
            <el-col v-if="isAttrDefineMode" :span="12">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">{{ isTypeDefineMode ? '类型定义' : '属性定义' }}</span>
                      <div class="card-hearder-btn">
                        <el-switch
                          v-model="isTypeDefineMode"
                          active-text="类型定义"
                          inactive-text="属性定义"
                          style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
                        />
                      </div>
                    </div>
                  </template>
                  <el-form label-width="120px">
                    <!-- 类型定义 -->
                    <!-- 类型名称 -->
                    <el-form-item v-show="isTypeDefineMode" label="类型名称">
                      <el-input ref="typeName" v-model="dataList[selectTypeIndex].typeName" :style="{ width: '280px' }" />
                    </el-form-item>
                    <!-- 类型说明 -->
                    <el-form-item v-if="isTypeDefineMode" label="类型说明">
                      <el-input
                        v-model="dataList[selectTypeIndex].typeDesc"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                      />
                    </el-form-item>
                    <!-- 数据项命名方式 -->
                    <el-form-item v-if="isTypeDefineMode" label="数据项命名">
                      <el-select
                        v-model="dataList[selectTypeIndex].namingType"
                        placeholder="选择创建方式"
                        :style="{ width: '140px' }"
                      >
                        <el-option label="手动命名" value="Manual" />
                        <el-option label="引用数据" value="Quote" />
                      </el-select>
                      <el-input
                        v-if="dataList[selectTypeIndex].namingType === 'Quote'"
                        v-model="dataList[selectTypeIndex].creationMethodQuoteFrom"
                        type="number"
                        :style="{ width: '140px' }"
                      >
                        <template #prepend>类型</template>
                      </el-input>
                    </el-form-item>

                    <!-- 属性定义 -->
                    <!-- 属性名称 -->
                    <el-form-item v-show="!isTypeDefineMode" label="属性名称">
                      <el-input
                        ref="attrName"
                        v-model="attrObj.attrName"
                        placeholder="建议小于七个字"
                        :style="{ width: '280px' }"
                        @change="refreshItem"
                      />
                    </el-form-item>
                    <!-- 属性说明 -->
                    <el-form-item v-if="!isTypeDefineMode" label="属性说明">
                      <el-input
                        v-model="attrObj.attrDesc"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                        @change="refreshItem"
                      />
                    </el-form-item>

                    <el-divider v-if="!isTypeDefineMode" />
                    <!-- 属性值类型 -->
                    <el-form-item v-if="!isTypeDefineMode" label="属性类型">
                      <el-select
                        v-model="attrObj.valueType"
                        :style="{ width: '140px', 'user-select': 'none' }"
                        @change="seleteAttrType"
                        @visible-change="selectAttrTypeFocus"
                      >
                        <el-option label="数值" value="Number" />
                        <el-option label="字符串" value="String" />
                        <el-option label="开关" value="Switch" />
                        <el-option label="引用数据" value="Quote" />
                        <el-option label="指定选项" value="Select" />
                      </el-select>
                    </el-form-item>

                    <!-- Number -->
                    <el-form-item v-show="!isTypeDefineMode && attrObj.valueType === 'Number'" label="默认数值">
                      <el-input-number
                        ref="attrNumberInput"
                        v-model="attrObj.default.valueNumber"
                        :style="{ width: '135px' }"
                        @change="refreshItem"
                      />
                    </el-form-item>

                    <!-- String -->
                    <el-form-item v-show="!isTypeDefineMode && attrObj.valueType === 'String'" label="默认字符串">
                      <el-input
                        ref="attrStringInput"
                        v-model="attrObj.default.valueString"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 1, maxRows: 6 }"
                        resize="horizontal"
                        @change="refreshItem"
                      />
                    </el-form-item>

                    <!-- Switch -->
                    <el-form-item v-if="!isTypeDefineMode && attrObj.valueType === 'Switch'" label="默认状态">
                      <el-switch
                        v-model="attrObj.default.valueSwitch"
                        width="36px"
                        active-text="是"
                        inactive-text="否"
                        style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
                        @change="refreshItem"
                      />
                    </el-form-item>

                    <!-- Quote -->
                    <el-form-item v-if="!isTypeDefineMode && attrObj.valueType === 'Quote'" label="数据引用于">
                      <el-select
                        v-model="attrObj.default.valueQuote.typeIndex"
                        placeholder="类型"
                        :style="{ width: '280px' }"
                        filterable
                        @change="selectDefineModeQuoteTypeIndex"
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'quoteTypeIndex' + index"
                          :label="'类型 ' + index + '\t&emsp;' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                      <el-select
                        v-model="attrObj.default.valueQuote.itemIndex"
                        placeholder="数据项"
                        :style="{ width: '280px' }"
                        filterable
                        @change="refreshItem"
                      >
                        <el-option
                          v-for="(item, index) in dataList[defineModeSelectQuoteTypeIndex].itemList"
                          :key="'quoteItemIndex' + index"
                          :label="'数据项 ' + index + '\t&emsp;' + item.itemName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>

                    <!-- Select -->
                    <el-form-item v-if="!isTypeDefineMode && attrObj.valueType === 'Select'" label="选项类型">
                      <el-select v-model="valueSelectObj.selectType" :style="{ width: '140px' }" @change="refreshItem">
                        <el-option label="自定义" value="Manual" />
                        <el-option label="引用数据项" value="Item" />
                        <el-option label="资源路径" value="Path" />
                      </el-select>
                    </el-form-item>

                    <!-- Select-Item -->
                    <el-form-item
                      v-if="!isTypeDefineMode && attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Item'"
                      label="数据项引用于"
                    >
                      <el-select
                        v-model="valueSelectObj.typeIndex"
                        placeholder="类型"
                        :style="{ width: '280px' }"
                        filterable
                        @change="refreshItem"
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'valueSelectTypeIndex' + index"
                          :label="'类型 ' + index + '\t&emsp;' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>

                    <!-- Select-Manual -->
                    <el-form-item
                      v-if="!isTypeDefineMode && attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Manual'"
                      label="选项列表"
                    >
                      <ul class="attr-option-list">
                        <li
                          v-for="(option, index) in valueSelectObj.options"
                          :key="'attrOptions' + index"
                          :class="{
                            'li-active': selectAttrOptionIndex === index,
                          }"
                          :index="'attrOptions' + index"
                          @click="selectAttrOption(index)"
                        >
                          <span class="attr-option-id">{{ index + '&emsp;' }}</span>
                          <span class="attr-option-name">{{ option }}</span>
                        </li>
                      </ul>
                    </el-form-item>
                    <el-form-item
                      v-if="!isTypeDefineMode && attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Manual'"
                      label="选项命名"
                    >
                      <el-input
                        ref="optionName"
                        v-model="valueSelectObj.options[selectAttrOptionIndex]"
                        :style="{ width: '282px' }"
                        @change="refreshItem"
                      />
                    </el-form-item>
                    <el-form-item
                      v-if="!isTypeDefineMode && attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Manual'"
                      label="选项操作"
                    >
                      <el-button-group>
                        <el-button @click="attrOptionInsert">插入</el-button>
                        <el-button @click="attrOptionDel">删除</el-button>
                        <el-button :disabled="selectAttrOptionIndex <= 0" @click="attrOptionMoveUp"> 上移 </el-button>
                        <el-button
                          :disabled="selectAttrOptionIndex >= valueSelectObj.options.length - 1"
                          @click="attrOptionMoveDown"
                        >
                          下移
                        </el-button>
                      </el-button-group>
                    </el-form-item>
                    <!-- Select-Path -->
                    <el-form-item
                      v-if="!isTypeDefineMode && attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Path'"
                      label="资源目录"
                    >
                      暂未开放
                    </el-form-item>
                    <!-- 还差资源路径选择 -->
                    <el-divider v-if="!isTypeDefineMode" />
                    <el-form-item v-if="!isTypeDefineMode" label="属性操作">
                      <el-button-group>
                        <el-button @click="attrCut">剪切</el-button>
                        <el-button @click="attrCopy">复制</el-button>
                        <el-button @click="attrPaste">粘贴</el-button>
                        <el-button @click="attrClaer">重置</el-button>
                      </el-button-group>
                    </el-form-item>
                    <el-form-item v-if="isTypeDefineMode" label="数据类操作">
                      <el-button-group>
                        <el-button @click="typeCut">剪切</el-button>
                        <el-button @click="typeCopy">复制</el-button>
                        <el-button @click="typePaste">粘贴</el-button>
                        <el-button @click="typeClaer">重置</el-button>
                      </el-button-group>
                    </el-form-item>
                  </el-form>
                </el-card>
              </div>
            </el-col>
          </el-row>
          <!-- 更改上限 -->
          <el-dialog
            v-model="isShowcChangeLimit"
            top="30vh"
            :title="currentChangeListType"
            width="500px"
            @opened="$refs['changeLimitInput'].focus()"
          >
            <el-form>
              <el-form-item label="数量上限">
                <el-input-number
                  ref="changeLimitInput"
                  v-model="newLimit"
                  :min="1"
                  :max="9999"
                  value-on-clear="min"
                  :style="{ width: '150px' }"
                  controls-position="right"
                  @keyup.enter="saveChangeLimit"
                />
              </el-form-item>
            </el-form>
            <template #footer>
              <span>
                <el-button @click="isShowcChangeLimit = false">取消</el-button>
                <el-button type="primary" @click="saveChangeLimit">确定</el-button>
              </span>
            </template>
          </el-dialog>
        </el-main>
        <el-footer height="42px">
          <el-card v-if="dataList !== null" :body-style="{ padding: '5px' }">
            &emsp;
            <el-switch
              v-model="isAttrDefineMode"
              active-text="定义模式"
              inactive-text="编辑模式"
              style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
            />&nbsp;
            <el-divider direction="vertical" />
            <el-button-group>
              <el-button @click="onDiscardChanges">全部还原</el-button>
              <el-button @click="refreshItem">刷新数据</el-button>
              <el-button @click="onSaveChanges">保存变更</el-button>
            </el-button-group>
          </el-card>
        </el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'

import { ElLoading } from 'element-plus'

import project from '@/project'

const fs = window.require('fs')

export default {
  name: 'Database',
  components: { Menu },
  data() {
    return {
      listNameMaxLength: 0,
      attrClipboard: null,
      typeClipboard: null,
      itemClipboard: null,
      newLimit: 0,
      currentChangeListType: '',
      isShowcChangeLimit: false,
      isTypeDefineMode: false,
      isAttrDefineMode: true,
      currentEditItemAttr: 0,
      seleteAttrTypeIndex: '',
      selectTypeIndex: 0,
      selectItemIndex: 0,
      editModeSelectQuoteTypeIndex: 0,
      defineModeSelectQuoteTypeIndex: 0,
      selectAttrIndex: 0,
      selectAttrOptionIndex: 0,
      dataTypeTemplate: null,
      dataList: null,
    }
  },
  computed: {
    valueSelectObj() {
      return this.dataList[this.selectTypeIndex].attrList[this.selectAttrIndex].default.valueSelect
    },
    attrObj() {
      return this.dataList[this.selectTypeIndex].attrList[this.selectAttrIndex]
    },
    itemObj() {
      return this.dataList[this.selectTypeIndex].itemList[this.selectItemIndex]
    },
    itemAttrEditList() {
      return this.itemObj.value.filter(attr => {
        return attr.attrName !== ''
      })
    },
  },
  mounted() {
    // const loading = ElLoading.service({ lock: true, text: '数据读取中...' })
    this.listNameMaxLength = ((document.body.clientWidth / 24) * 6 - 50) / 16
    window.addEventListener('resize', () => {
      this.listNameMaxLength = ((document.body.clientWidth / 24) * 6 - 50) / 16
    })
    this.dataTypeTemplate = project.dataTypeTemplate
    this.loadData()
    // loading.close()
  },
  methods: {
    loadData() {
      const database = JSON.parse(fs.readFileSync(project.dataPath, 'utf-8'))
      this.dataList = database.dataList
    },
    saveData() {
      // test
      const database = JSON.parse(fs.readFileSync(project.dataPath, 'utf-8'))
      database.dataList = this.dataList
      fs.writeFileSync(project.dataPath, JSON.stringify(database))
      // window.localStorage.setItem('dataList', JSON.stringify(this.dataList))
    },
    ellipsis(str) {
      const maxLength = this.listNameMaxLength
      if (!str) return ''
      if (str.length > maxLength) {
        return str.slice(0, maxLength - 1) + '...'
      }
      return str
    },
    refreshItem() {
      for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].attrName = this.attrObj.attrName
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].attrDesc = this.attrObj.attrDesc
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].valueType = this.attrObj.valueType
        const { ...template } = this.attrObj.default
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default = template
      }
    },
    onDiscardChanges() {
      const loading = ElLoading.service({ lock: true, text: '正在读取...' })
      this.loadData()
      loading.close()
    },
    onSaveChanges() {
      const loading = ElLoading.service({ lock: true, text: '正在写入...' })
      this.saveData()
      loading.close()
    },
    onChangeLimitBtn(changeType) {
      this.isShowcChangeLimit = true
      this.currentChangeListType = changeType
      if (changeType === '数据类') {
        this.newLimit = this.dataList.length
      }
      if (changeType === '数据项') {
        this.newLimit = this.dataList[this.selectTypeIndex].itemList.length
      }
      if (changeType === '属性') {
        this.newLimit = this.dataList[this.selectTypeIndex].attrList.length
      }
    },
    saveChangeLimit() {
      if (this.currentChangeListType === '数据类') {
        const num = this.newLimit - this.dataList.length
        if (num > 0) {
          // 新建
          for (let i = 0; i < num; i++) {
            const { ...template } = this.dataTypeTemplate
            this.dataList.push(template)
          }
        } else if (num < 0) {
          // 删除
          for (let i = num; i < 0; i++) {
            this.dataList.pop()
          }
          // 判断索引是否出界
          if (this.selectTypeIndex >= this.dataList.length) {
            this.selectTypeIndex = this.dataList.length - 1
          }
        }
      }
      if (this.currentChangeListType === '数据项') {
        const num = this.newLimit - this.dataList[this.selectTypeIndex].itemList.length
        if (num > 0) {
          // 新建
          for (let i = 0; i < num; i++) {
            const { ...template } = this.dataTypeTemplate.itemList[0]
            const [...template2] = this.dataList[this.selectTypeIndex].attrList
            template.value = template2
            this.dataList[this.selectTypeIndex].itemList.push(template)
          }
        } else if (num < 0) {
          // 删除
          for (let i = num; i < 0; i++) {
            this.dataList[this.selectTypeIndex].itemList.pop()
          }
          // 判断索引是否出界
          if (this.selectItemIndex >= this.dataList[this.selectTypeIndex].itemList.length) {
            this.selectItemIndex = this.dataList[this.selectTypeIndex].itemList.length - 1
          }
        }
      }
      if (this.currentChangeListType === '属性') {
        const num = this.newLimit - this.dataList[this.selectTypeIndex].attrList.length
        if (num > 0) {
          // 新建
          for (let i = 0; i < num; i++) {
            const { ...template } = this.dataTypeTemplate.attrList[0]
            this.dataList[this.selectTypeIndex].attrList.push(template)
          }
          //更新数据项
          for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
            for (let j = 0; j < num; j++) {
              const { ...template } = this.dataTypeTemplate.attrList[0]
              this.dataList[this.selectTypeIndex].itemList[i].value.push(template)
              console.log(this.dataList[this.selectTypeIndex].itemList[i].value)
            }
          }
        } else if (num < 0) {
          // 删除
          for (let i = num; i < 0; i++) {
            this.dataList[this.selectTypeIndex].attrList.pop()
          }
          // 判断索引是否出界
          if (this.selectAttrIndex >= this.dataList[this.selectTypeIndex].attrList.length) {
            this.selectAttrIndex = this.dataList[this.selectTypeIndex].attrList.length - 1
          }
          //更新数据项
          for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
            for (let j = num; j < 0; j++) {
              this.dataList[this.selectTypeIndex].itemList[i].value.pop()
            }
          }
        }
      }
      this.isShowcChangeLimit = false
      this.currentChangeListType = ''
      this.newLimit = 0
    },
    attrClaer() {
      const { ...template } = this.dataTypeTemplate.attrList[0]
      this.dataList[this.selectTypeIndex].attrList[this.selectAttrIndex] = template
    },
    attrCut() {
      const { ...tmp } = this.attrObj
      this.attrClipboard = tmp
      this.attrClaer()
    },
    attrCopy() {
      const { ...tmp } = this.attrObj
      this.attrClipboard = tmp
    },
    attrPaste() {
      const { ...tmp } = this.attrClipboard
      this.dataList[this.selectTypeIndex].attrList[this.selectAttrIndex] = tmp
    },
    typeClaer() {
      const { ...template } = this.dataTypeTemplate
      this.dataList[this.selectTypeIndex] = template
    },
    typeCut() {
      const { ...tmp } = this.dataList[this.selectTypeIndex]
      this.typeClipboard = tmp
      this.typeClaer()
    },
    typeCopy() {
      const { ...tmp } = this.dataList[this.selectTypeIndex]
      this.typeClipboard = tmp
    },
    typePaste() {
      const { ...tmp } = this.typeClipboard
      this.dataList[this.selectTypeIndex] = tmp
    },
    itemClaer() {
      const { ...template } = this.dataTypeTemplate.itemList[0]
      const [...template2] = this.dataList[this.selectTypeIndex].attrList
      template.value = template2
      this.dataList[this.selectTypeIndex].itemList[this.selectItemIndex] = template
    },
    itemCut() {
      const { ...tmp } = this.dataList[this.selectTypeIndex].itemList[this.selectItemIndex]
      this.itemClipboard = tmp
      this.itemClaer()
    },
    itemCopy() {
      const { ...tmp } = this.dataList[this.selectTypeIndex].itemList[this.selectItemIndex]
      this.itemClipboard = tmp
    },
    itemPaste() {
      const { ...tmp } = this.itemClipboard
      this.dataList[this.selectTypeIndex].itemList[this.selectItemIndex] = tmp
    },
    selectType(index) {
      this.selectTypeIndex = index
      this.selectItemIndex = 0
      this.selectAttrIndex = 0
      this.selectAttrOptionIndex = 0
      if (this.isTypeDefineMode) {
        this.$refs['typeName'].focus()
      }
    },
    selectItem(index) {
      this.selectItemIndex = index
      if (!this.isAttrDefineMode) {
        this.$refs['itemName'].focus()
      }
    },
    selectDefineModeQuoteTypeIndex(index) {
      this.defineModeSelectQuoteTypeIndex = index
      this.attrObj.default.itemIndex = 0
      this.refreshItem()
    },
    selectEditModeQuoteTypeIndex(index) {
      this.editModeSelectQuoteTypeIndex = index
    },
    selectEditModeQuoteTypeIndexClear(index) {
      this.itemObj.value[index].default.itemIndex = 0
    },
    seleteAttrType(type) {
      this.seleteAttrTypeIndex = type
      this.refreshItem()
    },
    selectAttrTypeFocus(flag) {
      if (!flag) {
        if (this.seleteAttrTypeIndex === 'Number') {
          this.$refs['attrNumberInput'].focus()
        }
        if (this.seleteAttrTypeIndex === 'String') {
          this.$refs['attrStringInput'].focus()
        }
      }
    },
    selectAttr(index) {
      this.selectAttrIndex = index
      this.selectAttrOptionIndex = 0
      this.$refs['attrName'].focus()
    },
    selectAttrOption(index) {
      this.selectAttrOptionIndex = index
      this.$refs['optionName'].focus()
      this.refreshItem()
    },
    attrOptionInsert() {
      const index = this.selectAttrOptionIndex
      this.valueSelectObj.options.splice(index + 1, 0, '')
      this.selectAttrOptionIndex = index + 1
      this.selectAttrOption(this.selectAttrOptionIndex, 'optionName')
    },
    attrOptionDel() {
      const index = this.selectAttrOptionIndex
      this.valueSelectObj.options.splice(index, 1)
      if (index > 0 && index === this.valueSelectObj.options.length) {
        this.selectAttrOptionIndex = index - 1
      }
      this.selectAttrOption(this.selectAttrOptionIndex, 'optionName')
    },
    attrOptionMoveDown() {
      const index = this.selectAttrOptionIndex
      const temp = this.valueSelectObj.options[index]

      if (index < this.valueSelectObj.options.length - 1) {
        this.valueSelectObj.options.splice(index, 1)
        this.valueSelectObj.options.splice(index + 1, 0, temp)
        this.selectAttrOptionIndex = index + 1
      }
      this.selectAttrOption(this.selectAttrOptionIndex, 'optionName')
    },
    attrOptionMoveUp() {
      const index = this.selectAttrOptionIndex
      const temp = this.valueSelectObj.options[index]
      if (index > 0) {
        this.valueSelectObj.options.splice(index, 1)
        this.valueSelectObj.options.splice(index - 1, 0, temp)
        this.selectAttrOptionIndex = index - 1
      }
      this.selectAttrOption(this.selectAttrOptionIndex, 'optionName')
    },
  },
}
</script>

<style lang="less" scoped>
.el-row {
  height: 100%;
}

.container {
  height: 100vh;
  .el-aside {
    padding: 0;
    width: 36px;
    background-color: var(--el-menu-bg-color);
  }
  .el-main {
    padding: 4px;
    height: 100vh;
    background-color: #eaedf1;
  }
  .el-footer {
    padding: 0 4px;
    margin-bottom: 4px;
    background-color: #eaedf1;
  }
}

.el-card {
  height: 100%;
  width: 100%;
  border: 0;
}

.el-select-dropdown__item {
  user-select: none;
}
.el-divider--horizontal {
  margin: 10px 0;
}
.el-form-item {
  margin: 5px;
  margin-left: 5px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 26px;
  .card-hearder-btn {
    display: block;
    float: left;
  }
  .card-hearder-label {
    display: block;
    float: left;
    width: 100px;
    user-select: none;
    margin-top: 6px;
  }
}

.attr-option-list {
  border: 1px solid #eaedf1;
  width: 280px;
  height: 180px;
  border-radius: 5px;
  li {
    font-family: '宋体';
    padding: 1px 0;
    margin: 0;
    font-size: 14px;
    user-select: none;
    border-radius: 4px;
    line-height: normal;
    .attr-option-id {
      display: inline-block;
      padding-left: 4px;
      width: 35px;
      text-align: right;
      line-height: normal;
    }
    .attr-option-name {
      display: inline-block;
      text-align: left;
      line-height: normal;
    }
  }
}

.box-list {
  width: 100%;
  height: 100%;
  ul {
    overflow-y: auto;
    li {
      font-family: '宋体';
      padding: 1px 0;
      font-size: 14px;
      user-select: none;
      border-radius: 4px;

      // white-space: nowrap;
      // overflow: hidden;
      // text-overflow: ellipsis;
      .label-list-id {
        display: inline-block;
        padding: 0 4px;
        width: 40px;
        text-align: right;
      }
      .label-list-name {
        display: inline-block;
        padding-left: 0;
        text-align: left;
      }
    }
    li:hover {
      background-color: #f3f5f8;
    }
    li:active {
      background-color: #b9c2d0;
      color: #fff;
    }
    .li-active {
      background-color: var(--el-menu-active-color);
      color: #fff;
    }
    .li-active:hover {
      background-color: var(--el-menu-active-color);
      color: #fff;
    }
    .li-disabled {
      background-color: #fff;
      color: #b9c2d0;
    }
    .li-disabled:hover {
      background-color: #fff;
      color: #b9c2d0;
    }
    .li-disabled:active {
      background-color: #fff;
      color: #b9c2d0;
    }
  }
}
</style>
