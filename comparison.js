/* Repeatable comparison of A-star and BFS on fixed 20 x 20 maps. */
(function () {
  'use strict';
  const {N, createGrid, sampleGrid} = window.GridMap;
  const algorithms = [['A*', window.Pathfinding.astar], ['BFS', window.Pathfinding.bfs]];

  function scenarios() {
    const empty = createGrid();
    const detour = createGrid();
    detour[1].fill(1);
    detour[1][N - 1] = 0;
    const blocked = createGrid();
    blocked[1].fill(1);
    return [
      {name: 'Bản đồ trống', grid: empty, start: [0, 0], goal: [19, 19], cost: 38},
      {name: 'Bản đồ mẫu', grid: sampleGrid(), start: [0, 0], goal: [19, 19], cost: 38},
      {name: 'Tường có khe', grid: detour, start: [0, 0], goal: [2, 0], cost: 40},
      {name: 'Tường kín', grid: blocked, start: [0, 0], goal: [2, 0], cost: null},
    ];
  }

  function runComparison(repeats = 100, currentMap = null) {
    if (!Number.isInteger(repeats) || repeats < 1 || repeats > 1000) {
      throw new Error('Số lần lặp phải là số nguyên từ 1 đến 1000');
    }
    const rows = [];
    const maps = currentMap ? [currentMap] : scenarios();
    for (const scenario of maps) {
      window.GridMap.validate(scenario.grid, scenario.start, scenario.goal);
      const gridSnapshot = JSON.stringify(scenario.grid);
      const gridJson = JSON.stringify(scenario.grid);
      const startText = scenario.start.join(',');
      const goalText = scenario.goal.join(',');
      const wallCount = scenario.grid.reduce((sum, row) =>
        sum + row.reduce((count, cell) => count + cell, 0), 0);
      const totals = [0, 0];
      const results = [null, null];
      // Warm up both algorithms before measuring this map.
      for (const [, search] of algorithms) search(scenario.grid, scenario.start, scenario.goal, false);
      for (let i = 0; i < repeats; i++) {
        // Alternate run order to reduce the effect of one algorithm always going first.
        for (const index of i % 2 ? [1, 0] : [0, 1]) {
          const started = performance.now();
          const result = algorithms[index][1](scenario.grid, scenario.start, scenario.goal, false);
          totals[index] += performance.now() - started;
          const knownCostMismatch = Object.hasOwn(scenario, 'cost') &&
            (result.cost !== scenario.cost || result.found !== (scenario.cost !== null));
          if (knownCostMismatch || result.trace.length !== 0 ||
              (!result.found && (result.cost !== null || result.path.length !== 0)) ||
              (result.found && (result.path.length !== result.cost + 1 ||
                result.path[0][0] !== scenario.start[0] || result.path[0][1] !== scenario.start[1] ||
                result.path[result.path.length - 1][0] !== scenario.goal[0] ||
                result.path[result.path.length - 1][1] !== scenario.goal[1]))) {
            throw new Error('Kết quả sai trên: ' + scenario.name + ' / ' + algorithms[index][0]);
          }
          if (result.found) {
            for (let p = 0; p < result.path.length; p++) {
              const [row, col] = result.path[p];
              if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || col < 0 ||
                  row >= N || col >= N || scenario.grid[row][col] !== 0 ||
                  (p > 0 && Math.abs(row - result.path[p - 1][0]) +
                    Math.abs(col - result.path[p - 1][1]) !== 1)) {
                throw new Error('Đường đi không hợp lệ trên: ' + scenario.name);
              }
            }
          }
          if (results[index] && results[index].expanded_count !== result.expanded_count) {
            throw new Error('Số ô mở rộng thay đổi trên: ' + scenario.name);
          }
          results[index] = result;
        }
      }
      if (results[0].found !== results[1].found || results[0].cost !== results[1].cost) {
        throw new Error('A* và BFS cho kết quả khác nhau trên: ' + scenario.name);
      }
      if (JSON.stringify(scenario.grid) !== gridSnapshot) {
        throw new Error('Thuật toán đã thay đổi bản đồ: ' + scenario.name);
      }
      algorithms.forEach(([algorithm], index) => {
        const result = results[index];
        rows.push({map: scenario.name, algorithm, found: result.found,
          cost: result.cost, expanded_count: result.expanded_count,
          average_ms: totals[index] / repeats, repeats, start: startText,
          goal: goalText, wall_count: wallCount, grid_json: gridJson});
      });
    }
    return rows;
  }

  function toCsv(rows) {
    const quote = value => '"' + String(value).replace(/"/g, '""') + '"';
    return ['map,algorithm,found,cost,expanded_count,average_ms,repeats,start,goal,wall_count,grid_json',
      ...rows.map(row => [quote(row.map), quote(row.algorithm), row.found,
        row.cost === null ? '' : row.cost, row.expanded_count,
        row.average_ms.toFixed(4), row.repeats, quote(row.start), quote(row.goal),
        row.wall_count, quote(row.grid_json)].join(','))].join('\r\n') + '\r\n';
  }

  window.Comparison = {runComparison, toCsv};
})();
