const path = require('path')
const fs = require('fs')

const filePath = path.join(__dirname, './extraResources/template/game.project')
const file = JSON.parse(fs.readFileSync(filePath, 'utf-8'))

console.log('path:',filePath)
console.log(file)
