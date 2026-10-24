const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const context = {window: {}};
for (const file of ['grid.js', 'pathfinding.js', 'tests/cases.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
}
const results = context.window.PathfindingTests.runTests();
for (const result of results) {
  console.log((result.passed ? 'PASS' : 'FAIL') + ': ' + result.name +
    (result.passed ? '' : ' — ' + result.detail));
}
assert.equal(results.filter(result => result.passed).length, results.length,
  'Some pathfinding cases failed');
console.log(results.length + '/' + results.length + ' cases passed');
