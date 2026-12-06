export function shuffle<T>(input: readonly T[], random = Math.random): T[] {
  const a = [...input];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function makeMaze(size = 9, random = Math.random): number[][] {
  const n = size === 7 ? 7 : 9;
  const maze = Array.from({ length: n }, () => Array(n).fill(1) as number[]);
  const stack: [[number, number]] | [number, number][] = [[1, 1]];
  maze[1][1] = 0;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const options = shuffle(
      [
        [2, 0],
        [-2, 0],
        [0, 2],
        [0, -2],
      ],
      random,
    ).filter(
      ([dx, dy]) =>
        x + dx > 0 &&
        x + dx < n - 1 &&
        y + dy > 0 &&
        y + dy < n - 1 &&
        maze[y + dy][x + dx] === 1,
    );
    if (!options.length) {
      stack.pop();
      continue;
    }
    const [dx, dy] = options[0];
    maze[y + dy / 2][x + dx / 2] = 0;
    maze[y + dy][x + dx] = 0;
    stack.push([x + dx, y + dy]);
  }
  return maze;
}
export function puzzleNeighbors(z: number) {
  return [z - 3, z + 3, z % 3 ? z - 1 : -1, z % 3 < 2 ? z + 1 : -1].filter(
    (n) => n >= 0 && n < 9,
  );
}
export function makePuzzle(random = Math.random) {
  const a = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  let previous = -1;
  for (let i = 0; i < 14; i++) {
    const z = a.indexOf(0),
      opts = puzzleNeighbors(z).filter((n) => n !== previous),
      n = opts[Math.floor(random() * opts.length)];
    [a[z], a[n]] = [a[n], a[z]];
    previous = z;
  }
  if (a.every((v, i) => v === (i + 1) % 9)) [a[7], a[8]] = [a[8], a[7]];
  return a;
}
export const puzzleSolved = (tiles: readonly number[]) =>
  tiles.every((v, i) => v === (i + 1) % 9);
/** IDA* with Manhattan distance: returns legal tile indexes for a gentle hint. */
export function solvePuzzle(input: readonly number[]): number[] {
  const a = [...input],
    path: number[] = [];
  const h = () =>
    a.reduce(
      (s, n, i) =>
        n
          ? s +
            Math.abs(Math.floor(i / 3) - Math.floor((n - 1) / 3)) +
            Math.abs((i % 3) - ((n - 1) % 3))
          : s,
      0,
    );
  let visited = 0;
  function search(g: number, bound: number, previous: number): number {
    const estimate = g + h();
    if (estimate > bound) return estimate;
    if (puzzleSolved(a)) return -1;
    if (++visited > 300000) return Infinity;
    let min = Infinity;
    const z = a.indexOf(0);
    for (const n of puzzleNeighbors(z)) {
      if (n === previous) continue;
      [a[z], a[n]] = [a[n], a[z]];
      path.push(n);
      const result = search(g + 1, bound, z);
      if (result === -1) return -1;
      path.pop();
      [a[z], a[n]] = [a[n], a[z]];
      min = Math.min(min, result);
    }
    return min;
  }
  let bound = h();
  while (bound <= 36) {
    const result = search(0, bound, -1);
    if (result === -1) return [...path];
    if (!Number.isFinite(result)) break;
    bound = result;
  }
  return [];
}
