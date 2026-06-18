// Generic JSON list/object store under userData (one file per name).
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

function file(name) { return path.join(app.getPath('userData'), name + '.json'); }

function read(name, fallback) {
  try { return JSON.parse(fs.readFileSync(file(name), 'utf8')); }
  catch { return fallback === undefined ? [] : fallback; }
}

function write(name, data) {
  try { fs.writeFileSync(file(name), JSON.stringify(data, null, 2)); }
  catch (e) { console.error('[store] write failed:', name, e); }
}

module.exports = { read, write };
