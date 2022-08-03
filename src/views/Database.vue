<template>
  <div>
    <el-container class="container">
      <el-aside><Menu active-index="/Database"></Menu></el-aside>
      <el-container>
        <el-header height="42px">
          <el-card v-if="dataList !== null" :body-style="{ padding: '5px 10px', 'font-size': '15px' }">
            <el-row>
              <el-col :span="3">
                <span class="title">{{ currentDB }}</span>
              </el-col>
              <el-col :span="13">
                <el-divider direction="vertical" />
                <el-button-group>
                  <el-button type="primary" plain @click="onSaveChanges">保存</el-button>
                  <el-button type="danger" plain @click="onDiscardChanges">还原</el-button>
                </el-button-group>
                <el-divider direction="vertical" />
                {{ currentListFocus.ulName + '操作' }}
                <el-button-group v-if="currentListFocus.ulName === '类型'">
                  <el-button type="warning" plain @click="typeCut">剪切</el-button>
                  <el-button type="success" plain @click="typeCopy">复制</el-button>
                  <el-button type="warning" plain @click="typePaste">粘贴</el-button>
                  <el-button type="danger" plain @click="typeClear">清空</el-button>
                </el-button-group>
                <el-button-group v-if="currentListFocus.ulName === '属性'">
                  <el-button type="warning" plain @click="attrCut">剪切</el-button>
                  <el-button type="success" plain @click="attrCopy">复制</el-button>
                  <el-button type="warning" plain @click="attrPaste">粘贴</el-button>
                  <el-button type="danger" plain @click="attrClear">清空</el-button>
                </el-button-group>
                <el-button-group v-if="currentListFocus.ulName === '条目'">
                  <el-button type="warning" plain @click="itemCut">剪切</el-button>
                  <el-button type="success" plain @click="itemCopy">复制</el-button>
                  <el-button type="warning" plain @click="itemPaste">粘贴</el-button>
                  <el-button type="danger" plain @click="itemClear">清空</el-button>
                </el-button-group>
              </el-col>
              <el-col :span="8">
                <div style="float: right">
                  <el-divider direction="vertical" />
                  <el-select
                    v-model="currentDB"
                    placeholder="选择数据库"
                    :style="{ width: '120px' }"
                    @change="handleDatabaseChange"
                  >
                    <el-option label="游戏数据库" value="游戏数据库" />
                    <el-option label="动态数据库" value="动态数据库" />
                    <el-option label="系统数据库" value="系统数据库" />
                  </el-select>
                  <el-divider direction="vertical" />
                  <el-switch
                    v-model="isDefineMode"
                    active-text="定义"
                    inactive-text="编辑"
                    width="36px"
                    style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
                  />
                  <el-divider direction="vertical" />
                  <el-switch
                    v-model="isTypeDefineMode"
                    active-text="类型"
                    inactive-text="属性"
                    width="36px"
                    style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
                    :disabled="!isDefineMode"
                  />
                </div>
              </el-col>
            </el-row>
          </el-card>
        </el-header>
        <el-main>
          <el-row v-if="dataList !== null" :gutter="4">
            <!-- 类型列表 -->
            <el-col :span="6">
              <div class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">类型</span>
                      <div class="card-hearder-btn">
                        <el-button type="info" plain @click="onChangeLimitBtn('类型')">更改上限</el-button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(type, index) in dataList"
                      :key="'type' + index"
                      :class="{
                        'li-active': selectTypeIndex === index,
                        'li-focus': currentListFocus.ulName === '类型' && currentListFocus.liIndex === index,
                      }"
                      :title="type.typeDesc"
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
                </el-card>
              </div>
            </el-col>

            <!-- 条目和属性列表 -->
            <el-col :span="6">
              <!-- 条目列表 -->
              <div v-if="!isDefineMode" class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">条目</span>
                      <div class="card-hearder-btn">
                        <el-button type="info" plain @click="refreshItemList"> 刷新 </el-button>
                        <el-button type="info" plain @click="onChangeLimitBtn('条目')">更改上限</el-button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(item, index) in dataList[selectTypeIndex].itemList"
                      :key="'item' + index"
                      :class="{
                        'li-active': selectItemIndex === index,
                        'li-focus': currentListFocus.ulName === '条目' && currentListFocus.liIndex === index,
                      }"
                      tabindex="-1"
                      :title="itemObj.itemDesc"
                      @click="selectItem(index)"
                      @dblclick="handlelistdblclik(index, '条目')"
                      @keydown.ctrl.x="itemCut"
                      @keydown.ctrl.c="itemCopy"
                      @keydown.ctrl.v="itemPaste"
                      @keydown.delete="itemClear"
                    >
                      <span class="label-list-id">{{ index + '&emsp;' }}</span>
                      <span class="label-list-name">{{ ellipsis(item.itemName) }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>

              <!-- 属性列表 -->
              <div v-if="isDefineMode" class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">属性</span>
                      <div class="card-hearder-btn">
                        <el-button type="info" plain @click="onChangeLimitBtn('属性')">更改上限</el-button>
                      </div>
                    </div>
                  </template>
                  <ul>
                    <li
                      v-for="(attr, index) in dataList[selectTypeIndex].attrList"
                      :key="'attr' + index"
                      :class="{
                        'li-active': selectAttrIndex === index,
                        'li-focus': currentListFocus.ulName === '属性' && currentListFocus.liIndex === index,
                      }"
                      :title="attr.attrDesc"
                      tabindex="-1"
                      @click="selectAttr(index)"
                      @dblclick="handlelistdblclik(index, '属性')"
                      @keydown.ctrl.x="attrCut"
                      @keydown.ctrl.c="attrCopy"
                      @keydown.ctrl.v="attrPaste"
                      @keydown.delete="attrClear"
                    >
                      <span class="label-list-id">{{ index + '&emsp;' }}</span>
                      <span class="label-list-name">{{ ellipsis(attr.attrName) }}</span>
                    </li>
                  </ul>
                </el-card>
              </div>
            </el-col>

            <!-- 控件栏 -->
            <el-col :span="12">
              <!-- 条目编辑-->
              <div v-if="!isDefineMode" class="box-list">
                <el-card :body-style="{ padding: '5px', height: '100%', 'overflow-y': 'auto' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">条目编辑</span>
                    </div>
                  </template>
                  <el-form :inline="true" label-width="130px" label-position="top">
                    <el-form-item label="条目名称">
                      <el-input
                        ref="itemName"
                        v-model="itemObj.itemName"
                        :style="{ width: '280px' }"
                        :disabled="dataList[selectTypeIndex].namingType === 'Quote'"
                      />
                    </el-form-item>
                    <el-form-item label="注释">
                      <el-input
                        v-model="itemObj.itemDesc"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 1, maxRows: 6 }"
                      />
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
                        placeholder="条目"
                        :style="{ width: '280px' }"
                        filterable
                      >
                        <el-option
                          v-for="(item, index2) in dataList[editModeSelectQuoteTypeIndex].itemList"
                          :key="'quoteItemIndex' + index2"
                          :label="'条目 ' + index2 + '\t&emsp;' + item.itemName"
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
                  </el-form>
                </el-card>
              </div>

              <!-- 类型定义 -->
              <div v-if="isDefineMode && isTypeDefineMode" class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">类型定义</span>
                    </div>
                  </template>
                  <el-form label-width="120px">
                    <!-- 类型名称 -->
                    <el-form-item label="类型名称">
                      <el-input ref="typeName" v-model="dataList[selectTypeIndex].typeName" :style="{ width: '280px' }" />
                    </el-form-item>
                    <!-- 类型说明 -->
                    <el-form-item label="注释">
                      <el-input
                        v-model="dataList[selectTypeIndex].typeDesc"
                        placeholder="鼠标停留在列表上时会出现提示，留空则不显示。"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                      />
                    </el-form-item>
                    <!-- 条目命名方式 -->
                    <el-form-item label="条目命名">
                      <el-select
                        v-model="dataList[selectTypeIndex].namingType"
                        placeholder="选择创建方式"
                        :style="{ width: '140px' }"
                      >
                        <el-option label="手动命名" value="Manual" />
                        <el-option label="引用条目" value="Quote" />
                      </el-select>
                    </el-form-item>
                    <!-- 选择引用的类型 -->
                    <el-form-item v-if="dataList[selectTypeIndex].namingType === 'Quote'" label="类型选择">
                      <el-select
                        v-model="dataList[selectTypeIndex].namingQuoteFrom"
                        placeholder="类型"
                        :style="{ width: '280px' }"
                        filterable
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'itemNamingIndex' + index"
                          :label="'类型 ' + index + '\t&emsp;' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                      <span class="tips" style="color: var(--el-color-danger)">
                        ※ 1. 若选择引用命名方式，此类型条目的数量和名称无法再手动更改，并需要刷新列表重新创建和命名条目。
                      </span>
                      <span class="tips" style="color: var(--el-color-warning)">
                        ※ 2. 若更改此处的引用的类型，需要手动刷新此类型的条目列表。
                      </span>
                      <span class="tips" style="color: var(--el-color-warning)">
                        ※ 3. 每次更改引用类型的条目名称或数量后，需要手动刷新此类型的条目列表。
                      </span>
                      <span class="tips" style="color: var(--el-color-success)">
                        ※ 4. 如果是不小心点错，则不要刷新条目列表。
                      </span>
                    </el-form-item>
                  </el-form>
                </el-card>
              </div>
              <!-- 属性定义 -->
              <div v-if="isDefineMode && !isTypeDefineMode" class="box-list">
                <el-card :body-style="{ padding: '5px' }">
                  <template #header>
                    <div class="card-header">
                      <span class="card-hearder-label">属性定义</span>
                    </div>
                  </template>
                  <el-form label-width="120px">
                    <!-- 属性名称 -->
                    <el-form-item label="属性名称">
                      <el-input
                        ref="attrName"
                        v-model="attrObj.attrName"
                        placeholder="留空则不在条目编辑界面显示"
                        :style="{ width: '280px' }"
                        @change="handleAttrNameChange"
                      />
                    </el-form-item>
                    <!-- 属性说明 -->
                    <el-form-item label="注释">
                      <el-input
                        v-model="attrObj.attrDesc"
                        placeholder="鼠标停留在列表上时会出现提示，留空则不显示。"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 2, maxRows: 6 }"
                        @change="handleAttrDescChange"
                      />
                    </el-form-item>
                    <!-- 属性值类型 -->
                    <el-form-item label="属性类型">
                      <el-select
                        v-model="attrObj.valueType"
                        :style="{ width: '140px', 'user-select': 'none' }"
                        @change="handleValueTypeChange"
                        @visible-change="selectAttrTypeFocus"
                      >
                        <el-option label="数值" value="Number" />
                        <el-option label="字符串" value="String" />
                        <el-option label="开关" value="Switch" />
                        <el-option label="引用条目" value="Quote" />
                        <el-option label="创建选项" value="Select" />
                      </el-select>
                      <span class="tips" style="color: var(--el-color-success)">※ 更改此项会保留已有条目设置。</span>
                    </el-form-item>

                    <el-divider />
                    <!-- Number -->
                    <el-form-item v-show="attrObj.valueType === 'Number'" label="默认数值">
                      <el-input-number ref="attrNumberInput" v-model="attrObj.default.valueNumber" :style="{ width: '135px' }" />
                    </el-form-item>

                    <!-- String -->
                    <el-form-item v-show="attrObj.valueType === 'String'" label="默认字符串">
                      <el-input
                        ref="attrStringInput"
                        v-model="attrObj.default.valueString"
                        type="textarea"
                        :style="{ width: '280px' }"
                        :autosize="{ minRows: 1, maxRows: 6 }"
                        resize="horizontal"
                      />
                    </el-form-item>

                    <!-- Switch -->
                    <el-form-item v-show="attrObj.valueType === 'Switch'" label="默认状态">
                      <el-switch
                        v-model="attrObj.default.valueSwitch"
                        width="36px"
                        active-text="是"
                        inactive-text="否"
                        style="--el-switch-on-color: #b9c2d0; --el-switch-off-color: #b9c2d0"
                      />
                    </el-form-item>

                    <!-- Quote -->
                    <el-form-item v-show="attrObj.valueType === 'Quote'" label="默认引用类型">
                      <el-select
                        v-model="attrObj.default.valueQuote.typeIndex"
                        placeholder="类型"
                        :style="{ width: '280px' }"
                        filterable
                        @change="selectDefineModeSelectQuoteTypeIndex"
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'quoteTypeIndex' + index"
                          :label="'类型 ' + index + '\t&emsp;' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item v-show="attrObj.valueType === 'Quote'" label="默认引用条目">
                      <el-select
                        v-model="attrObj.default.valueQuote.itemIndex"
                        placeholder="条目"
                        :style="{ width: '280px' }"
                        filterable
                      >
                        <el-option
                          v-for="(item, index) in dataList[defineModeSelectQuoteTypeIndex].itemList"
                          :key="'quoteItemIndex' + index"
                          :label="'条目 ' + index + '\t&emsp;' + item.itemName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>

                    <!-- Select -->
                    <el-form-item v-show="attrObj.valueType === 'Select'" label="选项设定">
                      <el-select
                        v-model="valueSelectObj.selectType"
                        :style="{ width: '140px' }"
                        @change="handleValueSelectChange"
                      >
                        <el-option label="自定义" value="Manual" />
                        <el-option label="引用条目" value="Item" />
                        <el-option label="资源目录" value="Assets" />
                      </el-select>
                    </el-form-item>

                    <!-- Select-Item -->
                    <el-form-item v-show="attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Item'" label="引用于">
                      <el-select
                        v-model="valueSelectObj.typeIndex"
                        placeholder="类型"
                        :style="{ width: '280px' }"
                        filterable
                        @change="selectDefineModeSelectItemTypeIndex"
                      >
                        <el-option
                          v-for="(option, index) in dataList"
                          :key="'valueSelectItemTypeIndex' + index"
                          :label="'类型 ' + index + '\t&emsp;' + option.typeName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item
                      v-show="attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Item'"
                      label="默认条目"
                    >
                      <el-select
                        v-model="valueSelectObj.itemDefaultIndex"
                        placeholder="条目"
                        :style="{ width: '280px' }"
                        filterable
                      >
                        <el-option
                          v-for="(option, index) in dataList[defineModeSelectItemTypeIndex].itemList"
                          :key="'valueSelectItemOptionIndex' + index"
                          :label="'条目 ' + index + '\t&emsp;' + option.itemName"
                          :value="index"
                        />
                      </el-select>
                    </el-form-item>

                    <!-- Select-Manual -->
                    <el-form-item
                      v-show="attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Manual'"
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
                    <!-- 选项命名 -->
                    <el-form-item
                      v-show="attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Manual'"
                      label="选项命名"
                    >
                      <el-input
                        ref="optionName"
                        v-model="valueSelectObj.options[selectAttrOptionIndex]"
                        :style="{ width: '282px' }"
                        @change="handleValueSelectChange"
                      />
                    </el-form-item>
                    <!-- 选项操作 -->
                    <el-form-item
                      v-show="attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Manual'"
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

                    <!-- Select-Assets -->
                    <!-- TODO 引用资源路径 -->
                    <el-form-item
                      v-show="attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Assets'"
                      label="资源类型"
                    >
                      <el-select
                        v-model="valueSelectObj.assetsType"
                        placeholder="选择"
                        :style="{ width: '140px' }"
                        filterable
                        @change="selectDefineModeSelectAssetsType"
                      >
                        <el-option label="场景" value="Scene" />
                        <el-option label="图像" value="Graphic" />
                        <el-option label="特效" value="Effect" />
                        <el-option label="音频" value="Audio" />
                        <el-option label="视频" value="Video" />
                        <el-option label="字体" value="Font" />
                      </el-select>
                    </el-form-item>
                    <el-form-item
                      v-show="attrObj.valueType === 'Select' && valueSelectObj.selectType === 'Assets'"
                      label="引用目录"
                    >
                      暂未完成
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
                  :disabled="dataList[selectTypeIndex].namingType === 'Quote'"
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
      </el-container>
    </el-container>
  </div>
</template>

<script>
import Menu from '@/layout/Menu.vue'

import { ElLoading } from 'element-plus'

import settings from '@/settings'

export default {
  name: 'Database',
  components: { Menu },
  data() {
    return {
      currentDB: '游戏数据库',
      currentListFocus: {
        ulName: '条目',
        liIndex: 0,
      },
      isTypeDefineMode: false,
      isDefineMode: false,
      listNameMaxLength: 0,
      attrClipboard: null,
      typeClipboard: null,
      itemClipboard: null,
      newLimit: 0,
      currentChangeListName: '',
      isShowcChangeLimit: false,
      currentEditItemAttr: 0,
      seleteAttrTypeIndex: '',
      selectTypeIndex: 0,
      selectItemIndex: 0,
      editModeSelectQuoteTypeIndex: 0,
      defineModeSelectQuoteTypeIndex: 0,
      defineModeSelectItemTypeIndex: 0,
      defineModeSelectAssetsType: '',
      selectAttrIndex: 0,
      selectAttrOptionIndex: 0,
      dataList: null,
      dataTypeTemplate: null,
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
      this.listNameMaxLength = ((document.body.clientWidth / 24) * 6 - 50) / 16
    },
    handlelistdblclik(index, listName) {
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
      if (this.currentDB === '游戏数据库') {
        this.dataList = this.$store.getters.gameDB
      } else if (this.currentDB === '动态数据库') {
        this.dataList = this.$store.getters.activeDB
      } else if (this.currentDB === '系统数据库') {
        this.dataList = this.$store.getters.systemDB
      }
    },
    saveData() {
      if (this.currentDB === '游戏数据库') {
        this.$store.commit('Database/writeGameDB', this.dataList)
      } else if (this.currentDB === '动态数据库') {
        this.$store.commit('Database/writeActiveDB', this.dataList)
      } else if (this.currentDB === '系统数据库') {
        this.$store.commit('Database/writeSystemDB', this.dataList)
      }
    },
    ellipsis(str) {
      const maxLength = this.listNameMaxLength
      if (!str) return ''
      if (str.length > maxLength) {
        return str.slice(0, maxLength - 1) + '...'
      }
      return str
    },
    handleDatabaseChange(type) {
      this.loadData()
    },
    handleAttrNameChange() {
      for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].attrName = this.attrObj.attrName
      }
    },
    handleAttrDescChange() {
      for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].attrDesc = this.attrObj.attrDesc
      }
    },
    handleValueTypeChange(type) {
      this.seleteAttrTypeIndex = type
      for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].valueType = this.attrObj.valueType
        const { ...template } = this.attrObj.default
        if (type === 'Number') {
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueNumber = template.valueNumber
        }
        if (type === 'String') {
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueString = template.valueString
        }
        if (type === 'Switch') {
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSwitch = template.valueSwitch
        }
        if (type === 'Select') {
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect = template.valueSelect
        }
        if (type === 'Quote') {
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueQuote = template.valueQuote
        }
      }
    },
    handleValueSelectChange(type) {
      for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
        const { ...template } = this.attrObj.default
        this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect.selectType =
          template.valueSelect.selectType
      }
      if (this.valueSelectObj.selectType === 'Item') {
        for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
          const { ...template } = this.attrObj.default
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect.typeIndex =
            template.valueSelect.typeIndex
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect.itemDefaultIndex =
            template.valueSelect.itemDefaultIndex
        }
      }
      if (this.valueSelectObj.selectType === 'Manual') {
        for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
          const { ...template } = this.attrObj.default
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect.optionDefaultIndex =
            template.valueSelect.optionDefaultIndex
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect.options =
            template.valueSelect.options
        }
      }
      if (this.valueSelectObj.selectType === 'Assets') {
        for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
          const { ...template } = this.attrObj.default
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect.assetsType =
            template.valueSelect.assetsType
          this.dataList[this.selectTypeIndex].itemList[i].value[this.selectAttrIndex].default.valueSelect.assetsDir =
            template.valueSelect.assetsDir
        }
      }
    },
    refreshItemList() {
      if (this.dataList[this.selectTypeIndex].namingType === 'Quote') {
        const index = this.dataList[this.selectTypeIndex].namingQuoteFrom
        this.newLimit = this.dataList[index].itemList.length
        this.currentChangeListName = '条目'
        this.saveChangeLimit()
        for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
          this.dataList[this.selectTypeIndex].itemList[i].itemName = this.dataList[index].itemList[i].itemName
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
        this.newLimit = this.dataList[this.selectTypeIndex].itemList.length
      }
      if (changeType === '属性') {
        this.newLimit = this.dataList[this.selectTypeIndex].attrList.length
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
          if (this.selectTypeIndex >= this.dataList.length) {
            this.selectTypeIndex = this.dataList.length - 1
          }
        }
      }
      if (this.currentChangeListName === '条目') {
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
      if (this.currentChangeListName === '属性') {
        const num = this.newLimit - this.dataList[this.selectTypeIndex].attrList.length
        if (num > 0) {
          // 新建
          for (let i = 0; i < num; i++) {
            const { ...template } = this.dataTypeTemplate.attrList[0]
            this.dataList[this.selectTypeIndex].attrList.push(template)
          }
          //更新条目
          for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
            for (let j = 0; j < num; j++) {
              const { ...template } = this.dataTypeTemplate.attrList[0]
              this.dataList[this.selectTypeIndex].itemList[i].value.push(template)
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
          //更新条目
          for (let i = 0; i < this.dataList[this.selectTypeIndex].itemList.length; i++) {
            for (let j = num; j < 0; j++) {
              this.dataList[this.selectTypeIndex].itemList[i].value.pop()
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
      this.dataList[this.selectTypeIndex].attrList[this.selectAttrIndex] = template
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
      this.dataList[this.selectTypeIndex].attrList[this.selectAttrIndex] = tmp
    },
    typeClear() {
      const { ...template } = this.dataTypeTemplate
      this.dataList[this.selectTypeIndex] = template
    },
    typeCut() {
      const { ...tmp } = this.dataList[this.selectTypeIndex]
      this.typeClipboard = tmp
      this.typeClear()
    },
    typeCopy() {
      const { ...tmp } = this.dataList[this.selectTypeIndex]
      this.typeClipboard = tmp
    },
    typePaste() {
      const { ...tmp } = this.typeClipboard
      this.dataList[this.selectTypeIndex] = tmp
    },
    itemClear() {
      const { ...template } = this.dataTypeTemplate.itemList[0]
      const [...template2] = this.dataList[this.selectTypeIndex].attrList
      template.value = template2
      this.dataList[this.selectTypeIndex].itemList[this.selectItemIndex] = template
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
      this.dataList[this.selectTypeIndex].itemList[this.selectItemIndex] = tmp
    },
    selectType(index) {
      if (this.selectTypeIndex !== index) {
        this.selectItemIndex = 0
        this.selectAttrIndex = 0
        this.selectAttrOptionIndex = 0
      }
      this.selectTypeIndex = index
      this.currentListFocus.ulName = '类型'
      this.currentListFocus.liIndex = index
    },
    selectItem(index) {
      this.selectItemIndex = index
      this.currentListFocus.ulName = '条目'
      this.currentListFocus.liIndex = index
    },
    selectAttr(index) {
      if (this.selectAttrIndex !== index) {
        this.selectAttrOptionIndex = 0
      }
      this.selectAttrIndex = index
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
    selectDefineModeSelectQuoteTypeIndex(index) {
      if (this.defineModeSelectQuoteTypeIndex !== index) {
        this.attrObj.default.valueQuote.itemIndex = 0
      }
      this.defineModeSelectQuoteTypeIndex = index
    },
    selectEditModeQuoteTypeIndex(index) {
      this.editModeSelectQuoteTypeIndex = index
    },
    selectEditModeQuoteTypeIndexClear(index) {
      this.itemObj.value[index].default.itemIndex = 0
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
    selectAttrOption(index) {
      this.selectAttrOptionIndex = index
      this.$refs['optionName'].focus()
    },
    attrOptionInsert() {
      const index = this.selectAttrOptionIndex
      this.valueSelectObj.options.splice(index + 1, 0, '')
      this.selectAttrOptionIndex = index + 1
      this.selectAttrOption(this.selectAttrOptionIndex, 'optionName')
      this.handleValueSelectChange()
    },
    attrOptionDel() {
      const index = this.selectAttrOptionIndex
      this.valueSelectObj.options.splice(index, 1)
      if (index > 0 && index === this.valueSelectObj.options.length) {
        this.selectAttrOptionIndex = index - 1
      }
      this.selectAttrOption(this.selectAttrOptionIndex, 'optionName')
      this.handleValueSelectChange()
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
      this.handleValueSelectChange()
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
      this.handleValueSelectChange()
    },
  },
}
</script>

<style lang="less" scoped>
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
