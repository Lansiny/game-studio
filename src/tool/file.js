"use strict";

const fs = require("fs");

function read(path) {
  try {
    return fs.readFileSync(path);
  } catch (err) {
    console.log(err);
  }
}

function write(path, body) {
  try {
    fs.writeFileSync(path, body);
  } catch (err) {
    console.log(err);
  }
}

module.exports = {
  read,
  write,
};
