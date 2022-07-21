<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Database"></Menu></el-aside>
      <el-container>
        <el-main>
          <el-row :gutter="4">
            <!-- 类型列表 -->
            <el-col :span="5">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据类型</span>
                      <div class="card-hearder-btn">
                        <Button @click="changeLimitOfType">更改上限</Button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(type, index) in dataList"
                      :key="'type' + index"
                      :class="{ liActive: selectTypeIndex === index }"
                      :index="'type' + index"
                      @click="selectType(index)"
                    >
                      <span class="label-list-id">{{ index + '&emsp;' }}</span>
                      <span class="label-list-name">{{ type.typeName }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 条目列表 -->
            <el-col v-show="!isDefineMode" :span="5">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">数据条目</span>
                      <div class="card-hearder-btn">
                        <Button @click="changeLimitOfItem">更改上限</Button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(item, index) in dataList[selectTypeIndex].itemList"
                      :key="'item' + index"
                      :class="{ liActive: selectItemIndex === index }"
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

            <!-- 条目编辑 -->
            <el-col v-show="!isDefineMode" :span="14">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">条目编辑</span>
                    </div>
                  </template>
                </el-card>
              </div>
            </el-col>

            <!-- 属性列表 -->
            <el-col v-show="isDefineMode" :span="5">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">属性列表</span>
                      <div class="card-hearder-btn">
                        <Button @click="changeLimitOfAttr">更改上限</Button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(attr, index) in dataList[selectTypeIndex].attrList"
                      :key="'attr' + index"
                      :class="{ liActive: selectAttrIndex === index }"
                      :index="'attr' + index"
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
            <el-col v-show="isDefineMode" :span="14">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">属性定义</span>
                    </div>
                  </template>
                  <el-form
                    :model="dataList[selectTypeIndex].attrList[selectAttrIndex]"
                    label-width="120px"
                  >
                    <!-- 条目创建 -->
                    <!-- <el-form-item label="条目创建方式">
                      <el-select
                        v-model="dataList[selectTypeIndex].attrList[selectAttrIndex].namingType"
                        placeholder="请选择..."
                        :style="{ width: '150px' }"
                      >
                        <el-option label="手动创建" value="Manual" />
                        <el-option label="从数据库引用" value="Quote" />
                      </el-select>
                      <el-input
                        v-show="
                          dataList[selectTypeIndex].attrList[selectAttrIndex].namingType === 'Quote'
                        "
                        v-model="
                          dataList[selectTypeIndex].attrList[selectAttrIndex]
                            .creationMethodQuoteFrom
                        "
                        type="number"
                        :style="{ width: '150px' }"
                      >
                        <template #prepend>类型</template>
                      </el-input>
                    </el-form-item> -->

                    <!-- 属性名称 -->
                    <el-form-item label="属性名称">
                      <el-input
                        v-model="dataList[selectTypeIndex].attrList[selectAttrIndex].attrName"
                        :style="{ width: '300px' }"
                      />
                    </el-form-item>

                    <!-- 说明 -->
                    <el-form-item label="属性说明">
                      <el-input
                        v-model="dataList[selectTypeIndex].attrList[selectAttrIndex].attrDesc"
                        type="textarea"
                        :style="{ width: '500px' }"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                      />
                    </el-form-item>

                    <!-- 值类型 -->
                    <el-form-item label="属性类型">
                      <el-select
                        v-model="dataList[selectTypeIndex].attrList[selectAttrIndex].valueType"
                        :style="{ width: '150px' }"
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
                      v-show="
                        dataList[selectTypeIndex].attrList[selectAttrIndex].valueType === 'Number'
                      "
                      label="默认数值"
                    >
                      <el-input-number
                        v-model="
                          dataList[selectTypeIndex].attrList[selectAttrIndex].default.valueNumber
                        "
                        :style="{ width: '150px' }"
                        controls-position="right"
                      />
                    </el-form-item>

                    <!-- String -->
                    <el-form-item
                      v-show="
                        dataList[selectTypeIndex].attrList[selectAttrIndex].valueType === 'String'
                      "
                      label="默认字符串"
                    >
                      <el-input
                        v-model="dataList[selectTypeIndex].attrList[selectAttrIndex].valueString"
                        type="textarea"
                        :style="{ width: '500px' }"
                        :autosize="{ minRows: 1, maxRows: 6 }"
                      />
                    </el-form-item>

                    <!-- Switch -->
                    <el-form-item
                      v-show="
                        dataList[selectTypeIndex].attrList[selectAttrIndex].valueType === 'Switch'
                      "
                      label="默认状态"
                    >
                      <el-switch
                        v-model="
                          dataList[selectTypeIndex].attrList[selectAttrIndex].default.valueSwitch
                        "
                        active-text="开启"
                        inactive-text="关闭"
                      />
                    </el-form-item>

                    <!-- Quote -->
                    <el-form-item
                      v-show="
                        dataList[selectTypeIndex].attrList[selectAttrIndex].valueType === 'Quote'
                      "
                      label="数据引用于"
                    >
                      <el-select
                        v-model="
                          dataList[selectTypeIndex].attrList[selectAttrIndex].default.typeIndex
                        "
                        placeholder="类型"
                        :style="{ width: '250px' }"
                        filterable
                        @change="selectDefineModeQuoteTypeIndex"
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'quoteTypeIndex' + index"
                          :label="index + '&emsp;' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                      <el-select
                        v-model="
                          dataList[selectTypeIndex].attrList[selectAttrIndex].default.itemIndex
                        "
                        placeholder="条目"
                        :style="{ width: '250px' }"
                        filterable
                      >
                        <el-option
                          v-for="(item, index) in dataList[defineModeSelectQuoteTypeIndex].itemList"
                          :key="'quoteItemIndex' + index"
                          :label="index + '&emsp;' + item.itemName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>

                    <!-- Select -->
                    <el-form-item
                      v-show="
                        dataList[selectTypeIndex].attrList[selectAttrIndex].valueType === 'Select'
                      "
                      label="选项类型"
                    >
                      <el-select
                        v-model="
                          dataList[selectTypeIndex].attrList[selectAttrIndex].default.valueSelect
                            .selectType
                        "
                        :style="{ width: '150px' }"
                      >
                        <el-option label="自定义" value="Manual" />
                        <el-option label="数据条目" value="Item" />
                        <el-option label="资源路径" value="Path" />
                      </el-select>
                    </el-form-item>

                    <!-- Select-Item -->
                    <el-form-item
                      v-show="
                        dataList[selectTypeIndex].attrList[selectAttrIndex].default.valueSelect
                          .selectType === 'Item'
                      "
                      label="选项引用于"
                    >
                      <el-select
                        v-model="
                          dataList[selectTypeIndex].attrList[selectAttrIndex].default.valueSelect
                            .typeIndex
                        "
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
                        dataList[selectTypeIndex].attrList[selectAttrIndex].default.valueSelect
                          .selectType === 'Manual'
                      "
                      label="设置选项"
                    >
                    </el-form-item>

                    <!-- Select-Path -->
                    <el-form-item
                      v-show="
                        dataList[selectTypeIndex].attrList[selectAttrIndex].default.valueSelect
                          .selectType === 'Path'
                      "
                      label="资源目录"
                    >
                    </el-form-item>
                  </el-form>
                </el-card>
              </div>
            </el-col>
          </el-row>
        </el-main>
        <el-footer height="42px">
          <el-card :body-style="{ padding: '5px' }">
            <el-switch
              v-model="isDefineMode"
              active-text="定义模式"
              inactive-text="编辑模式"
              style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
            />
            <Button>保存更改</Button>
          </el-card>
        </el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'
import Button from '@/components/Button.vue'
export default {
  name: 'Database',
  components: { Menu, Button },
  data() {
    return {
      isChange: false,
      isDefineMode: true,
      selectTypeIndex: 0,
      selectItemIndex: 0,
      defineModeSelectQuoteTypeIndex: 0,
      selectAttrIndex: 0,
      dataList: [
        {
          typeName: '职业设定',
          typeDesc: '',
          namingType: 'Manual',
          creationMethodQuoteFrom: 0,
          attrList: [
            {
              attrName: '体力上限',
              attrDesc: '',
              valueType: 'Number',
              default: {
                valueQuote: {
                  typeIndex: 0,
                  itemIndex: 0,
                },
                valueNumber: 100,
                valueString: '',
                valueSwitch: false,
                valueSelect: {},
              },
            },
            {
              attrName: '攻击力',
              attrDesc: '',
              valueType: 'Number',
              default: {
                valueQuote: {
                  typeIndex: 0,
                  itemIndex: 0,
                },
                valueNumber: 10,
                valueString: '',
                valueSwitch: false,
                valueSelect: {},
              },
            },
          ],
          itemList: [
            {
              itemName: '战士',
              valueList: [],
            },
            {
              itemName: '法师',
            },
          ],
        },
        {
          typeName: '角色设定',
          typeDesc: '',
          namingType: 'Manual',
          creationMethodQuoteFrom: 0,
          attrList: [
            {
              attrName: '名称',
              attrDesc: '',
              valueType: 'String',
              default: {
                valueQuote: {
                  typeIndex: 0,
                  itemIndex: 0,
                },
                valueNumber: 0,
                valueString: '无名',
                valueSwitch: false,
                valueSelect: {},
              },
            },
            {
              attrName: '昵称',
              attrDesc: '',
              valueType: 'String',
              default: {
                valueQuote: {
                  typeIndex: 0,
                  itemIndex: 0,
                },
                valueNumber: 0,
                valueString: '',
                valueSwitch: false,
                valueSelect: {},
              },
            },
            {
              attrName: '简介',
              attrDesc: '',
              valueType: 'String',
              default: {
                valueQuote: {
                  typeIndex: 0,
                  itemIndex: 0,
                },
                valueNumber: 0,
                valueString: '',
                valueSwitch: false,
                valueSelect: {},
              },
            },
            {
              attrName: '职业',
              attrDesc: '',
              valueType: 'Select',
              default: {
                valueQuote: {
                  typeIndex: 0,
                  itemIndex: 0,
                },
                valueNumber: 0,
                valueString: '',
                valueSwitch: false,
                valueSelect: {
                  selectType: 'Manual',
                  typeIndex: 0,
                  options: {},
                },
              },
            },
          ],
          itemList: [
            {
              itemName: '星野星河',
              valueList: [],
            },
            {
              itemName: '铃木晴子',
            },
            {
              itemName: '咪可',
            },
          ],
        },
      ],
    }
  },
  methods: {
    onSaveOfDefine() {
      console.log('submit!')
    },
    selectType(index) {
      this.selectTypeIndex = index
      this.selectItemIndex = 0
      this.selectAttrIndex = 0
    },
    selectItem(index) {
      this.selectItemIndex = index
    },
    selectDefineModeQuoteTypeIndex(index) {
      this.defineModeSelectQuoteTypeIndex = index
      this.form.value.quoteItemIndex = 0
    },
    selectAttr(index) {
      this.selectAttrIndex = index
    },
    changeLimitOfType() {},
    changeLimitOfItem() {},
    changeLimitOfAttr() {},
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
    // padding-left: 4px;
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
    width: 70px;
    user-select: none;
    margin-top: 6px;
  }
}

.box-list {
  // float: left;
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
        padding: 0 5px;
        width: 40px;
        text-align: right;
      }
      .label-list-name {
        display: inline-block;
        padding: 0 5px;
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
    .liActive {
      background-color: var(--el-menu-active-color);
      color: #fff;
    }
    .liActive:hover {
      background-color: var(--el-menu-active-color);
      color: #fff;
    }
  }
}
</style>
