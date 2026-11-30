'use strict'

// 开发态启动入口。某些宿主/终端会全局设置 ELECTRON_RUN_AS_NODE=1，
// 这样 electron 会以纯 Node 运行、require('electron') 拿不到 app/nativeTheme，
// 表现为启动即崩。先删掉这个变量，再交给 vue-cli-service。
delete process.env.ELECTRON_RUN_AS_NODE

const path = require('path')
const { spawn } = require('child_process')

const root = path.join(__dirname, '..')
const cli = path.join(root, 'node_modules', '@vue', 'cli-service', 'bin', 'vue-cli-service.js')

const child = spawn(process.execPath, [cli, 'electron:serve', ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  env: process.env,
})

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal)
  else process.exit(code === null ? 1 : code)
})
