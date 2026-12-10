import type { SanityClient } from 'sanity'
import { aiImageValue, type AiImageKey } from './aiImages'
import { uploadPhoto } from './cityMediaImport'
import type { CityPhotoSeed } from './cityMediaTypes'
import { key, type Block } from './pt'

/**
 * Photos inside seeded texts. `photo(…)` writes a placeholder block; `uploadPhotos` replaces
 * every placeholder with an uploaded, credited image (each file only once per run).
 */
export const photo = (seed: CityPhotoSeed): Block => ({ _type: 'imageWithRights', _key: key(), _photo: seed })

const uploaded = new Map<string, Promise<Awaited<ReturnType<typeof uploadPhoto>>>>()

export async function uploadPhotos<T>(client: SanityClient, value: T): Promise<T> {
  if (Array.isArray(value)) {
    const out: unknown[] = []
    for (const item of value) out.push(await uploadPhotos(client, item as unknown))
    return out as T
  }
  if (!value || typeof value !== 'object') return value
  // AI symbol image from the repository (seed/aiImages.ts), e.g. inside an article text
  const ai = (value as { _aiImage?: AiImageKey })._aiImage
  if (ai) return (await aiImageValue(client, ai, { _key: (value as { _key?: string })._key })) as T
  const seed = (value as { _photo?: CityPhotoSeed })._photo
  if (seed) {
    if (!uploaded.has(seed.file)) uploaded.set(seed.file, uploadPhoto(client, seed))
    return { ...(await uploaded.get(seed.file)!), alt: seed.alt, _key: (value as { _key?: string })._key } as T
  }
  const entries: [string, unknown][] = []
  for (const [name, v] of Object.entries(value)) entries.push([name, await uploadPhotos(client, v as unknown)])
  return Object.fromEntries(entries) as T
}
