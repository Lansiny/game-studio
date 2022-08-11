<template>
  <div>
    <!-- 类列表 -->
    <Box x="0px" w="260px" :h="classBoxH + 244 + 'px'" label="数据类">
      <Label x="4px" y="14px">名称</Label>
      <InputText v-model:text="currentClass.label" x="37px" y="10px" w="220px" h="16px" placeholder="<空>" />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-class"
        x="4px"
        y="36px"
        w="calc(100% - 12px)"
        :h="classBoxH + 'px'"
        :list="dataList"
        :emptyItem="dataClassTemplate"
        :max="1000"
        :active="currentClassIndex"
        @onclick="handelSelectClass"
      />
      <Button x="194px" :y="classBoxH + 44 + 'px'" label="更改上限" @click="handleChangeLimit('Class')" />
      <Label x="6px" :y="classBoxH + 54 + 'px'">备注</Label>
      <textarea
        v-model="currentClass.note"
        :style="{ left: '5px', top: classBoxH + 73 + 'px', width: '254px', height: '175px' }"
        spellcheck="false"
        placeholder="<空>"
      ></textarea>
    </Box>
    <!-- 项列表 -->
    <Box v-show="currentMode === 0" x="276px" w="260px" :h="classBoxH + 244 + 'px'" label="数据项">
      <Label x="4px" y="14px">名称</Label>
      <InputText
        v-model:text="currentItem.label"
        x="43px"
        y="10px"
        w="214px"
        h="16px"
        placeholder="<空>"
        :disabled="currentClass.settingMode === 1"
      />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-item"
        x="4px"
        y="36px"
        w="calc(100% - 12px)"
        :h="classBoxH + 'px'"
        :list="currentClass.itemList"
        :emptyItem="dataClassTemplate.itemList[0]"
        :max="10000"
        :active="currentItemIndex"
        @onclick="handelSelectItem"
      />
      <Button x="194px" :y="classBoxH + 44 + 'px'" label="更改上限" @click="handleChangeLimit('Item')" />
      <Label x="6px" :y="classBoxH + 54 + 'px'">备注</Label>
      <textarea
        v-model="currentItem.note"
        :style="{ left: '5px', top: classBoxH + 73 + 'px', width: '254px', height: '175px' }"
        spellcheck="false"
        placeholder="<空>"
      ></textarea>
    </Box>
    <!-- 属性列表 -->
    <Box v-show="currentMode === 1" x="276px" w="260px" :h="classBoxH + 244 + 'px'" label="数据属性">
      <Label x="4px" y="14px">名称</Label>
      <InputText v-model:text="currentAttr.label" x="31px" y="10px" w="226px" h="16px" placeholder="<空>" />
      <SelectionList
        v-if="dataClassTemplate !== null && dataList !== null"
        name="data-item"
        x="4px"
        y="36px"
        w="calc(100% - 12px)"
        :h="classBoxH + 'px'"
        :list="currentClass.attr"
        :emptyItem="dataClassTemplate.attr[0]"
        :max="100"
        :active="currentAttrIndex"
        @onclick="handelSelectAttr"
      />
      <Button x="194px" :y="classBoxH + 44 + 'px'" label="更改上限" @click="handleChangeLimit('Attr')" />
      <Label x="6px" :y="classBoxH + 54 + 'px'">备注</Label>
      <textarea
        v-model="currentAttr.note"
        :style="{ left: '5px', top: classBoxH + 73 + 'px', width: '254px', height: '175px' }"
        spellcheck="false"
        placeholder="<空>"
      ></textarea>
    </Box>
    <!-- 导航 -->
    <Box :x="editBoxX - 8 + 'px'" w="708px" h="44px" label="">
      <Button x="6px" y="10px" padding="10px 5px" :active="currentMode === 0" label="编辑模式" @click="handleChangeToEditMode" />
      <Button
        x="67px"
        y="10px"
        padding="10px 5px"
        :active="currentMode === 1"
        label="定义模式"
        @click="handleChangeToDefineMode"
      />

      <Label v-show="currentMode === 1" :x="140 + 'px'" y="10px">数据项命名方式</Label>
      <select
        v-show="currentMode === 1"
        v-model="currentClass.settingMode"
        :style="{ left: 139 + 'px', top: '26px', width: '110px', height: '18px' }"
      >
        <option :value="0">手动设置</option>
        <option :value="1">关联类型</option>
      </select>

      <InputNumber
        v-show="currentMode === 1 && currentClass.settingMode === 1"
        v-model:number="currentClass.relationClass"
        x="250px"
        y="26px"
        w="40px"
        h="12px"
        :min="0"
        :max="dataList.length - 1"
      />
      <Label v-show="currentMode === 1 && currentClass.settingMode === 1" x="300px" y="28px">
        {{ dataList[currentClass.relationClass] ? '[' + dataList[currentClass.relationClass].label + ']' : '' }}
      </Label>
    </Box>
    <!-- 定义模式 -->
    <Box v-show="currentMode === 1" :x="editBoxX - 8 + 'px'" y="70px" w="708px" :h="classBoxH + 174 + 'px'" label="属性定义">
    </Box>
    <!-- 编辑模式 -->
    <Box v-show="currentMode === 0" :x="editBoxX - 8 + 'px'" y="70px" w="708px" :h="classBoxH + 174 + 'px'" label="项目编辑">
    </Box>
  </div>
</template>

<script>
import settings from '@/settings'
import Box from '@/components/Box.vue'
import SelectionList from '@/components/SelectionList.vue'
import Button from '@/components/Button.vue'
import InputText from '@/components/InputText.vue'
import InputNumber from '@/components/InputNumber.vue'
import Label from '@/components/Label.vue'

export default {
  name: 'Database',
  components: { Box, SelectionList, Button, InputText, InputNumber, Label },
  props: {
    currentDB: {
      type: String,
      required: true,
      default() {
        return 'GameDB'
      },
    },
  },
  data() {
    return {
      test: 1,
      currentClassIndex: 0,
      currentItemIndex: 0,
      currentAttrIndex: 0,
      currentMode: 1,
      innerHeight: 0,
      dataClassTemplate: null,
      dbNname: {
        GameDB: '游戏数据库',
        UserDB: '动态数据库',
        SysDB: '系统数据库',
      },
      dataList: [
        {
          label: '一二三四五六七八九十一二三五六七八',
          note: 'test',
          settingMode: 0,
          relationClass: 0,
          attr: [
            { label: 'a', note: '', type: 0, defaultValue: 0, constraintDir: '', quoteClass: 0, options: [''] },
            { label: 'b', note: '', type: 0, defaultValue: 0, constraintDir: '', quoteClass: 0, options: [''] },
            { label: 'c', note: '', type: 0, defaultValue: 0, constraintDir: '', quoteClass: 0, options: [''] },
          ],
          itemList: [
            { label: '一', note: '11111', value: [0] },
            { label: '二', note: '22222', value: [0] },
            { label: '三', note: '33333', value: [0] },
            { label: '四', note: '44444', value: [0] },
          ],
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
      return this.innerHeight - 440
    },
    editBoxX() {
      return 560
    },
  },
  mounted() {
    this.loadData()
    this.handleResize()
    this.dataClassTemplate = settings.dataClassTemplate
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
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
    handleResize() {
      this.innerHeight = window.innerHeight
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
