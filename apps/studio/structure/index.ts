import { CogIcon } from '@sanity/icons/Cog'
import { HomeIcon } from '@sanity/icons/Home'
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe'
import { PinIcon } from '@sanity/icons/Pin'
import { DocumentTextIcon } from '@sanity/icons/DocumentText'
import { BookIcon } from '@sanity/icons/Book'
import { ClipboardIcon } from '@sanity/icons/Clipboard'
import type { StructureBuilder, StructureResolver } from 'sanity/structure'

/**
 * Studio navigation in German. Singletons open directly; geography is grouped
 * so editors can see which cities a region contains and which city pages are
 * waiting for review.
 */

const singleton = (S: StructureBuilder, type: string, title: string, icon: typeof CogIcon) =>
  S.listItem().title(title).id(type).icon(icon).child(S.document().schemaType(type).documentId(type).title(title))

const statusList = (S: StructureBuilder, type: string, title: string, status: string) =>
  S.listItem()
    .title(title)
    .id(`${type}-${status}`)
    .child(
      S.documentList()
        .title(title)
        .schemaType(type)
        .apiVersion('2025-02-19')
        .filter('_type == $type && status == $status')
        .params({ type, status }),
    )

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Inhalte')
    .items([
      singleton(S, 'siteSettings', 'Firmendaten', CogIcon),
      singleton(S, 'homePage', 'Startseite', HomeIcon),
      S.divider(),
      S.documentTypeListItem('service').title('Leistungen'),
      S.listItem()
        .title('Einsatzgebiete')
        .icon(EarthGlobeIcon)
        .child(
          S.list()
            .title('Einsatzgebiete')
            .items([
              S.listItem()
                .title('Regionen')
                .icon(EarthGlobeIcon)
                .child(
                  S.documentTypeList('region')
                    .title('Regionen')
                    .child((regionId) =>
                      S.list()
                        .title('Region')
                        .items([
                          S.listItem().title('Region bearbeiten').child(S.document().schemaType('region').documentId(regionId)),
                          S.listItem()
                            .title('Orte dieser Region')
                            .icon(PinIcon)
                            .child(
                              S.documentList()
                                .title('Orte dieser Region')
                                .schemaType('city')
                                .apiVersion('2025-02-19')
                                .filter('_type == "city" && region._ref == $regionId')
                                .params({ regionId }),
                            ),
                        ]),
                    ),
                ),
              S.listItem()
                .title('Stadt- und Ortsteile')
                .icon(PinIcon)
                .child(
                  S.documentTypeList('city')
                    .title('Stadt- und Ortsteile nach Ort')
                    .child((cityId) =>
                      S.documentList()
                        .title('Stadt- und Ortsteile')
                        .schemaType('district')
                        .apiVersion('2025-02-19')
                        .filter('_type == "district" && city._ref == $cityId')
                        .params({ cityId })
                        .defaultOrdering([{ field: 'order', direction: 'asc' }])
                        .initialValueTemplates([S.initialValueTemplateItem('district-for-city', { cityId })]),
                    ),
                ),
              S.listItem()
                .title('Orte')
                .icon(PinIcon)
                .child(
                  S.list()
                    .title('Orte')
                    .items([
                      S.listItem().title('Alle Orte').child(S.documentTypeList('city').title('Alle Orte')),
                      S.listItem()
                        .title('Einsatzgebiet bestätigt')
                        .child(
                          S.documentList()
                            .title('Bestätigt')
                            .schemaType('city')
                            .apiVersion('2025-02-19')
                            .filter('_type == "city" && coverage == "confirmed"'),
                        ),
                      S.listItem()
                        .title('Noch nicht bestätigt')
                        .child(
                          S.documentList()
                            .title('Nicht bestätigt')
                            .schemaType('city')
                            .apiVersion('2025-02-19')
                            .filter('_type == "city" && coverage == "unverified"'),
                        ),
                      S.listItem()
                        .title('Ohne Ortsseite')
                        .child(
                          S.documentList()
                            .title('Ohne Ortsseite')
                            .schemaType('city')
                            .apiVersion('2025-02-19')
                            .filter(
                              '_type == "city" && isPrimary != true && count(*[_type == "cityLandingPage" && city._ref == ^._id]) == 0',
                            ),
                        ),
                    ]),
                ),
              S.listItem()
                .title('Ortsseiten')
                .icon(DocumentTextIcon)
                .child(
                  S.list()
                    .title('Ortsseiten')
                    .items([
                      S.listItem().title('Alle Ortsseiten').child(S.documentTypeList('cityLandingPage').title('Alle Ortsseiten')),
                      statusList(S, 'cityLandingPage', 'Entwürfe', 'draft'),
                      statusList(S, 'cityLandingPage', 'In Prüfung', 'in_review'),
                      statusList(S, 'cityLandingPage', 'Freigegeben', 'approved'),
                    ]),
                ),
              S.listItem()
                .title('Leistungen in Orten')
                .icon(DocumentTextIcon)
                .child(
                  S.list()
                    .title('Leistungen in Orten')
                    .items([
                      S.listItem()
                        .title('Alle Leistungen in Orten')
                        .child(S.documentTypeList('cityServicePage').title('Alle Leistungen in Orten')),
                      statusList(S, 'cityServicePage', 'Entwürfe', 'draft'),
                      statusList(S, 'cityServicePage', 'In Prüfung', 'in_review'),
                      statusList(S, 'cityServicePage', 'Freigegeben', 'approved'),
                    ]),
                ),
            ]),
        ),
      S.listItem()
        .title('Ratgeber')
        .icon(BookIcon)
        .child(
          S.list()
            .title('Ratgeber')
            .items([
              S.documentTypeListItem('blogPost').title('Beiträge'),
              S.documentTypeListItem('blogCategory').title('Kategorien'),
              S.documentTypeListItem('author').title('Autoren / Redaktion'),
            ]),
        ),
      S.documentTypeListItem('caseStudy').title('Referenzen'),
      S.documentTypeListItem('proofItem').title('Nachweise (Team, Technik, Qualifikationen)'),
      S.documentTypeListItem('review').title('Kundenbewertungen'),
      S.documentTypeListItem('page').title('Seiten'),
      S.documentTypeListItem('redirect').title('Weiterleitungen'),
      S.divider(),
      S.listItem()
        .title('Wartet auf Freigabe')
        .icon(ClipboardIcon)
        .child(S.documentList().title('Status „In Prüfung“').apiVersion('2025-02-19').filter('status == "in_review"')),
    ])
