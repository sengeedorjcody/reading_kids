export type PyramidGrid = (number | null)[][];
export type SolvedPyramid = number[][];

export interface CellCoord {
  r: number;
  c: number;
}

export interface HintStep {
  target: CellCoord;
  operation: "+" | "−";
  a: number;
  b: number;
  answer: number;
  sources: [CellCoord, CellCoord];
  relation: "top" | "left" | "right";
}

export type PyramidLevel = 1 | 2 | 3 | 4;

export interface LevelConfig {
  level: PyramidLevel;
  rows: 3 | 4;
  label: string;
  sublabel: string;
  jpLabel: string;
  color: string;
  icon: string;
}

export const PYRAMID_LEVELS: Record<PyramidLevel, LevelConfig> = {
  1: {
    level: 1,
    rows: 3,
    label: "3 давхар · Доороос",
    sublabel: "Зөвхөн нэмэх",
    jpLabel: "3だん・したから",
    color: "#22c55e",
    icon: "🌱",
  },
  2: {
    level: 2,
    rows: 3,
    label: "3 давхар · Холимог",
    sublabel: "Нэмэх ба хасах",
    jpLabel: "3だん・まぜまぜ",
    color: "#3b82f6",
    icon: "⭐",
  },
  3: {
    level: 3,
    rows: 4,
    label: "4 давхар · 20 хүртэл",
    sublabel: "Даалгавартай ижил",
    jpLabel: "4だん・20まで",
    color: "#f97316",
    icon: "🔥",
  },
  4: {
    level: 4,
    rows: 4,
    label: "4 давхар · Сорилт",
    sublabel: "Том тоонууд",
    jpLabel: "4だん・チャレンジ",
    color: "#8b5cf6",
    icon: "🚀",
  },
};

export interface PyramidPuzzle {
  rows: number;
  clues: PyramidGrid;
  solution: SolvedPyramid;
}

export function createEmptyGrid(rows: number): PyramidGrid {
  return Array.from({ length: rows }, (_, r) => Array<number | null>(r + 1).fill(null));
}

export function cloneGrid(grid: PyramidGrid): PyramidGrid {
  return grid.map((row) => [...row]);
}

export function buildPyramidFromBottom(bottom: number[]): SolvedPyramid {
  const rows = bottom.length;
  const pyramid: SolvedPyramid = Array.from({ length: rows }, () => []);
  pyramid[rows - 1] = [...bottom];
  for (let r = rows - 2; r >= 0; r--) {
    const row: number[] = [];
    for (let c = 0; c <= r; c++) {
      row.push(pyramid[r + 1][c] + pyramid[r + 1][c + 1]);
    }
    pyramid[r] = row;
  }
  return pyramid;
}

/**
 * Finds a single elementary addition/subtraction step that determines `target`
 * from two already-filled neighboring bricks in the same triangle.
 */
export function findHintForCell(grid: PyramidGrid, target: CellCoord): HintStep | null {
  const rows = grid.length;
  const { r, c } = target;
  if (r < 0 || r >= rows || c < 0 || c > r) return null;
  if (grid[r][c] !== null) return null;

  // 1. Target is the TOP of triangle: (r, c) = (r+1, c) + (r+1, c+1)
  if (r + 1 < rows) {
    const left = grid[r + 1][c];
    const right = grid[r + 1][c + 1];
    if (left !== null && right !== null) {
      return {
        target,
        operation: "+",
        a: left,
        b: right,
        answer: left + right,
        sources: [
          { r: r + 1, c },
          { r: r + 1, c: c + 1 },
        ],
        relation: "top",
      };
    }
  }

  // 2. Target is the RIGHT child of (r-1, c-1): (r, c) = (r-1, c-1) - (r, c-1)
  if (r - 1 >= 0 && c - 1 >= 0) {
    const parent = grid[r - 1][c - 1];
    const leftSibling = grid[r][c - 1];
    if (parent !== null && leftSibling !== null) {
      return {
        target,
        operation: "−",
        a: parent,
        b: leftSibling,
        answer: parent - leftSibling,
        sources: [
          { r: r - 1, c: c - 1 },
          { r, c: c - 1 },
        ],
        relation: "right",
      };
    }
  }

  // 3. Target is the LEFT child of (r-1, c): (r, c) = (r-1, c) - (r, c+1)
  if (r - 1 >= 0 && c <= r - 1) {
    const parent = grid[r - 1][c];
    const rightSibling = grid[r][c + 1];
    if (parent !== null && rightSibling !== null) {
      return {
        target,
        operation: "−",
        a: parent,
        b: rightSibling,
        answer: parent - rightSibling,
        sources: [
          { r: r - 1, c },
          { r, c: c + 1 },
        ],
        relation: "left",
      };
    }
  }

  return null;
}

/**
 * Finds all empty cells that can currently be solved in a single elementary step.
 * Prioritizes addition steps slightly before subtraction for gentler learning flow.
 */
export function findAllSolvableHints(grid: PyramidGrid): HintStep[] {
  const hints: HintStep[] = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c <= r; c++) {
      if (grid[r][c] === null) {
        const hint = findHintForCell(grid, { r, c });
        if (hint) hints.push(hint);
      }
    }
  }
  return hints;
}

export function checkConsistency(grid: PyramidGrid): string | null {
  const rows = grid.length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= r; c++) {
      const val = grid[r][c];
      if (val !== null && (val < 0 || !Number.isInteger(val))) {
        return "0 ба түүнээс дээш бүхэл тоо оруулаарай";
      }
      if (r < rows - 1 && val !== null) {
        const left = grid[r + 1][c];
        const right = grid[r + 1][c + 1];
        if (left !== null && right !== null && left + right !== val) {
          return `${left} + ${right} нь ${val} биш байна! Тоонуудаа дахин шалгаарай`;
        }
        if (left !== null && left > val) {
          return `Дээд ${val}-аас доод ${left} нь их байна! Тоонуудаа шалгаарай`;
        }
        if (right !== null && right > val) {
          return `Дээд ${val}-аас доод ${right} нь их байна! Тоонуудаа шалгаарай`;
        }
      }
    }
  }
  return null;
}

export function propagateSolve(initial: PyramidGrid): {
  solved: boolean;
  grid: PyramidGrid;
  steps: HintStep[];
  error?: string;
} {
  const consistencyErr = checkConsistency(initial);
  if (consistencyErr) {
    return { solved: false, grid: cloneGrid(initial), steps: [], error: consistencyErr };
  }

  const grid = cloneGrid(initial);
  const steps: HintStep[] = [];

  let progressed = true;
  while (progressed) {
    progressed = false;
    const hints = findAllSolvableHints(grid);
    if (hints.length > 0) {
      const step = hints[0];
      if (step.answer < 0) {
        return {
          solved: false,
          grid,
          steps,
          error: "Хасах үйлдлийн хариу 0-ээс бага гарч байна! Тоонуудаа шалгаарай",
        };
      }
      grid[step.target.r][step.target.c] = step.answer;
      steps.push(step);
      const err = checkConsistency(grid);
      if (err) {
        return { solved: false, grid, steps, error: err };
      }
      progressed = true;
    }
  }

  const allFilled = grid.every((row) => row.every((v) => v !== null));
  return { solved: allFilled, grid, steps };
}

function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return Math.round(res);
}

/**
 * Solves any user-entered 3-row or 4-row pyramid.
 * First attempts elementary propagation; falls back to exact linear system solving
 * so valid homework puzzles always work even if they require simultaneous deduction.
 */
export function solveCustomPyramid(initial: PyramidGrid):
  | { ok: true; solution: SolvedPyramid; elementarySolvable: boolean }
  | { ok: false; error: string } {
  const rows = initial.length;
  const filledCount = initial.flat().filter((v) => v !== null).length;
  if (filledCount === 0) {
    return { ok: false, error: "Даалгавар дээрх тоонуудаа эхлээд оруулаарай!" };
  }

  const prop = propagateSolve(initial);
  if (prop.error) {
    return { ok: false, error: prop.error };
  }
  if (prop.solved) {
    return {
      ok: true,
      solution: prop.grid as SolvedPyramid,
      elementarySolvable: true,
    };
  }

  // Build linear equations in terms of the bottom row variables b[0..rows-1]
  // cell(r, c) = sum_{k=0}^{rows-1-r} C(rows-1-r, k) * b[c + k]
  const equations: number[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= r; c++) {
      const val = initial[r][c];
      if (val !== null) {
        const coeffs = Array<number>(rows + 1).fill(0);
        const height = rows - 1 - r;
        for (let k = 0; k <= height; k++) {
          coeffs[c + k] = binomial(height, k);
        }
        coeffs[rows] = val;
        equations.push(coeffs);
      }
    }
  }

  // Gaussian elimination
  const m = equations.length;
  const mat = equations.map((row) => [...row]);
  let pivotRow = 0;
  const pivotCols: number[] = [];

  for (let col = 0; col < rows && pivotRow < m; col++) {
    let best = pivotRow;
    for (let r = pivotRow + 1; r < m; r++) {
      if (Math.abs(mat[r][col]) > Math.abs(mat[best][col])) {
        best = r;
      }
    }
    if (Math.abs(mat[best][col]) < 1e-9) continue;

    [mat[pivotRow], mat[best]] = [mat[best], mat[pivotRow]];
    const div = mat[pivotRow][col];
    for (let j = col; j <= rows; j++) {
      mat[pivotRow][j] /= div;
    }
    for (let r = 0; r < m; r++) {
      if (r !== pivotRow && Math.abs(mat[r][col]) > 1e-9) {
        const factor = mat[r][col];
        for (let j = col; j <= rows; j++) {
          mat[r][j] -= factor * mat[pivotRow][j];
        }
      }
    }
    pivotCols.push(col);
    pivotRow++;
  }

  // Check for inconsistency (0 = nonzero)
  for (let r = pivotRow; r < m; r++) {
    if (Math.abs(mat[r][rows]) > 1e-6) {
      return { ok: false, error: "Тоонууд хоорондоо таарахгүй байна! Даалгавраа дахин хараарай" };
    }
  }

  if (pivotCols.length < rows) {
    const need = rows - pivotCols.length;
    return {
      ok: false,
      error: `Дахиад ${need} орчим тоо нэмж оруулбал бодогдоно!`,
    };
  }

  const bottom: number[] = [];
  for (let i = 0; i < rows; i++) {
    const val = mat[i][rows];
    const rounded = Math.round(val);
    if (Math.abs(val - rounded) > 1e-6 || rounded < 0) {
      return { ok: false, error: "Бүхэл эерэг тоон хариу гарахгүй байна! Тоонуудаа шалгаарай" };
    }
    bottom.push(rounded);
  }

  const solution = buildPyramidFromBottom(bottom);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= r; c++) {
      if (initial[r][c] !== null && initial[r][c] !== solution[r][c]) {
        return { ok: false, error: "Тоонууд хоорондоо таарахгүй байна! Дахин шалгаарай" };
      }
    }
  }

  return { ok: true, solution, elementarySolvable: false };
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a guaranteed elementary-solvable pyramid puzzle for the given level.
 */
export function generatePyramid(level: PyramidLevel): PyramidPuzzle {
  const cfg = PYRAMID_LEVELS[level];
  const rows = cfg.rows;

  // 1. Pick a bottom row whose top value fits the level target
  let bottom: number[] = [];
  let solution: SolvedPyramid = [];

  for (let attempt = 0; attempt < 200; attempt++) {
    if (level === 1) {
      bottom = Array.from({ length: 3 }, () => randInt(1, 5));
      solution = buildPyramidFromBottom(bottom);
      if (solution[0][0] <= 18) break;
    } else if (level === 2) {
      bottom = Array.from({ length: 3 }, () => randInt(1, 7));
      solution = buildPyramidFromBottom(bottom);
      if (solution[0][0] >= 8 && solution[0][0] <= 20) break;
    } else if (level === 3) {
      bottom = Array.from({ length: 4 }, () => randInt(0, 5));
      solution = buildPyramidFromBottom(bottom);
      const nonZeroCount = bottom.filter((n) => n > 0).length;
      if (nonZeroCount >= 3 && solution[0][0] >= 10 && solution[0][0] <= 20) break;
    } else {
      bottom = Array.from({ length: 4 }, () => randInt(1, 7));
      solution = buildPyramidFromBottom(bottom);
      if (solution[0][0] >= 18 && solution[0][0] <= 36) break;
    }
  }

  // 2. For level 1, simply reveal the whole bottom row
  if (level === 1) {
    const clues = createEmptyGrid(rows);
    for (let c = 0; c < rows; c++) {
      clues[rows - 1][c] = solution[rows - 1][c];
    }
    return { rows, clues, solution };
  }

  // 3. For mixed levels (2, 3, 4), choose `rows` clues across different rows
  //    such that elementary single-triangle propagation solves the entire pyramid.
  const allCoords: CellCoord[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= r; c++) {
      allCoords.push({ r, c });
    }
  }

  for (let attempt = 0; attempt < 400; attempt++) {
    const picked = shuffle(allCoords).slice(0, rows);
    const hasTopOrUpper = picked.some((p) => p.r <= 1);
    const allBottom = picked.every((p) => p.r === rows - 1);
    if (!hasTopOrUpper || allBottom) continue;

    // For 4-row puzzles, prefer having the top cell or row 1 cell given (just like the worksheet!)
    if (rows === 4 && attempt < 250 && !picked.some((p) => p.r === 0)) continue;

    const clues = createEmptyGrid(rows);
    for (const { r, c } of picked) {
      clues[r][c] = solution[r][c];
    }

    const res = propagateSolve(clues);
    if (res.solved) {
      return { rows, clues, solution };
    }
  }

  // Guaranteed fallback pattern: one cell per row (always elementary-solvable!)
  const fallbackClues = createEmptyGrid(rows);
  fallbackClues[0][0] = solution[0][0];
  fallbackClues[1][0] = solution[1][0];
  fallbackClues[2][1] = solution[2][1];
  if (rows === 4) {
    fallbackClues[3][1] = solution[3][1];
  }
  return { rows, clues: fallbackClues, solution };
}

export interface WorksheetPreset {
  name: string;
  rows: 3 | 4;
  clues: PyramidGrid;
}

export const WORKSHEET_PRESETS: WorksheetPreset[] = [
  {
    name: "Жишээ ① (3 давхар)",
    rows: 3,
    clues: [
      [13],
      [null, 5],
      [null, 2, null],
    ],
  },
  {
    name: "Жишээ ② (3 давхар)",
    rows: 3,
    clues: [
      [null],
      [null, 7],
      [6, 2, null],
    ],
  },
  {
    name: "Жишээ ③ (4 давхар)",
    rows: 4,
    clues: [
      [19],
      [12, null],
      [null, 4, null],
      [null, null, 1, null],
    ],
  },
  {
    name: "Жишээ ④ (4 давхар)",
    rows: 4,
    clues: [
      [19],
      [null, 8],
      [null, 5, null],
      [4, null, null, null],
    ],
  },
];

const JP_ONES = [
  "ぜろ",
  "いち",
  "に",
  "さん",
  "よん",
  "ご",
  "ろく",
  "なな",
  "はち",
  "きゅう",
];

export function toJapaneseNumber(n: number): string {
  if (n < 0) return `${n}`;
  if (n < 10) return JP_ONES[n];
  if (n === 10) return "じゅう";
  if (n < 20) return `じゅう${JP_ONES[n - 10]}`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return `${JP_ONES[tens]}じゅう${ones > 0 ? JP_ONES[ones] : ""}`;
  }
  return `${n}`;
}
