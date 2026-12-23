import { useCallback, useMemo } from 'react'
import { itemIndexForCell } from '../../lib/grid'
import type { Piece } from '../../types/piece'
import { InfiniteCanvas } from '../InfiniteCanvas/InfiniteCanvas'
import styles from './WorksGrid.module.css'

const CELL_WIDTH = 320
const CELL_HEIGHT = 360
/** Odd columns sit half a cell lower, for a less rigid, salon-style layout. */
const STAGGER = 0.5

interface WorksGridProps {
  pieces: Piece[]
}

/** All works, tiled endlessly on a canvas you can pan in any direction. */
export function WorksGrid({ pieces }: WorksGridProps) {
  const shown = useMemo(() => pieces.filter((piece) => piece.images.length > 0), [pieces])

  const renderCell = useCallback(
    (col: number, row: number) => {
      const piece = shown[itemIndexForCell(col, row, shown.length)]
      const image = piece.images[0]
      return (
        <figure className={styles.piece}>
          <img
            className={styles.image}
            src={image.src}
            alt={image.alt}
            draggable={false}
            decoding="async"
          />
          <figcaption className={styles.caption}>
            {piece.title}
            <span className={styles.year}>{piece.year}</span>
          </figcaption>
        </figure>
      )
    },
    [shown],
  )

  if (shown.length === 0) {
    return <p className={styles.empty}>Works coming soon.</p>
  }

  return (
    <>
      <InfiniteCanvas
        cellWidth={CELL_WIDTH}
        cellHeight={CELL_HEIGHT}
        stagger={STAGGER}
        renderCell={renderCell}
        rippleIn
        label="Works. Drag, scroll or use the arrow keys to explore."
      />
      {/* The canvas repeats endlessly; screen readers get each work once. */}
      <ul className="visually-hidden" aria-label="All works">
        {shown.map((piece) => (
          <li key={piece.slug}>
            {piece.title}, {piece.year}
          </li>
        ))}
      </ul>
    </>
  )
}
