/* Shared fixed-map tests for the browser and Node. */
(function () {
  'use strict';
  const {N, createGrid, sampleGrid} = window.GridMap;
  const algorithms = [['A*', window.Pathfinding.astar], ['BFS', window.Pathfinding.bfs]];

  function check(ok, message) { if (!ok) throw new Error(message); }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }

  function validPath(grid, start, goal, result) {
    const path = result.path;
    check(Array.isArray(path) && path.length > 0, 'Thiếu đường đi');
    check(same(path[0], start) && same(path[path.length - 1], goal), 'Sai điểm đầu/cuối');
    check(result.cost === path.length - 1, 'Cost khác số bước');
    for (let i = 0; i < path.length; i++) {
      const point = path[i];
      check(Array.isArray(point) && point.length === 2 && point.every(Number.isInteger), 'Tọa độ sai');
      const [r, c] = point;
      check(r >= 0 && c >= 0 && r < N && c < N && grid[r][c] === 0, 'Đường đi xuyên tường/ra ngoài');
      if (i) check(Math.abs(r - path[i - 1][0]) + Math.abs(c - path[i - 1][1]) === 1,
        'Đường đi chéo hoặc nhảy ô');
    }
  }

  function searchCase(grid, start, goal, expectedCost) {
    for (const [name, search] of algorithms) {
      const original = JSON.stringify(grid);
      const result = search(grid, start, goal);
      check(JSON.stringify(grid) === original, name + ' sửa bản đồ đầu vào');
      check(Number.isInteger(result.expanded_count) && result.expanded_count >= 1 &&
        result.expanded_count <= N * N, name + ': expanded_count sai');
      check(Array.isArray(result.trace) &&
        result.trace.filter(step => step.type === 'closed').length === result.expanded_count,
        name + ': trace không khớp expanded_count');
      if (expectedCost === null) {
        check(result.found === false && result.cost === null &&
          Array.isArray(result.path) && result.path.length === 0, name + ': phải báo vô nghiệm');
      } else {
        check(result.found === true && result.cost === expectedCost, name + ': số bước ngắn nhất sai');
        validPath(grid, start, goal, result);
      }
    }
  }

  function invalidCase(grid, start, goal) {
    for (const [name, search] of algorithms) {
      let rejected = false;
      try { search(grid, start, goal); } catch (_) { rejected = true; }
      check(rejected, name + ': chấp nhận đầu vào sai');
    }
  }

  const cases = [
    ['Bản đồ trống: 38 bước', () => searchCase(createGrid(), [0, 0], [19, 19], 38)],
    ['S trùng G: 0 bước', () => searchCase(createGrid(), [5, 5], [5, 5], 0)],
    ['Tường kín: không có đường', () => {
      const grid = createGrid(); grid[1].fill(1);
      searchCase(grid, [0, 0], [2, 0], null);
    }],
    ['Tường có khe: đường vòng 40 bước', () => {
      const grid = createGrid(); grid[1].fill(1); grid[1][19] = 0;
      searchCase(grid, [0, 0], [2, 0], 40);
    }],
    ['Hai đường tối ưu: cùng độ dài 2 bước', () => {
      const grid = Array.from({length: N}, () => Array(N).fill(1));
      for (const [r, c] of [[0, 0], [0, 1], [1, 0], [1, 1]]) grid[r][c] = 0;
      searchCase(grid, [0, 0], [1, 1], 2);
    }],
    ['Bản đồ mẫu: tường và khe đúng vị trí', () => {
      const grid = sampleGrid();
      check(grid[8][9] === 1 && grid[9][9] === 0 && grid[10][9] === 1, 'Sai khe bản đồ mẫu');
      searchCase(grid, [0, 0], [19, 19], 38);
    }],
    ['Từ chối bản đồ, S/G sai', () => {
      invalidCase([[0]], [0, 0], [0, 0]);
      const grid = createGrid(); grid[2][2] = 2;
      invalidCase(grid, [0, 0], [2, 2]);
      grid[2][2] = 0; grid[0][0] = 1;
      invalidCase(grid, [0, 0], [1, 1]);
      invalidCase(grid, [1, 1], [N, 0]);
      invalidCase(grid, [1, 1], [0.5, 0]);
    }],
  ];

  window.PathfindingTests = {
    runTests: () => cases.map(([name, run]) => {
      try { run(); return {name, passed: true, detail: 'Đạt'}; }
      catch (error) { return {name, passed: false, detail: error.message}; }
    }),
  };
})();
