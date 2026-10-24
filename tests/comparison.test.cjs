const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {performance} = require('node:perf_hooks');

const context = {window: {}, performance};
for (const file of ['grid.js', 'pathfinding.js', 'comparison.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
}

const {createGrid} = context.window.GridMap;
const {astar, bfs} = context.window.Pathfinding;
for (const search of [astar, bfs]) {
  const withTrace = search(createGrid(), [0, 0], [1, 1]);
  const withoutTrace = search(createGrid(), [0, 0], [1, 1], false);
  assert.ok(withTrace.trace.length > 0, 'the demo must still record animation steps');
  assert.equal(withoutTrace.trace.length, 0, 'comparison must skip animation steps');
  assert.equal(withTrace.cost, withoutTrace.cost);
  assert.equal(withTrace.expanded_count, withoutTrace.expanded_count);
}

const rows = context.window.Comparison.runComparison(3);
assert.equal(rows.length, 8, 'four maps, two algorithms each');
for (let i = 0; i < rows.length; i += 2) {
  const a = rows[i], b = rows[i + 1];
  assert.equal(a.map, b.map);
  assert.equal(a.algorithm, 'A*');
  assert.equal(b.algorithm, 'BFS');
  assert.equal(a.cost, b.cost);
  assert.equal(a.found, b.found);
  for (const row of [a, b]) {
    assert.equal(row.repeats, 3);
    assert.ok(Number.isInteger(row.expanded_count) && row.expanded_count > 0);
    assert.ok(Number.isFinite(row.average_ms) && row.average_ms >= 0);
  }
}
assert.equal(rows[6].found, false, 'blocked map has no path');
assert.equal(rows[6].cost, null);
const csv = context.window.Comparison.toCsv(rows);
assert.equal(csv.trim().split('\r\n').length, 9, 'CSV header plus eight records');
assert.ok(csv.includes('"Tường có khe","A*",true,40,'));
assert.throws(() => context.window.Comparison.runComparison(0));
console.log('PASS: comparison, CSV, and optional trace');
