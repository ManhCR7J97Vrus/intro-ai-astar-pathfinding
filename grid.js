/* One shared definition of the 20 x 20 grid and movement rules. */
(function () {
  'use strict';
  const N = 20;
  const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const key = (row, col) => row * N + col;

  function createGrid() {
    return Array.from({length: N}, () => Array(N).fill(0));
  }

  function validate(grid, start, goal) {
    if (!Array.isArray(grid) || grid.length !== N ||
        grid.some(row => !Array.isArray(row) || row.length !== N ||
          row.some(cell => cell !== 0 && cell !== 1))) {
      throw new Error('Bản đồ phải là lưới 20 × 20 gồm ô 0 hoặc 1');
    }
    for (const point of [start, goal]) {
      if (!Array.isArray(point) || point.length !== 2 ||
          !point.every(Number.isInteger) ||
          point[0] < 0 || point[1] < 0 || point[0] >= N || point[1] >= N ||
          grid[point[0]][point[1]] === 1) {
        throw new Error('S/G không hợp lệ');
      }
    }
  }

  function neighbors(grid, row, col) {
    return DIRS.map(([dr, dc]) => [row + dr, col + dc])
      .filter(([r, c]) => r >= 0 && c >= 0 && r < N && c < N && grid[r][c] === 0);
  }

  function sampleGrid() {
    const grid = createGrid();
    for (let row = 2; row < 18; row++) if (row !== 9) grid[row][9] = 1;
    return grid;
  }

  function randomGrid(start, goal) {
    const grid = createGrid();
    for (let row = 0; row < N; row++) for (let col = 0; col < N; col++) {
      grid[row][col] = Math.random() < 0.27 ? 1 : 0;
    }
    grid[start[0]][start[1]] = 0;
    grid[goal[0]][goal[1]] = 0;
    return grid;
  }

  window.GridMap = {N, key, createGrid, validate, neighbors, sampleGrid, randomGrid};
})();
