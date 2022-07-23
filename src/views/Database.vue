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
            <el-col :span="5">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据类</span>
                      <div class="card-hearder-btn">
                        <Button @click="onChangeLimitBtn('数据类')">更改上限</Button>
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
                      <span class="label-list-name">{{ type.typeName }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 数据项列表 -->
            <el-col v-show="!isAttrDefineMode" :span="5">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据项</span>
                      <div class="card-hearder-btn">
                        <Button @click="onChangeLimitBtn('数据项')">更改上限</Button>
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
                      <span class="label-list-name">{{ item.itemName }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 目前问题，属性删除后数据项无法同步 -->
            <!-- 数据项编辑 -->
            <el-col v-show="!isAttrDefineMode" :span="14">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据项编辑</span>
                    </div>
                  </template>
                  <el-form label-width="140px">
                    <el-form-item v-show="!isAttrDefineMode" label="数据项名称">
                      <el-input
                        ref="itemName"
                        v-model="itemObj.itemName"
                        :style="{ width: '300px' }"
                      />
                    </el-form-item>

                    <div class="box-item-value">
                      <el-form-item
                        v-for="(attr, index) in itemObj.value"
                        v-show="!isAttrDefineMode && attr.attrName !== ''"
                        :key="'attr' + index"
                        :label="attr.attrName"
                      >
                        <el-input-number
                          v-show="!isAttrDefineMode && attr.valueType === 'Number'"
                          v-model="itemObj.value[index].default.valueNumber"
                          :style="{ width: '150px' }"
                          controls-position="right"
                        />
                        <el-input
                          v-show="!isAttrDefineMode && attr.valueType === 'String'"
                          v-model="itemObj.value[index].default.valueString"
                          type="textarea"
                          :style="{ width: '500px' }"
                          :autosize="{ minRows: 1, maxRows: 6 }"
                        />
                        <el-switch
                          v-show="!isAttrDefineMode && attr.valueType === 'Switch'"
                          v-model="itemObj.value[index].default.valueSwitch"
                          active-text="开"
                          inactive-text="关"
                        />
                        <el-select
                          v-show="!isAttrDefineMode && attr.valueType === 'Quote'"
                          v-model="itemObj.value[index].default.valueQuote.typeIndex"
                          placeholder="类型"
                          :style="{ width: '250px' }"
                          filterable
                          @change="selectEditModeQuoteTypeIndex"
                          @visible-change="selectEditModeQuoteTypeIndexClear(index)"
                        >
                          <el-option
                            v-for="(type, index2) in dataList"
                            :key="'quoteTypeIndex' + index2"
                            :label="index2 + '\t' + type.typeName"
                            :value="index2"
                          />
                        </el-select>
                        <el-select
                          v-show="!isAttrDefineMode && attr.valueType === 'Quote'"
                          v-model="itemObj.value[index].default.valueQuote.itemIndex"
                          placeholder="数据项"
                          :style="{ width: '250px' }"
                          filterable
                        >
                          <el-option
                            v-for="(item, index2) in dataList[editModeSelectQuoteTypeIndex]
                              .itemList"
                            :key="'quoteItemIndex' + index2"
                            :label="index2 + '\t' + item.itemName"
                            :value="index2"
                          />
                        </el-select>
                      </el-form-item>
                    </div>

                    <!-- 数据项操作 -->
                    <el-form-item v-show="!isAttrDefineMode" label="数据项操作">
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
            <el-col v-show="isAttrDefineMode" :span="5">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">属性</span>
                      <div class="card-hearder-btn">
                        <Button @click="onChangeLimitBtn('属性')">更改上限</Button>
                      </div>
                    </div>
                  </template>
                  <ul v-show="!isTypeDefineMode">
                    <li
                      v-for="(attr, index) in dataList[selectTypeIndex].attrList"
                      :key="'attr' + index"
                      :class="{ 'li-active': selectAttrIndex === index }"
                      :index="'attr' + index"
                      :title="attr.attrDesc"
                      @click="selectAttr(index)"
                    >
                      <span class="label-list-id">{{ index + '&emsp;' }}</span>
                      <span class="label-list-name">{{ attr.attrName }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 属性定义 -->
            <el-col v-show="isAttrDefineMode" :span="14">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">{{
                        isTypeDefineMode ? '类型定义' : '属性定义'
                      }}</span>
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
                  <el-form label-width="140px">
                    <!-- 类型定义 -->
                    <!-- 类型名称 -->
                    <el-form-item v-show="isTypeDefineMode" label="类型名称">
                      <el-input
                        ref="typeName"
                        v-model="dataList[selectTypeIndex].typeName"
                        :style="{ width: '300px' }"
                      />
                    </el-form-item>
                    <!-- 类型说明 -->
                    <el-form-item v-show="isTypeDefineMode" label="类型说明">
                      <el-input
                        v-model="dataList[selectTypeIndex].typeDesc"
                        type="textarea"
                        :style="{ width: '500px' }"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                      />
                    </el-form-item>
                    <!-- 数据项命名方式 -->
                    <el-form-item v-show="isTypeDefineMode" label="数据项命名">
                      <el-select
                        v-model="dataList[selectTypeIndex].namingType"
                        placeholder="选择创建方式"
                        :style="{ width: '150px' }"
                      >
                        <el-option label="手动命名" value="Manual" />
                        <el-option label="引用数据" value="Quote" />
                      </el-select>
                      <el-input
                        v-show="dataList[selectTypeIndex].namingType === 'Quote'"
                        v-model="dataList[selectTypeIndex].creationMethodQuoteFrom"
                        type="number"
                        :style="{ width: '150px' }"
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
                        :style="{ width: '300px' }"
                      />
                    </el-form-item>

                    <!-- 属性说明 -->
                    <el-form-item v-show="!isTypeDefineMode" label="属性说明">
                      <el-input
                        v-model="attrObj.attrDesc"
                        type="textarea"
                        :style="{ width: '500px' }"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                      />
                    </el-form-item>

                    <!-- 属性值类型 -->
                    <el-form-item v-show="!isTypeDefineMode" label="属性类型">
                      <el-select
                        v-model="attrObj.valueType"
                        :style="{ width: '150px', 'user-select': 'none' }"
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
                    <el-form-item
                      v-show="!isTypeDefineMode && attrObj.valueType === 'Number'"
                      label="默认数值"
                    >
                      <el-input-number
                        ref="attrNumberInput"
                        v-model="attrObj.default.valueNumber"
                        :style="{ width: '150px' }"
                        controls-position="right"
                      />
                    </el-form-item>

                    <!-- String -->
                    <el-form-item
                      v-show="!isTypeDefineMode && attrObj.valueType === 'String'"
                      label="默认字符串"
                    >
                      <el-input
                        ref="attrStringInput"
                        v-model="attrObj.valueString"
                        type="textarea"
                        :style="{ width: '500px' }"
                        :autosize="{ minRows: 1, maxRows: 6 }"
                      />
                    </el-form-item>

                    <!-- Switch -->
                    <el-form-item
                      v-show="!isTypeDefineMode && attrObj.valueType === 'Switch'"
                      label="默认状态"
                    >
                      <el-switch
                        v-model="attrObj.default.valueSwitch"
                        active-text="开"
                        inactive-text="关"
                      />
                    </el-form-item>

                    <!-- Quote -->
                    <el-form-item
                      v-show="!isTypeDefineMode && attrObj.valueType === 'Quote'"
                      label="数据引用于"
                    >
                      <el-select
                        v-model="attrObj.default.valueQuote.typeIndex"
                        placeholder="类型"
                        :style="{ width: '250px' }"
                        filterable
                        @change="selectDefineModeQuoteTypeIndex"
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'quoteTypeIndex' + index"
                          :label="index + '\t' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                      <el-select
                        v-model="attrObj.default.valueQuote.itemIndex"
                        placeholder="数据项"
                        :style="{ width: '250px' }"
                        filterable
                      >
                        <el-option
                          v-for="(item, index) in dataList[defineModeSelectQuoteTypeIndex].itemList"
                          :key="'quoteItemIndex' + index"
                          :label="index + '\t' + item.itemName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>

                    <!-- Select -->
                    <el-form-item
                      v-show="!isTypeDefineMode && attrObj.valueType === 'Select'"
                      label="选项类型"
                    >
                      <el-select v-model="valueSelectObj.selectType" :style="{ width: '150px' }">
                        <el-option label="自定义" value="Manual" />
                        <el-option label="数据项" value="Item" />
                        <el-option label="资源路径" value="Path" />
                      </el-select>
                    </el-form-item>

                    <!-- Select-Item -->
                    <el-form-item
                      v-show="
                        !isTypeDefineMode &&
                        attrObj.valueType === 'Select' &&
                        valueSelectObj.selectType === 'Item'
                      "
                      label="选项引用于"
                    >
                      <el-select
                        v-model="valueSelectObj.typeIndex"
                        placeholder="类型"
                        :style="{ width: '250px' }"
                        filterable
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'valueSelectTypeIndex' + index"
                          :label="index + '&emsp;' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>

                    <!-- Select-Manual -->
                    <el-form-item
                      v-show="
                        !isTypeDefineMode &&
                        attrObj.valueType === 'Select' &&
                        valueSelectObj.selectType === 'Manual'
                      "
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
                      v-show="
                        !isTypeDefineMode &&
                        attrObj.valueType === 'Select' &&
                        valueSelectObj.selectType === 'Manual'
                      "
                      label="选项命名"
                    >
                      <el-input
                        ref="optionName"
                        v-model="valueSelectObj.options[selectAttrOptionIndex]"
                        :style="{ width: '252px' }"
                      />
                    </el-form-item>
                    <el-form-item
                      v-show="
                        !isTypeDefineMode &&
                        attrObj.valueType === 'Select' &&
                        valueSelectObj.selectType === 'Manual'
                      "
                      label="选项操作"
                    >
                      <el-button-group>
                        <el-button @click="attrOptionInsert">插入</el-button>
                        <el-button @click="attrOptionDel">删除</el-button>
                        <el-button :disabled="selectAttrOptionIndex <= 0" @click="attrOptionMoveUp">
                          上移
                        </el-button>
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
                      v-show="
                        !isTypeDefineMode &&
                        attrObj.valueType === 'Select' &&
                        valueSelectObj.selectType === 'Path'
                      "
                      label="资源目录"
                    >
                    </el-form-item>

                    <el-form-item v-show="!isTypeDefineMode" label="属性操作">
                      <el-button-group>
                        <el-button @click="attrCut">剪切</el-button>
                        <el-button @click="attrCopy">复制</el-button>
                        <el-button @click="attrPaste">粘贴</el-button>
                        <el-button @click="attrClaer">重置</el-button>
                      </el-button-group>
                    </el-form-item>
                    <el-form-item v-show="isTypeDefineMode" label="数据类操作">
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
            <el-switch
              v-model="isAttrDefineMode"
              active-text="定义模式"
              inactive-text="编辑模式"
              style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
            />
            <Button @click="onDiscardChanges">重新加载</Button>
            <Button @click="onSaveChanges">保存变更</Button>
          </el-card>
        </el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
import Button from '@/components/Button.vue'

import { ElLoading, ElMessage } from 'element-plus'

import project from '@/project'

const fs = window.require('fs')

export default {
  name: 'Database',
  components: { Menu, Button },
  data() {
    return {
      attrClipboard: null,
      typeClipboard: null,
      itemClipboard: null,
      newLimit: 0,
      currentChangeListType: '',
      isShowcChangeLimit: false,
      isTypeDefineMode: false,
      isAttrDefineMode: false,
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
  },
  mounted() {
    const loading = ElLoading.service({ lock: true, text: '数据读取中...' })
    this.dataTypeTemplate = project.dataTypeTemplate
    this.loadData()
    loading.close()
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
    onDiscardChanges() {
      const loading = ElLoading.service({ lock: true, text: '数据读取中...' })
      this.loadData()
      loading.close()
    },
    onSaveChanges() {
      const loading = ElLoading.service({ lock: true, text: '数据保存中...' })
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
      const loading = ElLoading.service({ lock: true, text: '数据创建中...' })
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
        } else if (num < 0) {
          // 删除
          for (let i = num; i < 0; i++) {
            this.dataList[this.selectTypeIndex].attrList.pop()
          }
          // 判断索引是否出界
          if (this.selectAttrIndex >= this.dataList[this.selectTypeIndex].attrList.length) {
            this.selectAttrIndex = this.dataList[this.selectTypeIndex].attrList.length - 1
          }
        }
      }
      loading.close()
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
    },
    selectEditModeQuoteTypeIndex(index) {
      this.editModeSelectQuoteTypeIndex = index
    },
    selectEditModeQuoteTypeIndexClear(index) {
      this.itemObj.value[index].default.itemIndex = 0
    },
    seleteAttrType(type) {
      this.seleteAttrTypeIndex = type
    },
    selectAttrTypeFocus(flag) {
      if (!flag) {
        if (!this.isTypeDefineMode) {
          if (this.seleteAttrTypeIndex === 'Number') {
            this.$refs['attrNumberInput'].focus()
          }
          if (this.seleteAttrTypeIndex === 'String') {
            this.$refs['attrStringInput'].focus()
          }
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

.el-select .el-input__inner {
  user-select: none;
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

.box-item-value {
}

.attr-option-list {
  border: 1px solid #eaedf1;
  width: 250px;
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
  }
}
</style>
