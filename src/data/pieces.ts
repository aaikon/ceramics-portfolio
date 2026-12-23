import bottleVase from '../assets/images/placeholders/bottle-vase.svg'
import budVase from '../assets/images/placeholders/bud-vase.svg'
import liddedJar from '../assets/images/placeholders/lidded-jar.svg'
import moonJar from '../assets/images/placeholders/moon-jar.svg'
import servingBowl from '../assets/images/placeholders/serving-bowl.svg'
import speckledMug from '../assets/images/placeholders/speckled-mug.svg'
import tallVase from '../assets/images/placeholders/tall-vase.svg'
import teaBowl from '../assets/images/placeholders/tea-bowl.svg'
import type { Piece } from '../types/piece'

/**
 * Portfolio content. Add new works here; images go in src/assets/images.
 * Images should be cut-outs with a transparent background (PNG/WebP/AVIF).
 *
 * PLACEHOLDER: the entries below use generated SVG silhouettes until real
 * photos are ready. Replace them, then delete src/assets/images/placeholders.
 */
export const pieces: Piece[] = [
  {
    slug: 'moon-jar',
    title: 'Moon Jar',
    year: 2026,
    clayBody: 'Porcelain',
    technique: 'Wheel-thrown',
    images: [{ src: moonJar, alt: 'Round white moon jar with a short neck' }],
  },
  {
    slug: 'bottle-vase',
    title: 'Bottle Vase',
    year: 2026,
    clayBody: 'Stoneware',
    technique: 'Wheel-thrown',
    images: [{ src: bottleVase, alt: 'Green-glazed bottle vase with a long narrow neck' }],
  },
  {
    slug: 'tea-bowl',
    title: 'Tea Bowl',
    year: 2025,
    clayBody: 'Stoneware',
    technique: 'Wheel-thrown',
    images: [{ src: teaBowl, alt: 'Low tea bowl in a dark brown tenmoku glaze' }],
  },
  {
    slug: 'speckled-mug',
    title: 'Speckled Mug',
    year: 2025,
    clayBody: 'Speckled stoneware',
    technique: 'Wheel-thrown',
    images: [{ src: speckledMug, alt: 'Cream mug with a loop handle' }],
  },
  {
    slug: 'tall-vase',
    title: 'Tall Vase',
    year: 2026,
    clayBody: 'Stoneware',
    technique: 'Wheel-thrown',
    images: [{ src: tallVase, alt: 'Tall pale blue vase with a flared rim' }],
  },
  {
    slug: 'serving-bowl',
    title: 'Serving Bowl',
    year: 2024,
    clayBody: 'Earthenware',
    technique: 'Wheel-thrown',
    images: [{ src: servingBowl, alt: 'Wide shallow bowl in a rust-orange glaze' }],
  },
  {
    slug: 'bud-vase',
    title: 'Bud Vase',
    year: 2025,
    clayBody: 'Stoneware',
    technique: 'Wheel-thrown',
    images: [{ src: budVase, alt: 'Small dark blue bud vase with a narrow neck' }],
  },
  {
    slug: 'lidded-jar',
    title: 'Lidded Jar',
    year: 2024,
    clayBody: 'Stoneware',
    technique: 'Wheel-thrown',
    images: [{ src: liddedJar, alt: 'Ochre lidded jar with a small knob on the lid' }],
  },
]
