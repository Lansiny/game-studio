const path = require('path')
const fs = require('fs')
const databasePath = path.join('C:\\Users\\Lansiny\\Desktop\\project\\Data\\', 'Database.json')

const database = JSON.parse(fs.readFileSync(databasePath, 'utf-8'))
console.log(databasePath)
