/** A single ceramic work shown in the portfolio. */
export interface Piece {
  /** URL-safe unique identifier, e.g. "speckled-moon-jar". */
  slug: string
  title: string
  year: number
  /** e.g. "Stoneware", "Porcelain". */
  clayBody?: string
  /** e.g. "Wheel-thrown", "Hand-built". */
  technique?: string
  glaze?: string
  /** Free-form dimensions, e.g. "24 × 18 cm". */
  dimensions?: string
  description?: string
  images: PieceImage[]
}

export interface PieceImage {
  src: string
  alt: string
}
