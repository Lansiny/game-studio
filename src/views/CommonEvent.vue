<template>
  <div v-if="events.length" class="ce-layout">
    <!-- 公共事件列表 -->
    <section class="panel list-panel">
      <div class="panel-head">
        公共事件
        <span class="count">{{ events.length }}</span>
      </div>
      <input v-model.trim="keyword" class="search-input" placeholder="搜索编号或名称…" spellcheck="false" />
      <ul class="ce-list">
        <li
          v-for="item in filteredEvents"
          :key="'ce-' + item.id"
          class="ce-row"
          :class="{ active: item.id === selectedId }"
          @click="selectEvent(item.id)"
          @dblclick="focusName"
        >
          <span class="ce-id">#{{ pad(item.id) }}</span>
          <span class="ce-name">{{ item.name || '未命名' }}</span>
          <span v-if="hasSignature(item)" class="ce-fn" :title="signatureText(item)">ƒ</span>
          <span class="ce-kind">{{ item.kind === 1 ? '脚本' : '命令' }}</span>
          <span v-if="item.trigger" class="ce-trigger">{{ item.trigger === 1 ? '自动' : '并行' }}</span>
        </li>
      </ul>
      <div class="actions">
        <button title="新建公共事件" @click="createEvent">新建</button>
        <button title="复制当前公共事件" :disabled="!currentEvent" @click="copyEvent">复制</button>
        <button title="删除当前公共事件" :disabled="!currentEvent" @click="deleteEvent">删除</button>
      </div>
    </section>

    <!-- 编辑区 -->
    <section v-if="currentEvent" class="panel edit-panel">
      <div class="ce-head">
        <div class="ce-head-row">
          <input
            ref="nameInput"
            v-model="currentEvent.name"
            class="name-input"
            spellcheck="false"
            placeholder="公共事件名称"
            @change="commitList"
          />
          <div class="segmented">
            <button :class="{ active: currentEvent.kind === 0 }" @click="switchKind(0)">命令列表</button>
            <button :class="{ active: currentEvent.kind === 1 }" @click="switchKind(1)">脚本</button>
          </div>
          <span class="head-meta">{{ headSummary }}</span>
        </div>
        <div class="ce-head-row sub">
          <label class="inline-field">
            触发
            <select v-model.number="currentEvent.trigger" @change="commitList">
              <option :value="0">无</option>
              <option :value="1">自动执行</option>
              <option :value="2">并行处理</option>
            </select>
          </label>
          <label v-if="currentEvent.trigger" class="inline-field">
            开关
            <select v-model.number="currentEvent.switchId" @change="commitList">
              <option :value="0">不使用</option>
              <option v-for="(item, index) in switchItems" :key="'sw-' + index" :value="index">
                #{{ index }} {{ item.label }}
              </option>
            </select>
          </label>
          <button class="ghost" :title="signatureSummary" @click="signatureVisible = true">参数与返回…</button>
          <button class="ghost" :class="{ active: detailOpen }" title="展开/收起详情" @click="detailOpen = !detailOpen">
            详情
          </button>
        </div>
      </div>

      <div v-if="currentEvent.kind === 0" class="command-area">
        <ul
          v-if="rows.length"
          ref="commandList"
          class="command-list"
          tabindex="-1"
          @keydown="onListKeydown"
        >
          <li
            v-for="(row, index) in rows"
            :key="'cmd-' + index"
            class="command-row"
            :class="{ active: index === selectedCommand, branch: row.isBranch, 'end-if': row.key === 'endIf' }"
            @click="selectCommand(index)"
            @dblclick="editCommand(index)"
          >
            <span class="cmd-index">{{ index + 1 }}</span>
            <span v-for="n in row.indent" :key="'guide-' + n" class="cmd-guide"></span>
            <Icon class="cmd-icon" :name="row.icon" />
            <span class="cmd-name">{{ row.label }}</span>
            <span class="cmd-summary">{{ row.summary }}</span>
          </li>
        </ul>
        <div v-else class="command-empty">
          <Icon name="list" />
          <p>还没有命令。点工具栏「插入命令」开始（Insert）。</p>
        </div>
      </div>

      <div v-else class="script-area">
        <div class="script-head">
          <span class="script-meta">
            {{ (currentEvent.params || []).length }} 参数 ·
            {{ (currentEvent.locals || []).length }} 局部 ·
            {{ (currentEvent.returns || []).length }} 返回
          </span>
          <button class="ghost" @click="signatureVisible = true">参数与返回…</button>
          <button class="ghost" @click="checkScript">语法检查</button>
        </div>
        <div class="script-editor">
          <pre ref="scriptGutter" class="script-gutter">{{ scriptLineNumbers }}</pre>
          <textarea
            ref="scriptInput"
            v-model="currentEvent.script.body"
            class="script-text"
            spellcheck="false"
            placeholder="// 可用：game、args；返回值用 return"
            @input="onScriptInput"
            @change="commitScript"
            @scroll="syncScriptScroll"
            @keydown.tab.prevent="insertTab"
          ></textarea>
        </div>
        <p class="script-hint">
          可用 <code>game</code>、<code>args</code>；参数按顺序在 <code>args</code> 里，也可用
          <code>game.getLocal(name)</code> / <code>game.setLocal(name, value)</code> 访问参数与局部变量；返回值用 <code>return</code>。
        </p>
        <p v-if="scriptError" class="script-error">{{ scriptError }}</p>
        <p v-else-if="scriptOk" class="script-ok">语法正确</p>
      </div>
    </section>

    <section v-else class="panel edit-panel empty-panel">
      <p>在左侧选择一个公共事件。</p>
    </section>

    <!-- 详情 -->
    <section v-if="detailOpen && currentEvent" class="panel detail-panel">
      <div class="panel-head">事件信息</div>
      <dl class="info-list">
        <dt>编号</dt>
        <dd>#{{ pad(currentEvent.id) }}</dd>
        <dt>类型</dt>
        <dd>{{ currentEvent.kind === 1 ? '脚本' : '命令列表' }}</dd>
        <dt>触发</dt>
        <dd>{{ triggerLabel }}</dd>
        <dt>开关</dt>
        <dd>{{ switchLabel }}</dd>
        <dt>引用</dt>
        <dd>{{ refCount }} 处</dd>
      </dl>
      <div class="panel-head">选中命令</div>
      <template v-if="selectedRow">
        <dl class="info-list">
          <dt>命令</dt>
          <dd>{{ selectedRow.label }}</dd>
          <dt>说明</dt>
          <dd class="wrap">{{ selectedRow.note || '—' }}</dd>
          <dt>缩进</dt>
          <dd>{{ selectedRow.indent }}</dd>
        </dl>
      </template>
      <p v-else class="detail-empty">点选一条命令查看详情。</p>
      <div class="panel-head">快捷键</div>
      <p class="detail-empty">Insert 插入 · Enter 编辑 · Delete 删除 · Ctrl+↑/↓ 移动 · Ctrl+Z/Y 撤销重做</p>
      <div class="panel-head">签名</div>
      <p v-if="!hasSignature(currentEvent)" class="detail-empty">没有参数/局部变量/返回值。</p>
      <p v-else class="detail-empty">{{ signatureText(currentEvent) }}</p>
    </section>

    <Teleport v-if="currentEvent && currentEvent.kind === 0" to="#editor-tools">
      <span class="divider"></span>
      <div class="tool-group">
        <button class="tool-button" title="插入命令（Insert）" @click="openPicker">
          <Icon name="plus" />
        </button>
        <button class="tool-button" title="编辑选中命令（Enter）" :disabled="selectedCommand < 0" @click="editSelected">
          <Icon name="pencil" />
        </button>
        <button class="tool-button" title="删除选中命令（Delete）" :disabled="!canDelete" @click="deleteSelected">
          <Icon name="trash" />
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button class="tool-button" title="上移（Ctrl+↑）" :disabled="!canMoveSelected(-1)" @click="moveSelected(-1)">
          <Icon name="arrow-up" />
        </button>
        <button class="tool-button" title="下移（Ctrl+↓）" :disabled="!canMoveSelected(1)" @click="moveSelected(1)">
          <Icon name="arrow-down" />
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button class="tool-button" title="撤销（Ctrl+Z）" :disabled="!undoStack.length" @click="undo">
          <Icon name="undo" />
        </button>
        <button class="tool-button" title="重做（Ctrl+Y）" :disabled="!redoStack.length" @click="redo">
          <Icon name="redo" />
        </button>
      </div>
      <span class="divider"></span>
      <div class="tool-group">
        <button
          class="tool-button"
          title="给选中的条件分支添加否则"
          :disabled="!canAddElse"
          @click="addElse"
        >
          <Icon name="git-branch" />
        </button>
      </div>
    </Teleport>

    <Teleport v-if="currentEvent && currentEvent.kind === 1" to="#editor-tools">
      <span class="divider"></span>
      <div class="tool-group">
        <button class="tool-button" title="语法检查" @click="checkScript">
          <Icon name="code" />
        </button>
        <button class="tool-button" title="参数与返回…" @click="signatureVisible = true">
          <Icon name="list" />
        </button>
      </div>
    </Teleport>

    <CommandPicker v-model:visible="pickerVisible" :groups="pickerGroups" @pick="insertPicked" />
    <CommandForm
      v-if="currentEvent"
      v-model:visible="formVisible"
      :command="formCommand"
      :commandClass="formCommandClass"
      :context="formContext"
      @save="saveCommand"
    />
    <SignatureForm
      v-if="currentEvent"
      v-model:visible="signatureVisible"
      :event="currentEvent"
      @save="saveSignature"
    />
  </div>

  <div v-else class="empty-state">
    <span>还没有公共事件。</span>
    <button @click="createEvent">新建公共事件</button>
  </div>
</template>

<script>
import Icon from '@/components/Icon.vue'
import CommandPicker from '@/components/event/CommandPicker.vue'
import CommandForm from '@/components/event/CommandForm.vue'
import SignatureForm from '@/components/event/SignatureForm.vue'
import {
  CATEGORY_DEFS,
  canMoveCommand,
  commandIcon,
  containingIf,
  deleteRange,
  displayCommandLabel,
  findElse,
  indentForInsert,
  makeCommand,
  matchingEndIf,
  nextCommonEventId,
  padEventId,
  summarizeCommand,
} from '@/event/commandMeta'

const HISTORY_LIMIT = 50

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export default {
  name: 'CommonEvent',
  components: { Icon, CommandPicker, CommandForm, SignatureForm },
  data() {
    return {
      events: [],
      selectedId: null,
      selectedCommand: -1,
      keyword: '',
      detailOpen: true,
      commandClasses: [],
      switchItems: [],
      variableItems: [],
      dbLists: null,
      pickerVisible: false,
      pickerPosition: 0,
      formVisible: false,
      formIndex: -1,
      signatureVisible: false,
      scriptError: '',
      scriptOk: false,
      scriptTimer: null,
      undoStack: [],
      redoStack: [],
    }
  },
  computed: {
    currentEvent() {
      return this.events.find((item) => item.id === this.selectedId) || null
    },
    filteredEvents() {
      const keyword = this.keyword.toLowerCase()
      if (!keyword) return this.events
      return this.events.filter(
        (item) => String(item.id).includes(keyword) || String(item.name || '').toLowerCase().includes(keyword)
      )
    },
    commandClassMap() {
      const map = {}
      for (const item of this.commandClasses) if (item.key) map[item.key] = item
      return map
    },
    rows() {
      const event = this.currentEvent
      if (!event || !Array.isArray(event.commands)) return []
      return event.commands.map((command, index) => {
        const commandClass = this.commandClassMap[command.key]
        return {
          ...command,
          index,
          label: commandClass ? displayCommandLabel(commandClass.label) : `未知命令「${command.key}」`,
          note: commandClass ? commandClass.note : '',
          icon: commandIcon(command.key),
          summary: summarizeCommand(command, {
            classes: this.commandClassMap,
            scenes: this.$store.getters.scene,
            switchItems: this.switchItems,
            commonEvents: this.events,
          }),
          isBranch: ['if', 'else', 'endIf'].includes(command.key),
        }
      })
    },
    selectedRow() {
      return this.rows[this.selectedCommand] || null
    },
    selectedCommandData() {
      const event = this.currentEvent
      if (!event || !Array.isArray(event.commands)) return null
      return event.commands[this.selectedCommand] || null
    },
    formCommand() {
      const event = this.currentEvent
      if (!event || !Array.isArray(event.commands)) return { key: '', indent: 0, value: {} }
      return event.commands[this.formIndex] || { key: '', indent: 0, value: {} }
    },
    formCommandClass() {
      return this.commandClassMap[this.formCommand.key] || null
    },
    formContext() {
      return {
        prefixPath: this.$store.state.prefixPath,
        scenes: this.$store.getters.scene,
        commonEvents: this.events,
        switchItems: this.switchItems,
        variableItems: this.variableItems,
        dbLists: this.dbLists,
        callerEvent: this.currentEvent,
      }
    },
    signatureSummary() {
      if (!this.currentEvent) return ''
      const params = (this.currentEvent.params || []).map((item) => `${item.name || '参数'}(${this.typeText(item.type)})`)
      const locals = (this.currentEvent.locals || []).map((item) => item.name || '局部')
      const returns = (this.currentEvent.returns || []).map((item) => item.name || '结果')
      const parts = []
      if (params.length) parts.push(`参数 ${params.length}：${params.join('、')}`)
      if (locals.length) parts.push(`局部 ${locals.length}：${locals.join('、')}`)
      if (returns.length) parts.push(`返回 ${returns.join('、')}`)
      return parts.length ? parts.join('；') : '没有参数/局部变量/返回值'
    },
    pickerGroups() {
      return CATEGORY_DEFS.map((category) => ({
        id: category.id,
        label: category.label,
        items: category.keys
          .filter((key) => key !== 'else' && key !== 'endIf')
          .map((key) => this.commandClassMap[key])
          .filter(Boolean)
          .map((commandClass) => ({
            key: commandClass.key,
            label: displayCommandLabel(commandClass.label),
            note: commandClass.note || '',
            icon: commandIcon(commandClass.key),
          })),
      })).filter((group) => group.items.length)
    },
    refCount() {
      if (!this.currentEvent) return 0
      const id = this.currentEvent.id
      let count = 0
      for (const scene of this.$store.getters.scene || []) {
        for (const event of scene.event || []) {
          for (const page of event.pages || []) {
            if (Number(page.commonEventId) === id) count += 1
          }
        }
      }
      return count
    },
    triggerLabel() {
      const value = this.currentEvent ? this.currentEvent.trigger : 0
      return value === 1 ? '自动执行' : value === 2 ? '并行处理' : '无'
    },
    switchLabel() {
      if (!this.currentEvent || !this.currentEvent.trigger) return '—'
      const id = Number(this.currentEvent.switchId) || 0
      if (!id) return '不使用'
      const item = this.switchItems[id]
      return `#${id} ${item ? item.label : ''}`
    },
    canDelete() {
      return Boolean(this.selectedCommandData && this.selectedCommandData.key !== 'endIf')
    },
    headSummary() {
      const event = this.currentEvent
      if (!event) return ''
      if (event.kind === 1) return `${this.refCount} 处引用 · 脚本 ${this.scriptLineNumbers.split('\n').length} 行`
      return `${this.refCount} 处引用 · ${(event.commands || []).length} 条命令`
    },
    scriptLineNumbers() {
      const body = (this.currentEvent && this.currentEvent.script && this.currentEvent.script.body) || ''
      const count = Math.max(1, body.split('\n').length)
      const lines = []
      for (let index = 1; index <= count; index += 1) lines.push(index)
      return lines.join('\n')
    },
    canAddElse() {
      if (!this.currentEvent || this.selectedCommand < 0) return false
      const ifIndex = containingIf(this.currentEvent.commands, this.selectedCommand)
      if (ifIndex < 0) return false
      return findElse(this.currentEvent.commands, ifIndex) < 0
    },
  },
  mounted() {
    this.commandClasses = (this.$store.getters.systemDB || []).filter((item) => item.kind === 'command')
    this.switchItems = this.switchItemsFrom(this.$store.getters.storeDB, 'switch')
    this.variableItems = this.switchItemsFrom(this.$store.getters.storeDB, 'variable')
    this.dbLists = {
      gameDB: this.$store.getters.gameDB,
      storeDB: this.$store.getters.storeDB,
      systemDB: this.$store.getters.systemDB,
    }
    this.loadData()
  },
  beforeDestroy() {
    if (this.scriptTimer) {
      clearTimeout(this.scriptTimer)
      this.scriptTimer = null
      const data = this.$store.state.data
      if (data && typeof data === 'object' && Array.isArray(data.commonEvent)) this.commitList()
    }
    this.saveData()
  },
  methods: {
    loadData() {
      this.events = this.$store.getters.commonEvent || []
      if (!this.events.find((item) => item.id === this.selectedId)) {
        this.selectedId = this.events.length ? this.events[0].id : null
      }
      this.selectedCommand = -1
      this.undoStack = []
      this.redoStack = []
    },
    switchItemsFrom(storeDB, kind) {
      const dataClass = (storeDB || []).find((item) => item.kind === kind)
      return dataClass && dataClass.itemList ? dataClass.itemList : []
    },
    commitList() {
      this.$store.commit('writeCommonEvent', clone(this.events))
    },
    saveData() {
      // 所有改动都即时写回 store，这里只保留 App 统一调用的入口
    },
    selectEvent(id) {
      this.selectedId = id
      this.selectedCommand = -1
      this.undoStack = []
      this.redoStack = []
    },
    selectCommand(index) {
      this.selectedCommand = index
      this.$nextTick(() => {
        if (this.$refs.commandList) this.$refs.commandList.focus()
      })
    },
    focusName() {
      if (this.$refs.nameInput) this.$refs.nameInput.focus()
    },
    switchKind(kind) {
      if (!this.currentEvent || this.currentEvent.kind === kind) return
      if (kind === 1 && !this.currentEvent.script) this.currentEvent.script = { body: '' }
      this.currentEvent.kind = kind
      this.selectedCommand = -1
      this.scriptError = ''
      this.scriptOk = false
      this.commitList()
      if (kind === 1) {
        this.$nextTick(() => {
          if (this.$refs.scriptInput) this.$refs.scriptInput.focus()
        })
      }
    },
    checkScript() {
      const event = this.currentEvent
      if (!event) return false
      const body = (event.script && event.script.body) || 'return undefined'
      try {
        new Function('game', 'args', body)
        this.scriptError = ''
        this.scriptOk = true
        return true
      } catch (error) {
        const message = error && error.message ? error.message : String(error)
        const stack = (error && error.stack) || ''
        const matched = /<anonymous>:(\d+):(\d+)/.exec(stack)
        this.scriptOk = false
        this.scriptError = matched ? `第 ${matched[1]} 行：${message}` : message
        return false
      }
    },
    onScriptInput() {
      this.scriptOk = false
      if (this.scriptTimer) clearTimeout(this.scriptTimer)
      this.scriptTimer = setTimeout(() => {
        this.commitList()
      }, 400)
    },
    commitScript() {
      if (this.scriptTimer) {
        clearTimeout(this.scriptTimer)
        this.scriptTimer = null
      }
      this.commitList()
    },
    syncScriptScroll(event) {
      if (this.$refs.scriptGutter) this.$refs.scriptGutter.scrollTop = event.target.scrollTop
    },
    insertTab(event) {
      const textarea = this.$refs.scriptInput
      const currentEvent = this.currentEvent
      if (!textarea || !currentEvent || !currentEvent.script) return
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const value = currentEvent.script.body || ''
      currentEvent.script.body = `${value.slice(0, start)}  ${value.slice(end)}`
      this.$nextTick(() => {
        textarea.selectionStart = start + 2
        textarea.selectionEnd = start + 2
      })
      this.onScriptInput()
    },
    createEvent() {
      const event = {
        id: nextCommonEventId(this.events),
        name: '新公共事件',
        kind: 0,
        trigger: 0,
        switchId: 0,
        params: [],
        locals: [],
        returns: [],
        commands: [],
        script: { body: '' },
      }
      this.events.push(event)
      this.selectedId = event.id
      this.selectedCommand = -1
      this.undoStack = []
      this.redoStack = []
      this.commitList()
      this.$nextTick(this.focusName)
    },
    copyEvent() {
      if (!this.currentEvent) return
      const copy = clone(this.currentEvent)
      copy.id = nextCommonEventId(this.events)
      copy.name = `${copy.name || '公共事件'} 副本`
      const index = this.events.findIndex((item) => item.id === this.currentEvent.id)
      this.events.splice(index + 1, 0, copy)
      this.selectedId = copy.id
      this.selectedCommand = -1
      this.undoStack = []
      this.redoStack = []
      this.commitList()
    },
    deleteEvent() {
      if (!this.currentEvent) return
      const event = this.currentEvent
      const count = this.refCount
      const message = count
        ? `「${event.name || event.id}」被 ${count} 个事件引用，删除后这些事件会变成空页。确定删除？`
        : `确定删除「${event.name || event.id}」？`
      if (!window.confirm(message)) return
      const index = this.events.findIndex((item) => item.id === event.id)
      this.events.splice(index, 1)
      const next = this.events[index] || this.events[index - 1] || null
      this.selectedId = next ? next.id : null
      this.selectedCommand = -1
      this.undoStack = []
      this.redoStack = []
      this.commitList()
    },
    pushHistory() {
      if (!this.currentEvent) return
      this.undoStack.push({
        commands: clone(this.currentEvent.commands),
        selected: this.selectedCommand,
      })
      if (this.undoStack.length > HISTORY_LIMIT) this.undoStack.shift()
      this.redoStack = []
    },
    restoreHistory(entry) {
      if (!this.currentEvent || !entry) return
      this.currentEvent.commands = clone(entry.commands)
      this.selectedCommand = Math.min(entry.selected, this.currentEvent.commands.length - 1)
      this.commitList()
    },
    undo() {
      if (!this.undoStack.length || !this.currentEvent) return
      const entry = this.undoStack.pop()
      this.redoStack.push({ commands: clone(this.currentEvent.commands), selected: this.selectedCommand })
      this.restoreHistory(entry)
    },
    redo() {
      if (!this.redoStack.length || !this.currentEvent) return
      const entry = this.redoStack.pop()
      this.undoStack.push({ commands: clone(this.currentEvent.commands), selected: this.selectedCommand })
      this.restoreHistory(entry)
    },
    openPicker() {
      if (!this.currentEvent) return
      this.pickerPosition = this.selectedCommand >= 0 ? this.selectedCommand + 1 : this.currentEvent.commands.length
      this.pickerVisible = true
    },
    insertPicked(key) {
      if (!this.currentEvent || !key) return
      this.pickerVisible = false
      this.pushHistory()
      const commands = this.currentEvent.commands
      const position = Math.max(0, Math.min(this.pickerPosition, commands.length))
      const indent = indentForInsert(commands, position)
      if (key === 'if') {
        commands.splice(position, 0, makeCommand('if', indent), makeCommand('endIf', indent))
        this.selectedCommand = position
        this.commitList()
        this.editCommand(position)
        return
      }
      commands.splice(position, 0, makeCommand(key, indent))
      this.selectedCommand = position
      this.commitList()
      this.editCommand(position)
    },
    editSelected() {
      if (this.selectedCommand >= 0) this.editCommand(this.selectedCommand)
    },
    editCommand(index) {
      if (!this.currentEvent || index < 0) return
      this.formIndex = index
      this.formVisible = true
    },
    saveCommand(command) {
      if (!this.currentEvent || this.formIndex < 0) return
      this.currentEvent.commands.splice(this.formIndex, 1, command)
      this.commitList()
    },
    saveSignature(payload) {
      if (!this.currentEvent) return
      this.currentEvent.params = payload.params
      this.currentEvent.locals = payload.locals
      this.currentEvent.returns = payload.returns
      if (payload.returnSource) this.currentEvent.returnSource = payload.returnSource
      else delete this.currentEvent.returnSource
      this.commitList()
      this.signatureVisible = false
    },
    hasSignature(event) {
      if (!event) return false
      return Boolean(
        (event.params || []).length || (event.locals || []).length || (event.returns || []).length
      )
    },
    signatureText(event) {
      if (!event) return ''
      const parts = []
      if ((event.params || []).length) {
        parts.push(`参数 ${event.params.map((item) => item.name || '?').join('、')}`)
      }
      if ((event.locals || []).length) {
        parts.push(`局部 ${event.locals.map((item) => item.name || '?').join('、')}`)
      }
      if ((event.returns || []).length) {
        parts.push(`返回 ${event.returns.map((item) => item.name || '?').join('、')}`)
      }
      return parts.join(' · ')
    },
    typeText(type) {
      return type === 1 ? '字符串' : type === 2 ? '布尔' : type === 3 ? '任意' : '数字'
    },
    deleteSelected() {
      if (!this.currentEvent || this.selectedCommand < 0) return
      const commands = this.currentEvent.commands
      const range = deleteRange(commands, this.selectedCommand)
      if (!range) return
      if (range[1] > range[0]) {
        const count = range[1] - range[0] + 1
        if (!window.confirm(`删除这个条件分支会同时删除块内 ${count} 条命令，继续？`)) return
      }
      this.pushHistory()
      commands.splice(range[0], range[1] - range[0] + 1)
      this.selectedCommand = Math.min(range[0], commands.length - 1)
      this.commitList()
    },
    canMoveSelected(delta) {
      if (!this.currentEvent || this.selectedCommand < 0) return false
      return canMoveCommand(this.currentEvent.commands, this.selectedCommand, delta)
    },
    moveSelected(delta) {
      if (!this.canMoveSelected(delta)) return
      const commands = this.currentEvent.commands
      const index = this.selectedCommand
      const target = index + delta
      this.pushHistory()
      const row = commands[index]
      commands[index] = commands[target]
      commands[target] = row
      this.selectedCommand = target
      this.commitList()
    },
    addElse() {
      if (!this.canAddElse || !this.currentEvent) return
      const commands = this.currentEvent.commands
      const ifIndex = containingIf(commands, this.selectedCommand)
      const end = matchingEndIf(commands, ifIndex)
      if (ifIndex < 0 || end < 0) return
      this.pushHistory()
      const indent = commands[ifIndex].indent
      commands.splice(end, 0, makeCommand('else', indent))
      this.selectedCommand = end
      this.commitList()
    },
    onListKeydown(event) {
      const key = event.key
      if (event.ctrlKey && key.toLowerCase() === 'z') {
        event.preventDefault()
        this.undo()
        return
      }
      if (event.ctrlKey && key.toLowerCase() === 'y') {
        event.preventDefault()
        this.redo()
        return
      }
      if (event.ctrlKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
        event.preventDefault()
        this.moveSelected(key === 'ArrowUp' ? -1 : 1)
        return
      }
      if (key === 'ArrowDown') {
        event.preventDefault()
        this.selectedCommand = Math.min(this.rows.length - 1, this.selectedCommand + 1)
        return
      }
      if (key === 'ArrowUp') {
        event.preventDefault()
        this.selectedCommand = Math.max(0, this.selectedCommand - 1)
        return
      }
      if (key === 'Enter') {
        event.preventDefault()
        this.editSelected()
        return
      }
      if (key === 'Insert') {
        event.preventDefault()
        this.openPicker()
        return
      }
      if (key === 'Delete' || key === 'Backspace') {
        event.preventDefault()
        this.deleteSelected()
      }
    },
    pad(id) {
      return padEventId(id)
    },
  },
}
</script>

<style scoped>
.ce-layout {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 280px;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.count {
  color: var(--text-dim);
  font-weight: 400;
}

.search-input {
  position: static;
  flex: 0 0 28px;
  height: 28px;
  padding: 0 10px;
  font-size: 13px;
}

.ce-list {
  flex: 1 1 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow: auto;
}

.ce-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  color: var(--text-muted);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
}

.ce-row:hover {
  background: var(--bg-2);
}

.ce-row.active {
  background: var(--accent-soft);
  box-shadow: inset 2px 0 0 var(--accent);
  color: var(--text);
}

.ce-id {
  flex: 0 0 auto;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}

.ce-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ce-fn {
  flex: 0 0 auto;
  color: var(--accent);
  font-size: 12px;
  font-style: italic;
}

.ce-kind,
.ce-trigger {
  flex: 0 0 auto;
  padding: 0 5px;
  border-radius: 4px;
  background: var(--bg-3);
  color: var(--text-dim);
  font-size: 11px;
  line-height: 17px;
}

.ce-trigger {
  background: rgba(79, 140, 255, 0.15);
  color: var(--accent-hover);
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
  font-size: 13px;
}

.ce-head {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.ce-head-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.name-input {
  position: static;
  flex: 1 1 220px;
  min-width: 140px;
  height: 30px;
  padding: 0 10px;
  font-size: 14px;
}

.segmented {
  display: flex;
  flex: 0 0 auto;
  gap: 2px;
  padding: 2px;
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: 7px;
}

.segmented button {
  position: static;
  height: 24px;
  padding: 0 10px;
  font-size: 12px;
  white-space: nowrap;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 5px;
  color: var(--text-muted);
}

.segmented button.active {
  background: var(--accent-soft);
  border-color: rgba(79, 140, 255, 0.35);
  color: var(--accent-hover);
}

.segmented button:disabled {
  opacity: 0.4;
}

.inline-field {
  position: static;
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  font-size: 12px;
  white-space: nowrap;
}

.inline-field select {
  position: static;
  height: 28px;
  font-size: 12px;
}

.head-meta {
  margin-left: auto;
  color: var(--text-dim);
  font-size: 12px;
  white-space: nowrap;
}

.ghost {
  position: static;
  flex: 0 0 auto;
  height: 26px;
  padding: 0 10px;
  font-size: 12px;
  white-space: nowrap;
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-muted);
}

.ghost.active {
  background: var(--accent-soft);
  border-color: rgba(79, 140, 255, 0.35);
  color: var(--accent-hover);
}

.command-area {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.command-list {
  flex: 1 1 0;
  min-height: 0;
  margin: 0;
  padding: 4px;
  list-style: none;
  overflow: auto;
  outline: none;
}

.command-row {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 8px;
  border-radius: 6px;
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
}

.command-row:hover {
  background: var(--bg-2);
}

.command-row.active {
  background: var(--accent-soft);
  box-shadow: inset 2px 0 0 var(--accent);
}

.command-row.branch {
  color: var(--accent-hover);
}

.command-row.end-if {
  color: var(--text-muted);
}

.cmd-index {
  flex: 0 0 30px;
  color: var(--text-dim);
  font-size: 11px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.cmd-guide {
  flex: 0 0 1px;
  align-self: stretch;
  margin: 4px 6px 4px 0;
  background: var(--border);
}

.cmd-icon {
  color: var(--text-muted);
}

.cmd-name {
  flex: 0 0 auto;
  color: inherit;
}

.cmd-summary {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-muted);
  font-size: 12px;
}

.command-empty {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--text-dim);
  font-size: 13px;
}

.command-empty p {
  margin: 0;
}

.detail-panel {
  gap: 6px;
  overflow: auto;
}

.info-list {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 4px 8px;
  margin: 0;
  font-size: 12px;
}

.info-list dt {
  color: var(--text-dim);
}

.info-list dd {
  margin: 0;
  color: var(--text);
}

.info-list dd.wrap {
  color: var(--text-muted);
  line-height: 1.5;
}

.detail-empty {
  margin: 0;
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.6;
}

.empty-panel {
  align-items: center;
  justify-content: center;
  color: var(--text-dim);
  font-size: 13px;
}

.empty-state {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: var(--text-muted);
  font-size: 14px;
}

.empty-state button {
  position: static;
  height: 28px;
  padding: 0 14px;
}

/* Teleport 到全局工具栏的内容 */
.divider {
  width: 1px;
  height: 18px;
  margin: 0 4px;
  background: var(--border);
}

.tool-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.tool-button {
  position: static;
  width: 30px;
  height: 26px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  color: var(--text-muted);
  font-size: 13px;
}

.tool-button:hover:not(:disabled) {
  background: var(--bg-3);
  color: var(--text);
}

.tool-button:disabled {
  opacity: 0.35;
}

.script-area {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
}

.script-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.script-meta {
  color: var(--text-dim);
  font-size: 12px;
  margin-right: auto;
}

.script-editor {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-0);
  overflow: hidden;
}

.script-gutter {
  flex: 0 0 auto;
  margin: 0;
  padding: 10px 8px;
  min-width: 42px;
  text-align: right;
  color: var(--text-dim);
  background: var(--bg-1);
  border-right: 1px solid var(--border);
  font-family: 'Cascadia Code', 'Consolas', monospace;
  font-size: 12px;
  line-height: 20px;
  overflow: hidden;
  user-select: none;
}

.script-text {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  padding: 10px 12px;
  border: none;
  background: transparent;
  color: var(--text);
  font-family: 'Cascadia Code', 'Consolas', monospace;
  font-size: 12px;
  line-height: 20px;
  resize: none;
  outline: none;
  white-space: pre;
  overflow: auto;
  position: static;
  text-align: left;
}

.script-hint {
  margin: 0;
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.5;
}

.script-hint code {
  color: var(--accent);
  background: var(--bg-2);
  padding: 0 4px;
  border-radius: 4px;
}

.script-error {
  margin: 0;
  padding: 6px 8px;
  border-radius: 6px;
  background: rgba(239, 68, 68, 0.12);
  color: #f87171;
  font-size: 12px;
  white-space: pre-wrap;
}

.script-ok {
  margin: 0;
  color: #34d399;
  font-size: 12px;
}
</style>
