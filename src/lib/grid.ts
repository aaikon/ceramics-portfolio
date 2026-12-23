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
