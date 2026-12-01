/**
 * Regions and municipalities of the Nürnberg metropolitan area.
 *
 * Coordinates are approximate town centres (used for distances and the
 * overview map). Postal codes come from public postcode directories and are
 * NOT marked as verified – an editor must confirm them against Deutsche Post
 * before they are displayed. Coverage is "unverified" everywhere: the
 * business has not yet confirmed which places it serves.
 */

export interface RegionSeed {
  slug: string
  name: string
  description: string
  order: number
  primaryCitySlug?: string
}

/**
 * Geographic groups for the area directory, named after the towns and Landkreise
 * people know (no compass directions). Kreisfreie Städte are grouped with the
 * Landkreis around them.
 */
export const regions: RegionSeed[] = [
  {
    slug: 'nuernberg',
    name: 'Nürnberg',
    description: 'Die Stadt Nürnberg als Mittelpunkt des Einsatzgebiets. Sie wird über die Startseite abgedeckt.',
    order: 0,
    primaryCitySlug: 'nuernberg',
  },
  {
    slug: 'fuerth-und-landkreis-fuerth',
    name: 'Fürth und Landkreis Fürth',
    description:
      'Die Stadt Fürth und die angrenzenden Städte im Landkreis Fürth. Die Gruppierung dient der Orientierung auf der Website und ist keine Verwaltungseinheit.',
    order: 10,
    primaryCitySlug: 'fuerth',
  },
  {
    slug: 'erlangen-und-landkreis-erlangen-hoechstadt',
    name: 'Erlangen und Landkreis Erlangen-Höchstadt',
    description:
      'Die Stadt Erlangen und Orte im Landkreis Erlangen-Höchstadt. Die Gruppierung dient der Orientierung auf der Website und ist keine Verwaltungseinheit.',
    order: 20,
    primaryCitySlug: 'erlangen',
  },
  {
    slug: 'nuernberger-land',
    name: 'Nürnberger Land',
    description:
      'Städte und Märkte im Landkreis Nürnberger Land, vom Pegnitztal bis Burgthann. Die Gruppierung dient der Orientierung auf der Website und ist keine Verwaltungseinheit.',
    order: 30,
    primaryCitySlug: 'lauf-an-der-pegnitz',
  },
  {
    slug: 'schwabach-und-landkreis-roth',
    name: 'Schwabach und Landkreis Roth',
    description:
      'Die Stadt Schwabach und Orte im Landkreis Roth. Die Gruppierung dient der Orientierung auf der Website und ist keine Verwaltungseinheit.',
    order: 40,
    primaryCitySlug: 'schwabach',
  },
  {
    slug: 'weitere-staedte-der-metropolregion',
    name: 'Weitere Städte der Metropolregion',
    description:
      'Größere Städte der Metropolregion Nürnberg außerhalb der direkten Nachbarschaft. Die Gruppierung dient der Orientierung auf der Website und ist keine Verwaltungseinheit.',
    order: 50,
  },
]

export interface CitySeed {
  slug: string
  name: string
  district: string
  regionSlug: string
  lat: number
  lng: number
  postalCodes: string[]
  rolloutPhase: 1 | 2 | 3
  isPrimary?: boolean
  nearby: string[]
}

const KREISFREI = 'kreisfreie Stadt'

export const cities: CitySeed[] = [
  {
    slug: 'nuernberg',
    name: 'Nürnberg',
    district: KREISFREI,
    regionSlug: 'nuernberg',
    lat: 49.4521,
    lng: 11.0767,
    postalCodes: [
      '90402',
      '90403',
      '90408',
      '90409',
      '90411',
      '90419',
      '90425',
      '90427',
      '90429',
      '90431',
      '90439',
      '90441',
      '90443',
      '90449',
      '90451',
      '90453',
      '90455',
      '90459',
      '90461',
      '90469',
      '90471',
      '90473',
      '90475',
      '90478',
      '90480',
      '90482',
      '90489',
      '90491',
    ],
    rolloutPhase: 1,
    isPrimary: true,
    nearby: ['fuerth', 'erlangen', 'schwabach', 'stein', 'feucht'],
  },
  {
    slug: 'fuerth',
    name: 'Fürth',
    district: KREISFREI,
    regionSlug: 'fuerth-und-landkreis-fuerth',
    lat: 49.4771,
    lng: 10.9887,
    postalCodes: ['90762', '90763', '90765', '90766', '90768'],
    rolloutPhase: 1,
    nearby: ['nuernberg', 'zirndorf', 'oberasbach', 'stein', 'erlangen'],
  },
  {
    slug: 'erlangen',
    name: 'Erlangen',
    district: KREISFREI,
    regionSlug: 'erlangen-und-landkreis-erlangen-hoechstadt',
    lat: 49.596,
    lng: 11.004,
    postalCodes: ['91052', '91054', '91056', '91058'],
    rolloutPhase: 1,
    nearby: ['herzogenaurach', 'eckental', 'forchheim', 'fuerth', 'nuernberg'],
  },
  {
    slug: 'schwabach',
    name: 'Schwabach',
    district: KREISFREI,
    regionSlug: 'schwabach-und-landkreis-roth',
    lat: 49.329,
    lng: 11.023,
    postalCodes: ['91126'],
    rolloutPhase: 1,
    nearby: ['nuernberg', 'stein', 'wendelstein', 'roth'],
  },
  {
    slug: 'zirndorf',
    name: 'Zirndorf',
    district: 'Landkreis Fürth',
    regionSlug: 'fuerth-und-landkreis-fuerth',
    lat: 49.4426,
    lng: 10.9539,
    postalCodes: ['90513'],
    rolloutPhase: 1,
    nearby: ['fuerth', 'oberasbach', 'stein', 'nuernberg'],
  },
  {
    slug: 'lauf-an-der-pegnitz',
    name: 'Lauf an der Pegnitz',
    district: 'Landkreis Nürnberger Land',
    regionSlug: 'nuernberger-land',
    lat: 49.5103,
    lng: 11.2775,
    postalCodes: ['91207'],
    rolloutPhase: 1,
    nearby: ['roethenbach-an-der-pegnitz', 'eckental', 'hersbruck', 'nuernberg'],
  },
  {
    slug: 'roth',
    name: 'Roth',
    district: 'Landkreis Roth',
    regionSlug: 'schwabach-und-landkreis-roth',
    lat: 49.246,
    lng: 11.091,
    postalCodes: ['91154'],
    rolloutPhase: 1,
    nearby: ['schwabach', 'hilpoltstein', 'wendelstein'],
  },
  {
    slug: 'herzogenaurach',
    name: 'Herzogenaurach',
    district: 'Landkreis Erlangen-Höchstadt',
    regionSlug: 'erlangen-und-landkreis-erlangen-hoechstadt',
    lat: 49.5675,
    lng: 10.8856,
    postalCodes: ['91074'],
    rolloutPhase: 1,
    nearby: ['erlangen', 'fuerth', 'hoechstadt-an-der-aisch'],
  },
  {
    slug: 'oberasbach',
    name: 'Oberasbach',
    district: 'Landkreis Fürth',
    regionSlug: 'fuerth-und-landkreis-fuerth',
    lat: 49.422,
    lng: 10.967,
    postalCodes: ['90522'],
    rolloutPhase: 1,
    nearby: ['zirndorf', 'stein', 'fuerth', 'nuernberg'],
  },
  {
    slug: 'wendelstein',
    name: 'Wendelstein',
    district: 'Landkreis Roth',
    regionSlug: 'schwabach-und-landkreis-roth',
    lat: 49.354,
    lng: 11.15,
    postalCodes: ['90530'],
    rolloutPhase: 1,
    nearby: ['schwabach', 'feucht', 'nuernberg', 'roth'],
  },
  {
    slug: 'altdorf-bei-nuernberg',
    name: 'Altdorf bei Nürnberg',
    district: 'Landkreis Nürnberger Land',
    regionSlug: 'nuernberger-land',
    lat: 49.3863,
    lng: 11.3566,
    postalCodes: ['90518'],
    rolloutPhase: 1,
    nearby: ['feucht', 'burgthann', 'roethenbach-an-der-pegnitz'],
  },
  {
    slug: 'stein',
    name: 'Stein',
    district: 'Landkreis Fürth',
    regionSlug: 'fuerth-und-landkreis-fuerth',
    lat: 49.416,
    lng: 11.015,
    postalCodes: ['90547'],
    rolloutPhase: 1,
    nearby: ['oberasbach', 'zirndorf', 'nuernberg', 'schwabach'],
  },
  {
    slug: 'eckental',
    name: 'Eckental',
    district: 'Landkreis Erlangen-Höchstadt',
    regionSlug: 'erlangen-und-landkreis-erlangen-hoechstadt',
    lat: 49.587,
    lng: 11.214,
    postalCodes: ['90542'],
    rolloutPhase: 1,
    nearby: ['erlangen', 'lauf-an-der-pegnitz', 'nuernberg'],
  },
  {
    slug: 'feucht',
    name: 'Feucht',
    district: 'Landkreis Nürnberger Land',
    regionSlug: 'nuernberger-land',
    lat: 49.3757,
    lng: 11.2136,
    postalCodes: ['90537'],
    rolloutPhase: 1,
    nearby: ['nuernberg', 'wendelstein', 'altdorf-bei-nuernberg', 'burgthann'],
  },
  {
    slug: 'roethenbach-an-der-pegnitz',
    name: 'Röthenbach an der Pegnitz',
    district: 'Landkreis Nürnberger Land',
    regionSlug: 'nuernberger-land',
    lat: 49.485,
    lng: 11.242,
    postalCodes: ['90552'],
    rolloutPhase: 1,
    nearby: ['lauf-an-der-pegnitz', 'nuernberg', 'altdorf-bei-nuernberg'],
  },
  {
    slug: 'burgthann',
    name: 'Burgthann',
    district: 'Landkreis Nürnberger Land',
    regionSlug: 'nuernberger-land',
    lat: 49.351,
    lng: 11.311,
    postalCodes: ['90559'],
    rolloutPhase: 1,
    nearby: ['feucht', 'altdorf-bei-nuernberg', 'neumarkt-in-der-oberpfalz'],
  },
  {
    slug: 'neumarkt-in-der-oberpfalz',
    name: 'Neumarkt in der Oberpfalz',
    district: 'Landkreis Neumarkt in der Oberpfalz',
    regionSlug: 'weitere-staedte-der-metropolregion',
    lat: 49.28,
    lng: 11.46,
    postalCodes: ['92318'],
    rolloutPhase: 2,
    nearby: ['burgthann', 'altdorf-bei-nuernberg'],
  },
  {
    slug: 'ansbach',
    name: 'Ansbach',
    district: KREISFREI,
    regionSlug: 'weitere-staedte-der-metropolregion',
    lat: 49.3005,
    lng: 10.5716,
    postalCodes: ['91522'],
    rolloutPhase: 2,
    nearby: ['neustadt-an-der-aisch', 'zirndorf'],
  },
  {
    slug: 'forchheim',
    name: 'Forchheim',
    district: 'Landkreis Forchheim',
    regionSlug: 'weitere-staedte-der-metropolregion',
    lat: 49.719,
    lng: 11.058,
    postalCodes: ['91301'],
    rolloutPhase: 2,
    nearby: ['erlangen', 'eckental', 'bamberg'],
  },
  {
    slug: 'hoechstadt-an-der-aisch',
    name: 'Höchstadt an der Aisch',
    district: 'Landkreis Erlangen-Höchstadt',
    regionSlug: 'erlangen-und-landkreis-erlangen-hoechstadt',
    lat: 49.706,
    lng: 10.813,
    postalCodes: ['91315'],
    rolloutPhase: 2,
    nearby: ['herzogenaurach', 'erlangen', 'forchheim'],
  },
  {
    slug: 'hilpoltstein',
    name: 'Hilpoltstein',
    district: 'Landkreis Roth',
    regionSlug: 'schwabach-und-landkreis-roth',
    lat: 49.19,
    lng: 11.191,
    postalCodes: ['91161'],
    rolloutPhase: 2,
    nearby: ['roth', 'schwabach'],
  },
  {
    slug: 'neustadt-an-der-aisch',
    name: 'Neustadt an der Aisch',
    district: 'Landkreis Neustadt an der Aisch-Bad Windsheim',
    regionSlug: 'weitere-staedte-der-metropolregion',
    lat: 49.579,
    lng: 10.611,
    postalCodes: ['91413'],
    rolloutPhase: 2,
    nearby: ['hoechstadt-an-der-aisch', 'herzogenaurach', 'ansbach'],
  },
  {
    slug: 'hersbruck',
    name: 'Hersbruck',
    district: 'Landkreis Nürnberger Land',
    regionSlug: 'nuernberger-land',
    lat: 49.508,
    lng: 11.432,
    postalCodes: ['91217'],
    rolloutPhase: 2,
    nearby: ['lauf-an-der-pegnitz', 'roethenbach-an-der-pegnitz'],
  },
  {
    slug: 'bamberg',
    name: 'Bamberg',
    district: KREISFREI,
    regionSlug: 'weitere-staedte-der-metropolregion',
    lat: 49.892,
    lng: 10.887,
    postalCodes: ['96047', '96049', '96050', '96052'],
    rolloutPhase: 3,
    nearby: ['forchheim', 'hoechstadt-an-der-aisch'],
  },
  {
    slug: 'amberg',
    name: 'Amberg',
    district: KREISFREI,
    regionSlug: 'weitere-staedte-der-metropolregion',
    lat: 49.444,
    lng: 11.858,
    postalCodes: ['92224'],
    rolloutPhase: 3,
    nearby: ['hersbruck', 'neumarkt-in-der-oberpfalz'],
  },
]
