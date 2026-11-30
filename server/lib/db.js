const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');

/**
 * Read JSON data from a file
 * @param {string} filename - e.g. 'users'
 * @returns {Array}
 */
const readData = (filename) => {
  const filePath = path.join(dataDir, `${filename}.json`);
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

/**
 * Write JSON data to a file
 * @param {string} filename - e.g. 'users'
 * @param {Array} data
 */
const writeData = (filename, data) => {
  const filePath = path.join(dataDir, `${filename}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};

module.exports = { readData, writeData };
