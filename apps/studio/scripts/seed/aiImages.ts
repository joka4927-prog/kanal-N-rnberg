import { readFileSync } from 'node:fs'
import type { SanityClient } from 'sanity'
import { AI_IMAGES, type AiImageKey, type Crop } from '../../../web/src/lib/aiImageMap'

export * from '../../../web/src/lib/aiImageMap'

/**
 * Uploads the AI symbol images (apps/web/src/lib/aiImageMap.ts says which and where). Used by seed.ts (fills only empty
 * places); the live dataset got them on 2026-12-10.
 */
const ASSET_DIR = new URL('../../../web/src/assets/kanalreinigung-bilder/', import.meta.url)
const uploads = new Map<AiImageKey, Promise<string>>()

/** Uploads a file once per run and returns the asset id (Sanity keeps one asset per identical file). */
export function uploadAiImage(client: SanityClient, key: AiImageKey): Promise<string> {
  let upload = uploads.get(key)
  if (!upload) {
    const { file, filename } = AI_IMAGES[key]
    upload = client.assets
      .upload('image', readFileSync(new URL(file, ASSET_DIR)), { filename, creditLine: 'KI-generiertes Symbolbild' })
      .then((asset) => asset._id)
    uploads.set(key, upload)
  }
  return upload
}

/** The `imageWithRights` value for a field or a text block. */
export async function aiImageValue(client: SanityClient, key: AiImageKey, extra: { crop?: Crop; _key?: string } = {}) {
  return {
    _type: 'imageWithRights',
    ...(extra._key ? { _key: extra._key } : {}),
    asset: { _type: 'reference', _ref: await uploadAiImage(client, key) },
    alt: AI_IMAGES[key].alt,
    aiGenerated: true,
    rightsConfirmed: true,
    ...(extra.crop ? { crop: { _type: 'sanity.imageCrop', ...extra.crop } } : {}),
  }
}
