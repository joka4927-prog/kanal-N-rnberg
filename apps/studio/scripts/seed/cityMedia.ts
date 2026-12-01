import { cityMediaA } from './cityMedia-a'
import { cityMediaB } from './cityMedia-b'
import type { CityMediaSeed } from './cityMediaTypes'

/** Town photos (Wikimedia Commons, credited) and official population per city slug. */
export const cityMediaBySlug: Record<string, CityMediaSeed> = { ...cityMediaA, ...cityMediaB }
