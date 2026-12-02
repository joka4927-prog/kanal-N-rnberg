import type { City, GeoPoint, Region } from './model'

const EARTH_RADIUS_KM = 6371

/** Great-circle distance in kilometres (haversine formula). */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

export interface NearbyCandidate {
  city: City
  distanceKm?: number
  /** "editorial" = chosen by an editor, "proximity" = filled in by distance. */
  source: 'editorial' | 'proximity'
}

export interface NearbySelectionInput {
  city: City
  /** Editorial choice on the landing page; falls back to the city's own list. */
  editorialIds: readonly string[]
  allCities: readonly City[]
  /** Only cities for which this returns true may be suggested (published + covered). */
  isEligible: (city: City) => boolean
  maxResults?: number
  /** Proximity fill-in only considers cities within this radius. */
  maxDistanceKm?: number
  /** Proximity fill-in only happens when editors chose fewer than this many. */
  minEditorial?: number
}

export const DEFAULT_NEARBY_MAX_RESULTS = 4
export const DEFAULT_NEARBY_MAX_DISTANCE_KM = 20

/**
 * Selects geographically relevant neighbouring cities for a landing page.
 *
 * Rules:
 * 1. Editorial relations come first, in the order the editor chose them.
 * 2. Ineligible cities (unpublished, unconfirmed coverage) and the city itself are dropped.
 * 3. Only when editors provided fewer than `minEditorial` eligible cities, the list is
 *    filled with the closest eligible cities within `maxDistanceKm`.
 * 4. The result never exceeds `maxResults`, so no page links to every other city.
 */
export function selectNearbyCities(input: NearbySelectionInput): NearbyCandidate[] {
  const maxResults = input.maxResults ?? DEFAULT_NEARBY_MAX_RESULTS
  const maxDistance = input.maxDistanceKm ?? DEFAULT_NEARBY_MAX_DISTANCE_KM
  const minEditorial = input.minEditorial ?? 2
  const byId = new Map(input.allCities.map((c) => [c.id, c]))
  const origin = input.city.location

  const seen = new Set<string>([input.city.id])
  const result: NearbyCandidate[] = []

  for (const id of input.editorialIds) {
    const candidate = byId.get(id)
    if (!candidate || seen.has(candidate.id) || !input.isEligible(candidate)) continue
    seen.add(candidate.id)
    result.push({
      city: candidate,
      distanceKm: origin && candidate.location ? distanceKm(origin, candidate.location) : undefined,
      source: 'editorial',
    })
    if (result.length >= maxResults) return result
  }

  if (result.length >= minEditorial || !origin) return result

  const proximity = input.allCities
    .filter((c) => !seen.has(c.id) && c.location && input.isEligible(c))
    .map((c) => ({ city: c, distanceKm: distanceKm(origin, c.location as GeoPoint) }))
    .filter((c) => c.distanceKm <= maxDistance)
    .sort((a, b) => a.distanceKm - b.distanceKm || a.city.name.localeCompare(b.city.name, 'de'))

  for (const candidate of proximity) {
    if (result.length >= maxResults) break
    result.push({ ...candidate, source: 'proximity' })
  }
  return result
}

export interface RegionGroup {
  region?: Region
  cities: City[]
}

/**
 * Groups cities by region, regions ordered by `order` then name, cities by
 * rollout phase then name. Cities without a region end up in a trailing group.
 */
export function groupCitiesByRegion(regions: readonly Region[], cities: readonly City[]): RegionGroup[] {
  const sortedRegions = [...regions].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'de'))
  const sortCities = (list: City[]) => list.sort((a, b) => a.rolloutPhase - b.rolloutPhase || a.name.localeCompare(b.name, 'de'))

  const groups: RegionGroup[] = sortedRegions.map((region) => ({
    region,
    cities: sortCities(cities.filter((c) => c.regionId === region.id)),
  }))
  const regionIds = new Set(regions.map((r) => r.id))
  const orphans = sortCities(cities.filter((c) => !c.regionId || !regionIds.has(c.regionId)))
  if (orphans.length > 0) groups.push({ cities: orphans })
  return groups.filter((g) => g.cities.length > 0)
}

/** Projects coordinates into an SVG viewBox (equirectangular, latitude-corrected). */
export function projectToViewBox(
  points: readonly GeoPoint[],
  width: number,
  height: number,
  padding: number,
  paddingY: number = padding,
): (p: GeoPoint) => { x: number; y: number } {
  if (points.length === 0) return () => ({ x: width / 2, y: height / 2 })
  const lats = points.map((p) => p.lat)
  const lngs = points.map((p) => p.lng)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const midLat = ((minLat + maxLat) / 2) * (Math.PI / 180)
  const spanX = Math.max((maxLng - minLng) * Math.cos(midLat), 1e-6)
  const spanY = Math.max(maxLat - minLat, 1e-6)
  const scale = Math.min((width - 2 * padding) / spanX, (height - 2 * paddingY) / spanY)
  const offsetX = (width - spanX * scale) / 2
  const offsetY = (height - spanY * scale) / 2
  return (p) => ({
    x: offsetX + (p.lng - minLng) * Math.cos(midLat) * scale,
    y: offsetY + (maxLat - p.lat) * scale,
  })
}
