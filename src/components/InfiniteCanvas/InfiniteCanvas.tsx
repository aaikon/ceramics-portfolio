import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { sameRange, visibleCellRange, type CellRange, type Point } from '../../lib/grid'
import styles from './InfiniteCanvas.module.css'
import { usePan } from './usePan'

export interface InfiniteCanvasProps {
  cellWidth: number
  cellHeight: number
  /** Vertical shift of every odd column, as a fraction of cellHeight. 0 = regular grid. */
  stagger?: number
  /** Extra cells rendered beyond each viewport edge. */
  overscan?: number
  /** Content of the cell at (col, row). Called only for cells near the viewport. */
  renderCell: (col: number, row: number) => ReactNode
  /** Accessible name of the pannable region. */
  label: string
  className?: string
}

/**
 * An endless grid that can be panned in any direction. Only cells near the viewport are
 * rendered; panning moves one transformed layer without re-rendering React every frame.
 */
export function InfiniteCanvas({
  cellWidth,
  cellHeight,
  stagger = 0,
  overscan = 1,
  renderCell,
  label,
  className,
}: InfiniteCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const viewportSize = useRef({ width: 0, height: 0 })
  const [range, setRange] = useState<CellRange | null>(null)

  const update = useCallback(
    (offset: Point) => {
      if (worldRef.current) {
        worldRef.current.style.transform = `translate3d(${-offset.x}px, ${-offset.y}px, 0)`
      }
      const cell = { width: cellWidth, height: cellHeight }
      const next = visibleCellRange(offset, viewportSize.current, cell, overscan)
      setRange((prev) => (prev && sameRange(prev, next) ? prev : next))
    },
    [cellWidth, cellHeight, overscan],
  )

  const { offset, dragged, setOffset } = usePan(viewportRef, { onChange: update })

  // Measure the viewport and start with cell (0, 0) centred. Resizes keep the position.
  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    viewportSize.current = { width: el.clientWidth, height: el.clientHeight }
    setOffset({
      x: cellWidth / 2 - viewportSize.current.width / 2,
      y: cellHeight / 2 - viewportSize.current.height / 2,
    })
  }, [setOffset, cellWidth, cellHeight])

  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      viewportSize.current = { width: el.clientWidth, height: el.clientHeight }
      update(offset.current)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [update, offset])

  // A drag that ends over a cell must not count as a click on it.
  const onClickCapture = (e: MouseEvent) => {
    if (dragged.current) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  const cells: ReactNode[] = []
  if (range) {
    for (let row = range.rowStart; row <= range.rowEnd; row++) {
      for (let col = range.colStart; col <= range.colEnd; col++) {
        const x = col * cellWidth
        const y = (row + (Math.abs(col % 2) === 1 ? stagger : 0)) * cellHeight
        cells.push(
          <div
            key={`${col}:${row}`}
            className={styles.cell}
            data-cell={`${col}:${row}`}
            style={{
              width: cellWidth,
              height: cellHeight,
              transform: `translate3d(${x}px, ${y}px, 0)`,
            }}
          >
            {renderCell(col, row)}
          </div>,
        )
      }
    }
  }

  return (
    <div
      ref={viewportRef}
      className={className ? `${styles.viewport} ${className}` : styles.viewport}
      role="region"
      aria-roledescription="pannable gallery"
      aria-label={label}
      tabIndex={0}
      onClickCapture={onClickCapture}
    >
      <div ref={worldRef} className={styles.world} data-testid="canvas-world">
        {cells}
      </div>
    </div>
  )
}
