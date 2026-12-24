export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

/** Inclusive range of grid cells. */
export interface CellRange {
  colStart: number
  colEnd: number
  rowStart: number
  rowEnd: number
}

/** Modulo that is always non-negative, so negative cell indices wrap correctly. */
export function mod(n: number, m: number): number {
  return ((n % m) + m) % m
}

/**
 * Cells that intersect the viewport, plus `overscan` extra cells on every side.
 * `offset` is the world coordinate shown at the viewport's top-left corner.
 */
export function visibleCellRange(
  offset: Point,
  viewport: Size,
  cell: Size,
  overscan = 1,
): CellRange {
  return {
    colStart: Math.floor(offset.x / cell.width) - overscan,
    colEnd: Math.floor((offset.x + viewport.width) / cell.width) + overscan,
    rowStart: Math.floor(offset.y / cell.height) - overscan,
    rowEnd: Math.floor((offset.y + viewport.height) / cell.height) + overscan,
  }
}

export function sameRange(a: CellRange, b: CellRange): boolean {
  return (
    a.colStart === b.colStart &&
    a.colEnd === b.colEnd &&
    a.rowStart === b.rowStart &&
    a.rowEnd === b.rowEnd
  )
}

/**
 * Which item (0..count-1) to show in a cell of the infinite grid. Each row is shifted
 * by roughly a third of the collection so neighbouring cells rarely repeat an item.
 * Returns -1 when there are no items.
 */
export function itemIndexForCell(col: number, row: number, count: number): number {
  if (count <= 0) return -1
  const rowShift = Math.max(1, Math.round(count * 0.38))
  return mod(col + row * rowShift, count)
}

/**
 * Centre of a cell in world coordinates. `stagger` is the vertical shift of odd
 * columns, as a fraction of the cell height.
 */
export function cellCentre(col: number, row: number, cell: Size, stagger: number): Point {
  const shift = Math.abs(col % 2) === 1 ? stagger : 0
  return { x: (col + 0.5) * cell.width, y: (row + shift + 0.5) * cell.height }
}

/**
 * Delay (ms) before each cell in `range` appears, so the cells pop in as a ripple
 * spreading from `centre` (world coordinates) at `speed` px/ms. Keys are "col:row".
 * `stagger` is the vertical shift of odd columns, as a fraction of the cell height.
 */
export function rippleDelays(
  range: CellRange,
  cell: Size,
  stagger: number,
  centre: Point,
  speed: number,
): Map<string, number> {
  const delays = new Map<string, number>()
  for (let row = range.rowStart; row <= range.rowEnd; row++) {
    for (let col = range.colStart; col <= range.colEnd; col++) {
      const { x, y } = cellCentre(col, row, cell, stagger)
      delays.set(`${col}:${row}`, Math.round(Math.hypot(x - centre.x, y - centre.y) / speed))
    }
  }
  return delays
}
