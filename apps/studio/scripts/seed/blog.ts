import { postsFromResearch } from './blog-2'
import { dichtheitspruefung } from './blog-dichtheit'
import { postsNuernberg } from './blog-nuernberg'
import { urinstein } from './blog-urinstein'
import { kosten, vorbeugen, werZahlt } from './ratgeber-1'
import { defekt, inspektion, rueckstau } from './ratgeber-2'
import { dusche, hausmittel, spuele, toilette } from './ratgeber-3'
import { altesHaus, kanalreinigungKosten, notfall, rohrVerstopft } from './ratgeber-4'
import { beispielEinsatz } from './ratgeber-5'
import { spiraleOderHochdruck } from './ratgeber-6'
import type { Block } from './pt'

export const author = {
  name: 'Redaktion',
  role: 'Fachredaktion',
  bio: 'Die Redaktion erstellt die Ratgeber-Beiträge dieser Website. Fachliche Aussagen werden vor der Veröffentlichung geprüft.',
  isOrganization: true,
}

export const categories = [
  { slug: 'rohrreinigung', title: 'Rohrreinigung', description: 'Verfahren, Technik und Ablauf der Rohrreinigung.', order: 10 },
  {
    slug: 'abflussprobleme',
    title: 'Abflussprobleme',
    description: 'Verstopfte Abflüsse in Küche und Bad – Ursachen und Lösungen.',
    order: 20,
  },
  { slug: 'kanaltechnik', title: 'Kanaltechnik', description: 'Grundleitungen, Hausanschlüsse, Inspektion und Sanierung.', order: 30 },
  {
    slug: 'wartung-und-praevention',
    title: 'Wartung und Prävention',
    description: 'Wie Sie Verstopfungen und Schäden vorbeugen.',
    order: 40,
  },
  {
    slug: 'kosten-und-verfahren',
    title: 'Kosten und Verfahren',
    description: 'Wovon Kosten abhängen und wie Angebote zu lesen sind.',
    order: 50,
  },
]

export interface PostSeed {
  slug: string
  title: string
  excerpt: string
  categorySlug: string
  publishedAt: string
  body: Block[]
  faqs?: Block[]
  serviceSlugs: string[]
  citySlugs: string[]
  seoTitle: string
  metaDescription: string
}

export const posts: PostSeed[] = [
  hausmittel,
  kosten,
  werZahlt,
  vorbeugen,
  defekt,
  rueckstau,
  inspektion,
  toilette,
  dusche,
  spuele,
  rohrVerstopft,
  kanalreinigungKosten,
  notfall,
  altesHaus,
  beispielEinsatz,
  spiraleOderHochdruck,
  ...postsFromResearch,
  ...postsNuernberg,
  urinstein,
  dichtheitspruefung,
]
