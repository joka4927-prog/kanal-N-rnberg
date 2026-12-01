import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? 'ooyooxhm',
    dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  },
  // Set studioHost before the first `pnpm --filter @nsp/studio deploy`.
  // studioHost: 'rohrreinigung-nuernberg',
  deployment: {
    autoUpdates: true,
  },
  typegen: {
    enabled: false,
  },
})
