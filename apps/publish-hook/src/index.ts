import { ConsoleLogger, GitHubDispatcher, KvDedupeStore, type KvLike } from './adapters'
import { handleWebhook } from './handler'

/** Bindings, variables and secrets (see wrangler.jsonc and .dev.vars.example). */
export interface Env {
  SANITY_WEBHOOK_SECRET?: string
  SANITY_DATASET?: string
  GITHUB_OWNER?: string
  GITHUB_REPO?: string
  GITHUB_TOKEN?: string
  HOOK_DEDUPE?: KvLike
}

const logger = new ConsoleLogger()

function present(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const githubReady = present(env.GITHUB_OWNER) && present(env.GITHUB_REPO) && present(env.GITHUB_TOKEN)
    return handleWebhook(request, {
      config: { secret: env.SANITY_WEBHOOK_SECRET, dataset: present(env.SANITY_DATASET) ? env.SANITY_DATASET : undefined },
      dedupe: env.HOOK_DEDUPE ? new KvDedupeStore(env.HOOK_DEDUPE) : null,
      dispatcher: githubReady
        ? new GitHubDispatcher(
            { owner: env.GITHUB_OWNER as string, repo: env.GITHUB_REPO as string, token: env.GITHUB_TOKEN as string },
            logger,
          )
        : null,
      now: () => Date.now(),
      logger,
    })
  },
}
