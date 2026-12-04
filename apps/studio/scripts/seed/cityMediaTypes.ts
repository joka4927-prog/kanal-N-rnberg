/** Photo and population of a place, collected from public sources (see each entry). */
export interface CityPhotoSeed {
  /** Wikimedia Commons file page, e.g. https://commons.wikimedia.org/wiki/File:Example.jpg */
  file: string
  /** Direct URL of the original file on upload.wikimedia.org */
  imageUrl: string
  /** Attribution name exactly as required by the file page */
  author: string
  /** Short licence name, e.g. "CC BY-SA 4.0", "CC0", "Public domain" */
  license: string
  licenseUrl?: string
  /** German alt text describing what is actually visible */
  alt: string
  /** Part cut off at each edge (0–1), so that the wide header shows what the photo is about */
  crop?: { top: number; bottom: number; left: number; right: number }
}

export interface CityPopulationSeed {
  count: number
  /** Reference date of the figure, YYYY-MM-DD */
  asOf: string
  source: string
}

export interface CityMediaSeed {
  photo?: CityPhotoSeed
  population?: CityPopulationSeed
}
