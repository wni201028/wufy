import { test } from "node:test";
import assert from "node:assert/strict";
import {
  makeMaze,
  makePuzzle,
  puzzleNeighbors,
  puzzleSolved,
  shuffle,
  solvePuzzle,
} from "./activities.ts";
test("labirin selalu dapat dilewati hingga tujuan, untuk kedua ukuran", () => {
  for (const size of [7, 9])
    for (let n = 0; n < 30; n++) {
      const maze = makeMaze(size),
        visited = new Set(["1,1"]),
        queue = [[1, 1]];
      for (let i = 0; i < queue.length; i++) {
        const [x, y] = queue[i];
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const k = `${x + dx},${y + dy}`;
          if (maze[y + dy]?.[x + dx] === 0 && !visited.has(k)) {
            visited.add(k);
            queue.push([x + dx, y + dy]);
          }
        }
      }
      assert.ok(visited.has(`${size - 2},${size - 2}`));
      assert.equal(visited.size, maze.flat().filter((n) => n === 0).length);
      assert.ok(maze[0].every((n) => n === 1));
    }
});
test("setiap labirin baru bervariasi", () =>
  assert.ok(
    new Set(Array.from({ length: 12 }, () => JSON.stringify(makeMaze()))).size >
      8,
  ));
test("30 puzzle acak bisa diselesaikan melalui gerakan legal", () => {
  for (let i = 0; i < 30; i++) {
    const a = makePuzzle();
    assert.ok(!puzzleSolved(a));
    const path = solvePuzzle(a);
    assert.ok(path.length > 0);
    for (const n of path) {
      const z = a.indexOf(0);
      assert.ok(puzzleNeighbors(z).includes(n));
      [a[z], a[n]] = [a[n], a[z]];
    }
    assert.ok(puzzleSolved(a));
  }
});
test("petunjuk tidak mengubah array sumber", () => {
  const a = makePuzzle(),
    copy = [...a];
  solvePuzzle(a);
  assert.deepEqual(a, copy);
});
test("pengacakan kartu tidak kehilangan pasangan atau mengubah sumber", () => {
  const a = [0, 0, 1, 1, 2, 2, 3, 3],
    b = shuffle(a);
  assert.deepEqual([...b].sort(), a);
  assert.notEqual(a, b);
  assert.deepEqual(a, [0, 0, 1, 1, 2, 2, 3, 3]);
});
