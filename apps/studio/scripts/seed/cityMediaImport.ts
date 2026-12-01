import type { SanityClient } from 'sanity'
import type { CityMediaSeed, CityPhotoSeed } from './cityMediaTypes'

/**
 * Town photos (Wikimedia Commons, credited) on the city landing page and the
 * official population on the city. Existing values are kept unless `update`.
 */

const USER_AGENT = 'nsp-content-seed/1.0 (Sanity content import)'
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const photoCredit = (photo: CityPhotoSeed) => `Foto: ${photo.author} · Lizenz: ${photo.license} · Quelle: Wikimedia Commons`

async function download(photo: CityPhotoSeed): Promise<{ data: Buffer; filename: string }> {
  const filename = decodeURIComponent(photo.file.split('/wiki/File:')[1] ?? photo.imageUrl.split('/').pop()!)
  // A 2000 px rendition is plenty for cards and social previews and keeps uploads small.
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=2000`
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
    if (res.ok) return { data: Buffer.from(await res.arrayBuffer()), filename }
    if (res.status !== 429 && res.status < 500) throw new Error(`${filename}: HTTP ${res.status}`)
    await pause(5000 * attempt)
  }
  throw new Error(`${filename}: download failed`)
}

export async function importCityMedia(
  client: SanityClient,
  media: Record<string, CityMediaSeed>,
  cityIds: Map<string, string>,
  update: boolean,
): Promise<{ photos: number; populations: number }> {
  let photos = 0
  let populations = 0
  for (const [slug, entry] of Object.entries(media)) {
    const cityId = cityIds.get(slug)
    if (!cityId) throw new Error(`Unbekannter Ort: ${slug}`)
    const state = await client.fetch<{ population: number | null; pageId: string | null; hasImage: boolean }>(
      `{
        "population": *[_id == $cityId][0].population,
        "pageId": *[_type == "cityLandingPage" && city._ref == $cityId && !(_id in path("drafts.**"))][0]._id,
        "hasImage": defined(*[_type == "cityLandingPage" && city._ref == $cityId && !(_id in path("drafts.**"))][0].heroImage.asset)
      }`,
      { cityId },
    )
    if (entry.population && (state.population == null || update)) {
      await client
        .patch(cityId)
        .set({ population: entry.population.count, populationAsOf: entry.population.asOf, populationSource: entry.population.source })
        .commit()
      populations++
    }
    if (entry.photo && state.pageId && (!state.hasImage || update)) {
      const { data, filename } = await download(entry.photo)
      const asset = await client.assets.upload('image', data, {
        filename,
        source: { name: 'wikimedia-commons', id: filename, url: entry.photo.file },
      })
      await client
        .patch(state.pageId)
        .set({
          heroImage: {
            _type: 'imageWithRights',
            asset: { _type: 'reference', _ref: asset._id },
            alt: entry.photo.alt,
            credit: photoCredit(entry.photo),
            rightsConfirmed: true,
          },
        })
        .commit()
      photos++
      await pause(1500)
    }
  }
  return { photos, populations }
}
