import { useState } from 'react'
import styles from './CutoutImage.module.css'

type Status = 'loading' | 'loaded' | 'error'

/**
 * Sources that have finished loading in this session. The infinite grid mounts the same
 * image over and over while panning; once loaded (and cached), it appears instantly.
 */
const loadedSources = new Set<string>()

interface CutoutImageProps {
  src: string
  alt: string
  className?: string
}

/**
 * An image of a piece photographed without a background. While it loads, a soft
 * vessel-shaped placeholder pulses in its place; the image then fades in over it.
 */
export function CutoutImage({ src, alt, className }: CutoutImageProps) {
  const [initiallyLoaded] = useState(() => loadedSources.has(src))
  const [status, setStatus] = useState<Status>(initiallyLoaded ? 'loaded' : 'loading')

  return (
    <div className={className ? `${styles.frame} ${className}` : styles.frame} data-status={status}>
      {!initiallyLoaded && <div className={styles.placeholder} aria-hidden="true" />}
      <img
        className={styles.image}
        src={src}
        alt={alt}
        draggable={false}
        decoding="async"
        onLoad={() => {
          loadedSources.add(src)
          setStatus('loaded')
        }}
        onError={() => setStatus('error')}
      />
    </div>
  )
}
