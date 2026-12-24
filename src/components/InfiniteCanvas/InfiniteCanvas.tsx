import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  cellCentre,
  rippleDelays,
  sameRange,
  visibleCellRange,
  type CellRange,
  type Point,
} from '../../lib/grid'
import styles from './InfiniteCanvas.module.css'
import { usePan } from './usePan'

/** How fast the intro ripple travels outwards from the centre (px per ms). */
const RIPPLE_SPEED = 3
/** Duration of each cell's appear animation (ms). Passed to CSS as --ripple-duration. */
const RIPPLE_DURATION = 340

export interface CellActions {
  /** Smoothly pan so this cell sits in the centre of the viewport. */
  centre: () => void
}

export interface InfiniteCanvasProps {
  cellWidth: number
  cellHeight: number
  /** Vertical shift of every odd column, as a fraction of cellHeight. 0 = regular grid. */
  stagger?: number
  /** Extra cells rendered beyond each viewport edge. */
  overscan?: number
  /** Content of the cell at (col, row). Called only for cells near the viewport. */
  renderCell: (col: number, row: number, actions: CellActions) => ReactNode
  /** Play an intro where the first cells appear in a ripple spreading out from the centre. */
  rippleIn?: boolean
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
  rippleIn = false,
  label,
  className,
}: InfiniteCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const viewportSize = useRef({ width: 0, height: 0 })
  const [range, setRange] = useState<CellRange | null>(null)
  /** Intro delay (ms) per cell key, for the cells on screen at the first render only. */
  const [ripple, setRipple] = useState<Map<string, number> | null>(null)
  const rippleStarted = useRef(false)

  const update = useCallback(
    (offset: Point) => {
      if (worldRef.current) {
        worldRef.current.style.transform = `translate3d(${-offset.x}px, ${-offset.y}px, 0)`
      }
      const cell = { width: cellWidth, height: cellHeight }
      const next = visibleCellRange(offset, viewportSize.current, cell, overscan)
      setRange((prev) => (prev && sameRange(prev, next) ? prev : next))

      if (rippleIn && !rippleStarted.current) {
        rippleStarted.current = true
        const centre = {
          x: offset.x + viewportSize.current.width / 2,
          y: offset.y + viewportSize.current.height / 2,
        }
        setRipple(rippleDelays(next, cell, stagger, centre, RIPPLE_SPEED))
      }
    },
    [cellWidth, cellHeight, overscan, rippleIn, stagger],
  )

  const { offset, dragged, setOffset, centreOn } = usePan(viewportRef, { onChange: update })

  const centreCell = useCallback(
    (col: number, row: number) =>
      centreOn(cellCentre(col, row, { width: cellWidth, height: cellHeight }, stagger)),
    [cellWidth, cellHeight, stagger, centreOn],
  )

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

  // Once the last cell has finished appearing, end the intro so later cells just appear.
  useEffect(() => {
    if (!ripple) return
    const lastDelay = Math.max(0, ...ripple.values())
    const timer = setTimeout(() => setRipple(null), lastDelay + RIPPLE_DURATION)
    return () => clearTimeout(timer)
  }, [ripple])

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
        const key = `${col}:${row}`
        const x = col * cellWidth
        const y = (row + (Math.abs(col % 2) === 1 ? stagger : 0)) * cellHeight
        const delay = ripple?.get(key)
        cells.push(
          <div
            key={key}
            className={styles.cell}
            data-cell={key}
            style={{
              width: cellWidth,
              height: cellHeight,
              transform: `translate3d(${x}px, ${y}px, 0)`,
            }}
          >
            <div
              className={
                delay === undefined ? styles.content : `${styles.content} ${styles.rippleIn}`
              }
              style={
                delay === undefined
                  ? undefined
                  : ({
                      '--ripple-delay': `${delay}ms`,
                      '--ripple-duration': `${RIPPLE_DURATION}ms`,
                    } as CSSProperties)
              }
            >
              {renderCell(col, row, { centre: () => centreCell(col, row) })}
            </div>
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
      // Layout is done with transforms; undo any scroll the browser does to reveal focus.
      onScroll={(e) => {
        e.currentTarget.scrollTop = 0
        e.currentTarget.scrollLeft = 0
      }}
    >
      <div ref={worldRef} className={styles.world} data-testid="canvas-world">
        {cells}
      </div>
    </div>
  )
}
