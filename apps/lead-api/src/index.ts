import { D1LeadStore } from './adapters/d1LeadStore'
import { ConsoleLogger } from './adapters/runtime'
import { D1CallClickStore } from './adapters/d1CallClickStore'
import { pruneCallClicks, runMaintenance } from './application/maintenance'
import { type Env, createCallDependencies, createDependencies, resolveCallConfig, resolveConfig } from './config'
import { handleRequest } from './http/handler'

/**
 * Worker entry point (composition root). Kept free of Workers-specific global
 * types so the same module can be exercised in Node-based tests.
 */

interface ExecutionContextLike {
  waitUntil(promise: Promise<unknown>): void
}

interface ScheduledControllerLike {
  scheduledTime: number
  cron: string
}

const logger = new ConsoleLogger()

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContextLike): Promise<Response> {
    const config = resolveConfig(env)
    const callConfig = resolveCallConfig(env)
    return handleRequest(request, {
      config,
      deps: createDependencies(env, config, logger),
      logger,
      calls: {
        config: callConfig,
        deps: createCallDependencies(env, callConfig, logger),
        reportToken: env.CALL_REPORT_TOKEN?.trim() || null,
      },
    })
  },

  async scheduled(controller: ScheduledControllerLike, env: Env, ctx: ExecutionContextLike): Promise<void> {
    if (!env.LEADS_DB) {
      logger.error('lead.maintenance_skipped', { reason: 'LEADS_DB binding missing' })
      return
    }
    const config = resolveConfig(env)
    const deps = createDependencies(env, config, logger)
    ctx.waitUntil(
      runMaintenance({
        store: deps?.store ?? new D1LeadStore(env.LEADS_DB),
        // Without complete configuration nothing is retried, but retention still runs.
        notifier: deps?.notifier ?? null,
        logger,
        now: new Date(controller.scheduledTime),
        retentionDays: config.retentionDays,
      }),
    )
    // Phone-click rows are pruned even while the counter is switched off (old rows must still go).
    ctx.waitUntil(
      pruneCallClicks({
        store: new D1CallClickStore(env.LEADS_DB),
        logger,
        now: new Date(controller.scheduledTime),
        retentionDays: resolveCallConfig(env).retentionDays,
      }).catch((error: unknown) => {
        logger.error('call_click.maintenance_failed', { error: error instanceof Error ? error.message : String(error) })
      }),
    )
  },
}
