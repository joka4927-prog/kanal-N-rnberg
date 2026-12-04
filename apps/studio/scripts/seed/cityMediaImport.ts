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
  // 1920 px is plenty for cards and social previews; Wikimedia limits requests for non-standard sizes.
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=1920`
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
    if (res.ok) return { data: Buffer.from(await res.arrayBuffer()), filename }
    if (res.status !== 429 && res.status < 500) throw new Error(`${filename}: HTTP ${res.status}`)
    await pause(5000 * attempt)
  }
  throw new Error(`${filename}: download failed`)
}

/** Uploads a Commons photo once and returns the credited image value for a document field. */
export async function uploadPhoto(
  client: SanityClient,
  photo: CityPhotoSeed,
  attempt = 1,
): Promise<Record<string, unknown> & { alt: string }> {
  let asset: { _id: string }
  try {
    const { data, filename } = await download(photo)
    asset = await client.assets.upload('image', data, {
      filename,
      source: { name: 'wikimedia-commons', id: filename, url: photo.file },
    })
  } catch (error) {
    // dropped connections are common with many large files
    if (attempt >= 4) throw error
    await pause(4000 * attempt)
    return uploadPhoto(client, photo, attempt + 1)
  }
  return {
    _type: 'imageWithRights',
    asset: { _type: 'reference', _ref: asset._id },
    alt: photo.alt,
    credit: photoCredit(photo),
    rightsConfirmed: true,
    ...(photo.crop ? { crop: { _type: 'sanity.imageCrop', ...photo.crop } } : {}),
  }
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
      await client
        .patch(state.pageId)
        .set({ heroImage: await uploadPhoto(client, entry.photo) })
        .commit()
      photos++
      await pause(1500)
    }
  }
  return { photos, populations }
}
