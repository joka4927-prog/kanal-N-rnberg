import { projectToViewBox, type City, type GeoPoint } from '@nsp/domain'

export interface MapPoint {
  city: City
  x: number
  y: number
  href?: string
  state: 'primary' | 'page' | 'covered' | 'planned'
  highlighted: boolean
}

export interface MapLabel {
  point: MapPoint
  x: number
  y: number
  anchor: 'start' | 'end'
}

export interface MapLayout {
  width: number
  height: number
  points: MapPoint[]
  labels: MapLabel[]
  rings: { r: number; km: number }[]
  center?: { x: number; y: number }
}

const LABEL_GAP = 19
/** Average glyph width relative to the font size (bold IBM Plex Sans), used to estimate label widths. */
const GLYPH_WIDTH = 0.56

export function labelFontSize(point: MapPoint): number {
  return point.state === 'primary' || point.highlighted ? 18 : 15
}

/** Pushes labels on one side apart vertically so they never overlap. */
function spread(labels: MapLabel[], height: number): MapLabel[] {
  const sorted = [...labels].sort((a, b) => a.y - b.y)
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]!
    const current = sorted[i]!
    if (current.y - prev.y < LABEL_GAP) current.y = prev.y + LABEL_GAP
  }
  const overflow = (sorted.at(-1)?.y ?? 0) - (height - 6)
  if (overflow > 0) for (const label of sorted) label.y -= overflow
  return sorted
}

/**
 * Lays out a schematic map: equirectangular projection, labels left or right of the
 * primary city, distance rings (10/20/40 km) around the primary city.
 */
export function layoutMap(
  entries: { city: City; href?: string; state: MapPoint['state'] }[],
  options: { width?: number; height?: number; padding?: number; highlightId?: string } = {},
): MapLayout {
  const width = options.width ?? 640
  const height = options.height ?? 560
  const located = entries.filter((e): e is typeof e & { city: City & { location: GeoPoint } } => Boolean(e.city.location))
  // The side padding leaves room for labels; flat maps need a smaller one at the top and bottom or no drawing area remains.
  const padding = options.padding ?? 150
  const project = projectToViewBox(
    located.map((e) => e.city.location),
    width,
    height,
    padding,
    Math.min(padding, height / 4),
  )
  const points: MapPoint[] = located.map((e) => ({
    city: e.city,
    href: e.href,
    state: e.state,
    highlighted: e.city.id === options.highlightId,
    ...project(e.city.location),
  }))
  const primary = points.find((p) => p.state === 'primary')
  const centerX = primary?.x ?? width / 2
  const left: MapLabel[] = []
  const right: MapLabel[] = []
  for (const point of points) {
    const textWidth = point.city.name.length * labelFontSize(point) * GLYPH_WIDTH
    // Long names near the right edge move to the other side of their dot instead of being cut off.
    const onLeft = point.x < centerX - 1 || point.x + 10 + textWidth > width
    const label: MapLabel = { point, x: point.x + (onLeft ? -10 : 10), y: point.y + 4, anchor: onLeft ? 'end' : 'start' }
    ;(onLeft ? left : right).push(label)
  }
  const rings: MapLayout['rings'] = []
  if (primary?.city.location) {
    const origin = primary.city.location
    for (const km of [10, 20, 40]) {
      // Find the pixel radius of `km` by projecting a point due east.
      const lngOffset = km / (111.32 * Math.cos((origin.lat * Math.PI) / 180))
      const east = project({ lat: origin.lat, lng: origin.lng + lngOffset })
      const r = Math.abs(east.x - primary.x)
      if (Number.isFinite(r) && r > 0) rings.push({ r, km })
    }
  }
  return {
    width,
    height,
    points,
    labels: [...spread(left, height), ...spread(right, height)],
    rings,
    center: primary ? { x: primary.x, y: primary.y } : undefined,
  }
}

/** Map entries from the region directory (primary city highlighted as the centre). */
export function mapEntriesFromDirectory(
  groups: readonly { entries: readonly { city: City; href?: string; state: 'page' | 'covered' | 'planned' }[] }[],
) {
  return groups.flatMap((g) =>
    g.entries.map((e) => ({ city: e.city, href: e.href, state: (e.city.isPrimary ? 'primary' : e.state) as MapPoint['state'] })),
  )
}
