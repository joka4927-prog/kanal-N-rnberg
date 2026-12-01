import { districtsA } from './districts-a'
import { districtsB } from './districts-b'
import { districtsNuernberg } from './districts-nuernberg'
import type { DistrictSeed } from './districtTypes'

/** "Stadtteile im Detail" for every place, keyed by city slug (sources in each entry). */
export const districtsBySlug: Record<string, DistrictSeed> = { ...districtsNuernberg, ...districtsA, ...districtsB }
