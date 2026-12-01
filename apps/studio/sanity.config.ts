import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { SINGLETON_TYPES, schemaTypes } from './schemaTypes'
import { structure } from './structure'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID ?? 'ooyooxhm'
const dataset = process.env.SANITY_STUDIO_DATASET ?? 'production'

/** Actions that make sense for singletons (no duplicate, no delete, no unpublish). */
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'Rohrreinigung Nürnberg – Inhalte',
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: '2025-02-19' })],
  schema: {
    types: schemaTypes,
    // Singletons are created through the structure, never via "new document".
    templates: (templates) => [
      ...templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
      // "New" inside a city's district list pre-fills the city.
      {
        id: 'district-for-city',
        title: 'Stadt-/Ortsteil',
        schemaType: 'district',
        parameters: [{ name: 'cityId', type: 'string' }],
        value: ({ cityId }: { cityId: string }) => ({ city: { _type: 'reference', _ref: cityId }, kind: 'ortsteil' }),
      },
    ],
  },
  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType) ? input.filter(({ action }) => action && SINGLETON_ACTIONS.has(action)) : input,
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === 'global' ? prev.filter((item) => !SINGLETON_TYPES.has(item.templateId)) : prev,
  },
})
