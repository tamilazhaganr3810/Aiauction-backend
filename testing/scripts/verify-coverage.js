'use strict';

const fs = require('fs');
const path = require('path');

const testsDir = path.resolve(__dirname, '../tests');
const idRegex = /\b(WEB|AND|API|DB|INT|VAL|AUTH|SEC|PERF|ACC|REL|AI)-\d{3}\b/g;

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walk(full));
    else if (entry.name.endsWith('.spec.js')) results.push(full);
  }
  return results;
}

const files = walk(testsDir);
const counts = {};
const uniqueIds = new Set();

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const matches = content.match(idRegex) || [];
  for (const id of matches) {
    uniqueIds.add(id);
    const prefix = id.split('-')[0];
    counts[prefix] = (counts[prefix] || 0) + 1;
  }
}

console.log('=== Test Coverage Verification ===');
console.log('Unique Test IDs:', uniqueIds.size);
console.log('Breakdown by prefix:', counts);

if (uniqueIds.size < 400) {
  console.error(`FAIL: Expected >= 400 unique test IDs, found ${uniqueIds.size}`);
  process.exit(1);
}
console.log('PASS: Minimum 400 unique test cases verified.');
