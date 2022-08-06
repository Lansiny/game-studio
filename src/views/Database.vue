<template>
  <el-container style="height: 100vh">
    <el-main v-if="dataList !== null">
      <el-row :gutter="4">
        <!-- 类型列表 -->
        <el-col :span="6">
          <div class="box-list">
            <div class="card-header">
              <span class="card-hearder-label">类型</span>
              <div class="card-hearder-btn">
                <button @click="onChangeLimitBtn('类型')">更改上限</button>
              </div>
            </div>
            <ul>
              <li
                v-for="(type, index) in dataList"
                :key="'typeList' + index"
                :class="{
                  'li-active': currentType === index,
                  'li-focus': currentListFocus.ulName === '类型' && currentListFocus.liIndex === index,
                }"
                :title="type.typeDesc ? type.typeDesc : index + '&emsp;' + ellipsis(type.typeName)"
                tabindex="-1"
                @click="selectType(index)"
                @dblclick="handlelistdblclik(index, '类型')"
                @keydown.ctrl.x="typeCut"
                @keydown.ctrl.c="typeCopy"
                @keydown.ctrl.v="typePaste"
                @keydown.delete="typeClear"
              >
                <span class="label-list-id">{{ index + '&emsp;' }}</span>
                <span class="label-list-name">{{ ellipsis(type.typeName) }}</span>
              </li>
            </ul>
          </div>
        </el-col>

        <!-- 条目和属性列表 -->
        <el-col :span="6">
          <!-- 条目列表 -->

          <!-- 属性列表 -->
        </el-col>

        <!-- 控件栏 -->
        <el-col :span="12">
          <!-- 条目编辑-->

          <!-- 类型定义 -->

          <!-- 属性定义 -->
        </el-col>
      </el-row>
      <!-- 更改上限 -->
      <el-dialog
        v-model="isShowcChangeLimit"
        top="30vh"
        :title="currentChangeListName"
        width="500px"
        @opened="$refs['changeLimitInput'].focus()"
      >
        <el-form>
          <el-form-item label="数量上限">
            <el-input-number
              ref="changeLimitInput"
              v-model="newLimit"
              :min="1"
              :max="10000"
              value-on-clear="min"
              :style="{ width: '150px' }"
              controls-position="right"
              :disabled="dataList[currentType].namingType === 'Quote'"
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
    <el-footer style="" v-if="dataList !== null" height="42px">
      <el-row>
        <el-col :span="6">
          <div style="float: left">
            <el-divider direction="vertical" />
            <el-switch v-model="isDefineMode" active-text="定义" inactive-text="编辑" width="36px" />
            <el-divider direction="vertical" />
            <el-switch
              v-model="isTypeDefineMode"
              active-text="类型"
              inactive-text="属性"
              width="36px"
              :disabled="!isDefineMode"
            />
            <el-divider direction="vertical" />
          </div>
        </el-col>
        <el-col :span="18">
          <div style="float: right">
            <el-divider direction="vertical" />
            <button @click="onSaveChanges">确定</button>
            <button @click="onDiscardChanges">重置</button>
            <el-divider direction="vertical" />
          </div>
        </el-col>
      </el-row>
    </el-footer>
  </el-container>
</template>

<script>
import { ElLoading } from 'element-plus'

import settings from '@/settings'

export default {
  name: 'Database',
  props: {
    currentDB: {
      type: String,
      required: true,
      validator(value) {
        return ['GameDB', 'ActiveDB', 'SystemDB'].includes(value)
      },
      default() {
        return 'GameDB'
      },
    },
  },
  data() {
    return {
      dbNname: {
        GameDB: '游戏数据库',
        ActiveDB: '动态数据库',
        SystemDB: '系统数据库',
      },
      currentListFocus: {
        ulName: '条目',
        liIndex: 0,
      },
      isTypeDefineMode: false,
      isDefineMode: false,
      currentEditMode: 'Item',
      listNameMaxLength: 0,
      attrClipboard: null,
      typeClipboard: null,
      itemClipboard: null,
      newLimit: 0,
      currentChangeListName: '',
      isShowcChangeLimit: false,
      currentEditItemAttr: 0,
      currentType: 0,
      currentItem: 0,
      currentAttr: 0,
      currentAttrOption: 0,
      currentAttrValueType: '',
      defineModeSelectItemTypeIndex: 0,
      defineModeSelectAssetsType: '',
      dataList: null,
      dataTypeTemplate: null,
    }
  },
  computed: {
    valueSelectObj() {
      return this.dataList[this.currentType].attrList[this.currentAttr].default.valueSelect
    },
    attrObj() {
      return this.dataList[this.currentType].attrList[this.currentAttr]
    },
    itemObj() {
      return this.dataList[this.currentType].itemList[this.currentItem]
    },
    itemAttrEditList() {
      return this.itemObj.value.filter(attr => {
        return attr.attrName !== ''
      })
    },
  },
  mounted() {
    this.handleResize()
    this.loadData()
    this.dataTypeTemplate = settings.dataTypeTemplate
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    handleResize() {
      this.listNameMaxLength = ((document.body.clientWidth / 24) * 6 - 80) / 16
    },
    handleListdblclik(index, listName) {
      if (listName === '类型') {
        this.isDefineMode = true
        this.isTypeDefineMode = true
        this.selectType(index)
      }
      if (listName === '属性' && this.isTypeDefineMode === false) {
        this.isDefineMode = false
        this.isTypeDefineMode = false
        this.currentListFocus.ulName = '条目'
        this.currentListFocus.liIndex = 0
      }
      if (listName === '属性' && this.isTypeDefineMode === true) {
        this.isDefineMode = true
        this.isTypeDefineMode = false
        this.currentListFocus.ulName = '属性'
        this.currentListFocus.liIndex = 0
      }
      if (listName === '条目') {
        this.isDefineMode = true
        this.isTypeDefineMode = false
        this.currentListFocus.ulName = '属性'
        this.currentListFocus.liIndex = 0
      }
    },
    loadData() {
      this.dataList = [JSON.parse(JSON.stringify(settings.dataTypeTemplate))]
      console.log(this.dataList)
      // if (this.currentDB ==='GameDB') {
      // } else if (this.currentDB === 'ActiveDB') {
      // } else if (this.currentDB === 'SystemDB') {
      // }
    },
    saveData() {
      // if (this.currentDB === 'GameDB') {
      // } else if (this.currentDB === 'ActiveDB') {
      // } else if (this.currentDB === 'SystemDB') {
      // }
    },
    ellipsis(str) {
      const maxLength = this.listNameMaxLength
      if (!str) return ''
      if (str.length > maxLength) {
        return str.slice(0, maxLength - 1) + '...'
      }
      return str
    },
    handleAttrNameChange() {
      for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
        this.dataList[this.currentType].itemList[i].value[this.currentAttr].attrName = this.attrObj.attrName
      }
    },
    handleAttrDescChange() {
      for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
        this.dataList[this.currentType].itemList[i].value[this.currentAttr].attrDesc = this.attrObj.attrDesc
      }
    },
    handleValueTypeChange(type) {
      this.currentAttrValueType = type
      for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
        this.dataList[this.currentType].itemList[i].value[this.currentAttr].valueType = this.attrObj.valueType
        const { ...template } = this.attrObj.default
        if (type === 'Number') {
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueNumber = template.valueNumber
        }
        if (type === 'String') {
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueString = template.valueString
        }
        if (type === 'Switch') {
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSwitch = template.valueSwitch
        }
        if (type === 'Select') {
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect = template.valueSelect
        }
        if (type === 'Quote') {
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueQuote = template.valueQuote
        }
      }
    },
    handleValueSelectChange(type) {
      for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
        const { ...template } = this.attrObj.default
        this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect.selectType =
          template.valueSelect.selectType
      }
      if (this.valueSelectObj.selectType === 'Item') {
        for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
          const { ...template } = this.attrObj.default
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect.typeIndex =
            template.valueSelect.typeIndex
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect.itemDefaultIndex =
            template.valueSelect.itemDefaultIndex
        }
      }
      if (this.valueSelectObj.selectType === 'Manual') {
        for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
          const { ...template } = this.attrObj.default
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect.optionDefaultIndex =
            template.valueSelect.optionDefaultIndex
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect.options =
            template.valueSelect.options
        }
      }
      if (this.valueSelectObj.selectType === 'Assets') {
        for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
          const { ...template } = this.attrObj.default
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect.assetsType =
            template.valueSelect.assetsType
          this.dataList[this.currentType].itemList[i].value[this.currentAttr].default.valueSelect.assetsDir =
            template.valueSelect.assetsDir
        }
      }
    },
    refreshItemList() {
      if (this.dataList[this.currentType].namingType === 'Quote') {
        const index = this.dataList[this.currentType].namingQuoteFrom
        this.newLimit = this.dataList[index].itemList.length
        this.currentChangeListName = '条目'
        this.saveChangeLimit()
        for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
          this.dataList[this.currentType].itemList[i].itemName = this.dataList[index].itemList[i].itemName
        }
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
      this.currentChangeListName = changeType
      if (changeType === '类型') {
        this.newLimit = this.dataList.length
      }
      if (changeType === '条目') {
        this.newLimit = this.dataList[this.currentType].itemList.length
      }
      if (changeType === '属性') {
        this.newLimit = this.dataList[this.currentType].attrList.length
      }
    },
    saveChangeLimit() {
      if (this.currentChangeListName === '类型') {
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
          if (this.currentType >= this.dataList.length) {
            this.currentType = this.dataList.length - 1
          }
        }
      }
      if (this.currentChangeListName === '条目') {
        const num = this.newLimit - this.dataList[this.currentType].itemList.length
        if (num > 0) {
          // 新建
          for (let i = 0; i < num; i++) {
            const { ...template } = this.dataTypeTemplate.itemList[0]
            const [...template2] = this.dataList[this.currentType].attrList
            template.value = template2
            this.dataList[this.currentType].itemList.push(template)
          }
        } else if (num < 0) {
          // 删除
          for (let i = num; i < 0; i++) {
            this.dataList[this.currentType].itemList.pop()
          }
          // 判断索引是否出界
          if (this.currentItem >= this.dataList[this.currentType].itemList.length) {
            this.currentItem = this.dataList[this.currentType].itemList.length - 1
          }
        }
      }
      if (this.currentChangeListName === '属性') {
        // FIX 条目属性绑定有问题
        const num = this.newLimit - this.dataList[this.currentType].attrList.length
        if (num > 0) {
          // 新建
          for (let i = 0; i < num; i++) {
            const { ...template } = this.dataTypeTemplate.attrList[0]
            this.dataList[this.currentType].attrList.push(template)
          }
          //更新条目
          for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
            for (let j = 0; j < num; j++) {
              const { ...template } = this.dataTypeTemplate.attrList[0]
              this.dataList[this.currentType].itemList[i].value.push(template)
            }
          }
        } else if (num < 0) {
          // 删除
          for (let i = num; i < 0; i++) {
            this.dataList[this.currentType].attrList.pop()
          }
          // 判断索引是否出界
          if (this.currentAttr >= this.dataList[this.currentType].attrList.length) {
            this.currentAttr = this.dataList[this.currentType].attrList.length - 1
          }
          //更新条目
          for (let i = 0; i < this.dataList[this.currentType].itemList.length; i++) {
            for (let j = num; j < 0; j++) {
              this.dataList[this.currentType].itemList[i].value.pop()
            }
          }
        }
      }
      this.isShowcChangeLimit = false
      this.currentChangeListName = ''
      this.newLimit = 0
    },
    attrClear() {
      const { ...template } = this.dataTypeTemplate.attrList[0]
      this.dataList[this.currentType].attrList[this.currentAttr] = template
    },
    attrCut() {
      const { ...tmp } = this.attrObj
      this.attrClipboard = tmp
      this.attrClear()
    },
    attrCopy() {
      const { ...tmp } = this.attrObj
      this.attrClipboard = tmp
    },
    attrPaste() {
      const { ...tmp } = this.attrClipboard
      this.dataList[this.currentType].attrList[this.currentAttr] = tmp
    },
    typeClear() {
      const { ...template } = this.dataTypeTemplate
      this.dataList[this.currentType] = template
    },
    typeCut() {
      const { ...tmp } = this.dataList[this.currentType]
      this.typeClipboard = tmp
      this.typeClear()
    },
    typeCopy() {
      const { ...tmp } = this.dataList[this.currentType]
      this.typeClipboard = tmp
    },
    typePaste() {
      const { ...tmp } = this.typeClipboard
      this.dataList[this.currentType] = tmp
    },
    itemClear() {
      const { ...template } = this.dataTypeTemplate.itemList[0]
      const [...template2] = this.dataList[this.currentType].attrList
      template.value = template2
      this.dataList[this.currentType].itemList[this.currentItem] = template
    },
    itemCut() {
      const { ...tmp } = this.itemObj
      this.itemClipboard = tmp
      this.itemClear()
    },
    itemCopy() {
      const { ...tmp } = this.itemObj
      this.itemClipboard = tmp
    },
    itemPaste() {
      const { ...tmp } = this.itemClipboard
      this.dataList[this.currentType].itemList[this.currentItem] = tmp
    },
    selectType(index) {
      if (this.currentType !== index) {
        this.currentItem = 0
        this.currentAttr = 0
        this.currentAttrOption = 0
      }
      this.currentType = index
      this.currentListFocus.ulName = '类型'
      this.currentListFocus.liIndex = index
    },
    selectItem(index) {
      this.currentItem = index
      this.currentListFocus.ulName = '条目'
      this.currentListFocus.liIndex = index
    },
    selectAttr(index) {
      if (this.currentAttr !== index) {
        this.currentAttrOption = 0
      }
      this.currentAttr = index
      this.currentListFocus.ulName = '属性'
      this.currentListFocus.liIndex = index
    },
    selectDefineModeSelectAssetsType(type) {
      if (this.defineModeSelectAssetsType !== type) {
        this.attrObj.default.valueSelect.assetsDir = ''
      }
      this.defineModeSelectAssetsType = type
      this.handleValueSelectChange('Assets')
    },
    selectDefineModeSelectItemTypeIndex(index) {
      if (this.defineModeSelectItemTypeIndex !== index) {
        this.attrObj.default.valueSelect.itemDefaultIndex = 0
      }
      this.defineModeSelectItemTypeIndex = index
      this.handleValueSelectChange('Item')
    },
    selectAttrTypeFocus(flag) {
      if (!flag) {
        if (this.currentAttrValueType === 'Number') {
          this.$refs['attrNumberInput'].focus()
        }
        if (this.currentAttrValueType === 'String') {
          this.$refs['attrStringInput'].focus()
        }
      }
    },
    selectAttrOption(index) {
      this.currentAttrOption = index
      this.$refs['optionName'].focus()
    },
    attrOptionInsert() {
      const index = this.currentAttrOption
      this.valueSelectObj.options.splice(index + 1, 0, '')
      this.currentAttrOption = index + 1
      this.selectAttrOption(this.currentAttrOption, 'optionName')
      this.handleValueSelectChange()
    },
    attrOptionDel() {
      const index = this.currentAttrOption
      this.valueSelectObj.options.splice(index, 1)
      if (index > 0 && index === this.valueSelectObj.options.length) {
        this.currentAttrOption = index - 1
      }
      this.selectAttrOption(this.currentAttrOption, 'optionName')
      this.handleValueSelectChange()
    },
    attrOptionMoveDown() {
      const index = this.currentAttrOption
      const temp = this.valueSelectObj.options[index]
      if (index < this.valueSelectObj.options.length - 1) {
        this.valueSelectObj.options.splice(index, 1)
        this.valueSelectObj.options.splice(index + 1, 0, temp)
        this.currentAttrOption = index + 1
      }
      this.selectAttrOption(this.currentAttrOption, 'optionName')
      this.handleValueSelectChange()
    },
    attrOptionMoveUp() {
      const index = this.currentAttrOption
      const temp = this.valueSelectObj.options[index]
      if (index > 0) {
        this.valueSelectObj.options.splice(index, 1)
        this.valueSelectObj.options.splice(index - 1, 0, temp)
        this.currentAttrOption = index - 1
      }
      this.selectAttrOption(this.currentAttrOption, 'optionName')
      this.handleValueSelectChange()
    },
  },
}
</script>

<style lang="scss" scoped>
.el-row {
  height: 100%;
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
    float: right;
  }
  .card-hearder-label {
    display: block;
    width: 100px;
    user-select: none;
  }
}
.title {
  display: block;
  margin-top: 3px;
  font-size: 18px;
}
.tips {
  margin: 5px;
  display: inline-block;
  width: 290px;
  line-height: normal;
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
  li:hover {
    background-color: #f3f5f8;
  }
  li:active {
    background-color: #b9c2d0;
    color: #fff;
  }
}

.box-list {
  width: 100%;
  height: 100%;
  border: 1px solid #a0a0a0;
  ul {
    overflow-y: auto;
    li {
      font-family: '宋体';
      padding: 1px 0;
      font-size: 14px;
      user-select: none;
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
      background-color: #b9c2d0;
      color: #fff;
    }
    .li-active:hover {
      background-color: #b9c2d0;
      color: #fff;
    }
    .li-focus {
      background-color: var(--el-color-primary);
    }
    .li-focus:hover {
      background-color: var(--el-color-primary);
    }
    .li-disabled {
      background-color: #fff;
      color: var(--el-disabled-text-color);
    }
    .li-disabled:hover {
      background-color: #fff;
      color: var(--el-disabled-text-color);
    }
    .li-disabled:active {
      background-color: #fff;
      color: var(--el-disabled-text-color);
    }
  }
}
</style>
