/**
 * Official subdivisions of a place ("Stadtteile im Detail").
 * `label` is the term the place itself uses; `groups` without a name form one flat list.
 */
export interface DistrictGroupSeed {
  name?: string
  districts: string[]
}

export interface DistrictSeed {
  label: 'Stadtteile' | 'Ortsteile' | 'Gemeindeteile'
  groups: DistrictGroupSeed[]
  /** The list follows the statistical subdivision (statistische Bezirke), not everyday neighbourhood names. */
  statistical?: boolean
  /** Where the list comes from (shown to editors only). */
  source: string
}
