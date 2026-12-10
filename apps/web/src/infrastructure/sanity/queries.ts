import { defineQuery } from 'groq'

/**
 * All GROQ lives here. The site loads its complete content in ONE request per
 * build (published perspective, set in astro.config.mjs) and validates the
 * result with Zod in ../content/schema.ts before any page uses it.
 */

const IMAGE = /* groq */ `{
  alt,
  credit,
  rightsConfirmed,
  aiGenerated,
  crop,
  hotspot,
  "asset": asset->{ _id, url, originalFilename, "width": metadata.dimensions.width, "height": metadata.dimensions.height, "lqip": metadata.lqip }
}`

const RICH_TEXT = /* groq */ `[]{
  ...,
  _type == "imageWithRights" => ${IMAGE},
  markDefs[]{
    ...,
    _type == "internalLink" => { "targetId": reference._ref }
  }
}`

const SECTIONS = /* groq */ `[]{ "key": _key, heading, "body": body${RICH_TEXT} }`
const FAQS = /* groq */ `[]{ question, answer }`
const REFS = (field: string) => /* groq */ `"${field}Ids": coalesce(${field}[]._ref, [])`

export const SITE_CONTENT_QUERY = defineQuery(/* groq */ `{
  "settings": *[_id == "siteSettings"][0]{
    brandName, legalName, copyrightHolder, phoneDisplay, phoneE164, email, address, addressVerified,
    openingHours[]{ label, hours }, openingHoursVerified, businessModel, intermediaryDisclosure,
    emergencyServiceConfirmed, serviceAreaStatement, socialLinks[]{ label, url },
    defaultMetaDescription, "defaultOgImage": defaultOgImage${IMAGE}
  },
  "home": *[_id == "homePage"][0]{
    seoTitle, metaDescription, heroEyebrow, heroTitle, heroIntro, heroPoints, "heroImage": heroImage${IMAGE},
    highlights[]{ title, text, icon },
    servicesHeading, servicesIntro, trustHeading, trustIntro, trustPoints[]{ title, text, icon },
    featuresHeading, featuresIntro, featureRows[]{ title, text, points, visual, "image": image${IMAGE} }, reviewsHeading,
    processHeading, processIntro, processSteps[]{ title, text },
    areasHeading, areasIntro, articlesHeading, "featuredPostIds": coalesce(featuredPosts[]._ref, []),
    "featuredCityIds": coalesce(featuredCities[]._ref, []), "localPostIds": coalesce(localPosts[]._ref, []),
    faqHeading, "faqs": faqs${FAQS}, contactHeading, contactIntro, status
  },
  "regions": *[_type == "region" && defined(slug.current)] | order(order asc){
    "id": _id, name, "slug": slug.current, description, "primaryCityId": primaryCity._ref, status, order
  },
  "cities": *[_type == "city" && defined(slug.current)] | order(name asc){
    "id": _id, name, "slug": slug.current, state, district, "regionId": region._ref,
    postalCodes, postalCodesVerified, coverage, location, rolloutPhase, isPrimary, population, populationAsOf,
    branchStreet, branchPostalCode, branchConfirmed, email,
    "districts": *[_type == "district" && city._ref == ^._id] | order(order asc){ name, group, kind },
    ${REFS('services')}, ${REFS('nearbyCities')}
  },
  "services": *[_type == "service" && defined(slug.current)] | order(order asc){
    "id": _id, "slug": slug.current, title, shortTitle, summary, icon, heroTitle, heroIntro,
    "heroImage": heroImage${IMAGE}, symptoms, "sections": sections${SECTIONS}, "faqs": faqs${FAQS},
    ${REFS('relatedServices')}, isEmergency, order, seoTitle, metaDescription, status, "updatedAt": _updatedAt
  },
  "landingPages": *[_type == "cityLandingPage" && defined(city._ref)]{
    "id": _id, "cityId": city._ref, seoTitle, metaDescription, h1,
    "intro": intro${RICH_TEXT}, "localServiceInfo": localServiceInfo${RICH_TEXT},
    "sections": sections${SECTIONS}, "faqs": faqs${FAQS}, "heroImage": heroImage${IMAGE},
    ${REFS('services')}, ${REFS('relatedPosts')}, ${REFS('nearbyCities')},
    status, indexingAllowed, publishedAt, "updatedAt": _updatedAt
  },
  "cityServicePages": *[_type == "cityServicePage" && defined(city._ref) && defined(service._ref)]{
    "id": _id, "cityId": city._ref, "serviceId": service._ref, seoTitle, metaDescription, h1,
    "intro": intro${RICH_TEXT}, "localServiceInfo": localServiceInfo${RICH_TEXT},
    "sections": sections${SECTIONS}, "faqs": faqs${FAQS},
    status, indexingAllowed, publishedAt, "updatedAt": _updatedAt
  },
  "categories": *[_type == "blogCategory" && defined(slug.current)] | order(order asc){
    "id": _id, title, "slug": slug.current, description, order
  },
  "authors": *[_type == "author"]{ "id": _id, name, role, bio, isOrganization },
  "posts": *[_type == "blogPost" && defined(slug.current)] | order(publishedAt desc){
    "id": _id, "slug": slug.current, title, excerpt, "categoryId": category._ref, "authorId": author._ref,
    publishedAt, "updatedAt": _updatedAt, "heroImage": heroImage${IMAGE}, "body": body${RICH_TEXT}, "faqs": faqs${FAQS},
    ${REFS('relatedServices')}, ${REFS('relatedCities')}, seoTitle, metaDescription, status
  },
  "caseStudies": *[_type == "caseStudy"]{
    "id": _id, title, "serviceId": service._ref, "cityId": city._ref, locationDetail, date,
    "description": description${RICH_TEXT}, "photos": photos[]${IMAGE}, "beforeImage": beforeImage${IMAGE},
    "afterImage": afterImage${IMAGE}, publicationAuthorized, status
  },
  "proofItems": *[_type == "proofItem"] | order(order asc){
    "id": _id, kind, title, description, "image": image${IMAGE}, issuer, validUntil, verified, consentGiven, aiGenerated, order, status
  },
  "reviews": *[_type == "review"] | order(date desc){
    "id": _id, authorName, customerType, locationLabel, "cityId": city._ref, rating, text, date, source, sourceUrl, verified, consentGiven, status
  },
  "pages": *[_type == "page" && defined(slug.current)]{
    "id": _id, "slug": slug.current, kind, title, intro, "body": body${RICH_TEXT},
    seoTitle, metaDescription, legalReviewCompleted, status, "updatedAt": _updatedAt
  },
  "redirects": *[_type == "redirect" && defined(from) && defined(to)]{ "id": _id, from, to, statusCode }
}`)
