"use strict";
const path = require("path");
const fs = require("fs");

const assetsLoader = {
  assets: {},
  get: function (assetDirPath) {
    if (!assetDirPath) {
      return false;
    }
    this.listDir(this.assets, assetDirPath);
    return this.assets;
  },
  listDir: function (assets, dir) {
    const assetList = fs.readdirSync(dir, "utf-8");
    for (var i = 0; i < assetList.length; i++) {
      const asset = path.join(dir.toString(), assetList[i]);
      const stat = fs.lstatSync(asset);
      if (stat.isDirectory()) {
        assets[assetList[i]] = {};
        this.listDir(assets[assetList[i]], path.join(asset, "/"));
      } else {
        assets[assetList[i].split(".")[0]] = asset.toString();
      }
    }
  },
};

const assets = assetsLoader.get(path.join(__dirname, "../../assets/"));

module.exports = { assets };
