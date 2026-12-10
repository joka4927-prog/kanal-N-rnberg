import { blogCategory, blogPost, author, caseStudy, page, proofItem, redirect, service } from './documents/content'
import { district } from './documents/district'
import { city, cityLandingPage, cityServicePage, region } from './documents/geography'
import { homePage, siteSettings } from './documents/settings'
import { objectTypes } from './objects'
import { review } from './documents/review'

export const SINGLETON_TYPES = new Set(['siteSettings', 'homePage'])

export const schemaTypes = [
  ...objectTypes,
  siteSettings,
  homePage,
  service,
  region,
  city,
  district,
  cityLandingPage,
  cityServicePage,
  blogPost,
  blogCategory,
  author,
  caseStudy,
  proofItem,
  review,
  page,
  redirect,
]
