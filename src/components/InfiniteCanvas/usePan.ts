import { useCallback, useEffect, useRef, type RefObject } from 'react'
import type { Point } from '../../lib/grid'

/** Velocity multiplier per 16 ms frame while gliding after a fling. */
const FRICTION = 0.94
/** Glide stops below this speed (px/ms). */
const MIN_SPEED = 0.02
/** Pointer movement (px) after which a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 4
/** Release this long (ms) after the last move means the pointer was held still: no fling. */
const FLING_TIMEOUT = 80
/** Duration of an animated pan (ms): a base plus a little per pixel travelled, capped. */
const PAN_TO_BASE = 350
const PAN_TO_PER_PX = 0.35
const PAN_TO_MAX = 900

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

interface PanOptions {
  /** Called with the new offset, at most once per animation frame. */
  onChange: (offset: Point) => void
  /** Distance (px) one arrow-key press pans. */
  keyboardStep?: number
}

/**
 * Pans an unbounded 2D offset with pointer drag (mouse, touch, pen), wheel/trackpad
 * and arrow keys, with momentum after a fling unless the user prefers reduced motion.
 * `centreOn` animates so a world point ends up in the middle of the element; any user
 * input interrupts it.
 */
export function usePan(
  target: RefObject<HTMLElement | null>,
  { onChange, keyboardStep = 160 }: PanOptions,
) {
  const offset = useRef<Point>({ x: 0, y: 0 })
  /** True if the current/last press moved far enough to be a drag. */
  const dragged = useRef(false)
  const onChangeRef = useRef(onChange)
  const centreOnRef = useRef<(point: Point) => void>(() => {})

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const setOffset = useCallback((next: Point) => {
    offset.current = { ...next }
    onChangeRef.current({ ...next })
  }, [])

  useEffect(() => {
    const el = target.current
    if (!el) return

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let frame = 0
    let glideFrame = 0
    let tweenFrame = 0
    let pointerId: number | null = null
    let start = { x: 0, y: 0 }
    let last = { x: 0, y: 0, t: 0 }
    let velocity = { x: 0, y: 0 }

    const flush = () => {
      frame = 0
      onChangeRef.current({ ...offset.current })
    }
    const panBy = (dx: number, dy: number) => {
      offset.current.x += dx
      offset.current.y += dy
      if (!frame) frame = requestAnimationFrame(flush)
    }

    const stopGlide = () => {
      cancelAnimationFrame(glideFrame)
      glideFrame = 0
    }
    const stopTween = () => {
      cancelAnimationFrame(tweenFrame)
      tweenFrame = 0
    }
    const stopMotion = () => {
      stopGlide()
      stopTween()
    }

    const panTo = (target: Point) => {
      stopMotion()
      const from = { ...offset.current }
      const distance = Math.hypot(target.x - from.x, target.y - from.y)
      if (reducedMotion?.matches || distance < 1) {
        offset.current = { ...target }
        onChangeRef.current({ ...target })
        return
      }
      const duration = Math.min(PAN_TO_MAX, PAN_TO_BASE + distance * PAN_TO_PER_PX)
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        const eased = easeOutCubic(t)
        offset.current = {
          x: from.x + (target.x - from.x) * eased,
          y: from.y + (target.y - from.y) * eased,
        }
        onChangeRef.current({ ...offset.current })
        tweenFrame = t < 1 ? requestAnimationFrame(step) : 0
      }
      tweenFrame = requestAnimationFrame(step)
    }
    centreOnRef.current = (point: Point) =>
      panTo({ x: point.x - el.clientWidth / 2, y: point.y - el.clientHeight / 2 })

    const glide = () => {
      stopTween()
      if (glideFrame) return
      let prev = performance.now()
      const step = (now: number) => {
        const dt = Math.min(now - prev, 64)
        prev = now
        panBy(velocity.x * dt, velocity.y * dt)
        const decay = FRICTION ** (dt / 16)
        velocity = { x: velocity.x * decay, y: velocity.y * decay }
        glideFrame =
          Math.hypot(velocity.x, velocity.y) > MIN_SPEED ? requestAnimationFrame(step) : 0
      }
      glideFrame = requestAnimationFrame(step)
    }

    const onPointerDown = (e: PointerEvent) => {
      if (pointerId !== null || (e.pointerType === 'mouse' && e.button !== 0)) return
      stopMotion()
      pointerId = e.pointerId
      dragged.current = false
      start = { x: e.clientX, y: e.clientY }
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      velocity = { x: 0, y: 0 }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return
      // Content follows the pointer, so the offset moves the opposite way.
      const dx = last.x - e.clientX
      const dy = last.y - e.clientY
      const dt = Math.max(e.timeStamp - last.t, 1)
      panBy(dx, dy)
      velocity = { x: 0.8 * (dx / dt) + 0.2 * velocity.x, y: 0.8 * (dy / dt) + 0.2 * velocity.y }
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      if (
        !dragged.current &&
        Math.hypot(e.clientX - start.x, e.clientY - start.y) > DRAG_THRESHOLD
      ) {
        dragged.current = true
        // Capture only once it is a drag: capturing on press would retarget the click
        // to the canvas, and the piece under the pointer would never receive it.
        el.setPointerCapture?.(e.pointerId)
      }
    }

    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return
      pointerId = null
      const fling = e.type === 'pointerup' && e.timeStamp - last.t < FLING_TIMEOUT
      if (fling && !reducedMotion?.matches) glide()
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // pinch-zoom / browser zoom
      e.preventDefault()
      stopMotion()
      const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1
      panBy(e.deltaX * scale, e.deltaY * scale)
    }

    const directions: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const dir = directions[e.key]
      if (!dir) return
      e.preventDefault()
      stopTween()
      if (reducedMotion?.matches) {
        stopGlide()
        panBy(dir[0] * keyboardStep, dir[1] * keyboardStep)
        return
      }
      // Kick the glide with the speed that travels ~keyboardStep before friction stops it.
      const speed = (keyboardStep * (1 - FRICTION)) / 16
      velocity = { x: velocity.x + dir[0] * speed, y: velocity.y + dir[1] * speed }
      glide()
    }

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', onPointerEnd)
    el.addEventListener('pointercancel', onPointerEnd)
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      stopMotion()
      centreOnRef.current = () => {}
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerEnd)
      el.removeEventListener('pointercancel', onPointerEnd)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('keydown', onKeyDown)
    }
  }, [target, keyboardStep])

  const centreOn = useCallback((point: Point) => centreOnRef.current(point), [])

  return { offset, dragged, setOffset, centreOn }
}
