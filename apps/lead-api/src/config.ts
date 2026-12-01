import { D1LeadStore } from './adapters/d1LeadStore'
import type { D1DatabaseLike, RateLimitBindingLike } from './adapters/bindings'
import { LogNotifier, ResendNotifier } from './adapters/notifiers'
import {
  AllowAllRateLimiter,
  BindingRateLimiter,
  ConsoleLogger,
  SystemClock,
  TurnstileVerifier,
  UuidGenerator,
  WebCryptoHasher,
} from './adapters/runtime'
import type { LeadApiMode, LeadDependencies, Logger } from './application/ports'

/** Bindings, variables and secrets of the Worker (see wrangler.jsonc and .dev.vars.example). */
export interface Env {
  LEAD_API_MODE?: string
  ALLOWED_ORIGINS?: string
  LEAD_RETENTION_DAYS?: string
  TURNSTILE_SECRET_KEY?: string
  LEAD_NOTIFY_TO?: string
  LEAD_MAIL_FROM?: string
  RESEND_API_KEY?: string
  IP_HASH_SALT?: string
  LEADS_DB?: D1DatabaseLike
  LEAD_RATE_LIMITER?: RateLimitBindingLike
}

export interface LeadApiConfig {
  mode: LeadApiMode
  allowedOrigins: string[]
  retentionDays: number
  /** Names of missing settings; non-empty means the API must refuse leads (503). */
  missing: string[]
}

export const DEFAULT_RETENTION_DAYS = 180
const DEVELOPMENT_SALT = 'development-only-salt'

/** Only an explicit "development" disables production safeguards; anything else is production. */
export function resolveMode(value: string | undefined): LeadApiMode {
  return value?.trim() === 'development' ? 'development' : 'production'
}

function present(value: string | undefined): boolean {
  return typeof value === 'string' && value.trim() !== ''
}

export function resolveConfig(env: Env): LeadApiConfig {
  const mode = resolveMode(env.LEAD_API_MODE)
  const allowedOrigins = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
  const parsedRetention = Number.parseInt(env.LEAD_RETENTION_DAYS ?? '', 10)
  const retentionDays = Number.isFinite(parsedRetention) && parsedRetention > 0 ? parsedRetention : DEFAULT_RETENTION_DAYS

  const missing: string[] = []
  if (!env.LEADS_DB) missing.push('LEADS_DB')
  if (allowedOrigins.length === 0) missing.push('ALLOWED_ORIGINS')
  if (mode === 'production') {
    for (const key of ['TURNSTILE_SECRET_KEY', 'LEAD_NOTIFY_TO', 'LEAD_MAIL_FROM', 'RESEND_API_KEY', 'IP_HASH_SALT'] as const)
      if (!present(env[key])) missing.push(key)
    if (!env.LEAD_RATE_LIMITER) missing.push('LEAD_RATE_LIMITER')
  }
  return { mode, allowedOrigins, retentionDays, missing }
}

/** Composition root: wires Cloudflare adapters. Returns null when the configuration is incomplete. */
export function createDependencies(env: Env, config: LeadApiConfig, logger: Logger = new ConsoleLogger()): LeadDependencies | null {
  if (config.missing.length > 0 || !env.LEADS_DB) return null
  const production = config.mode === 'production'
  return {
    mode: config.mode,
    store: new D1LeadStore(env.LEADS_DB),
    notifier: production
      ? new ResendNotifier({
          apiKey: env.RESEND_API_KEY as string,
          from: env.LEAD_MAIL_FROM as string,
          to: (env.LEAD_NOTIFY_TO as string)
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
        })
      : new LogNotifier(logger),
    rateLimiter: env.LEAD_RATE_LIMITER ? new BindingRateLimiter(env.LEAD_RATE_LIMITER) : new AllowAllRateLimiter(),
    botVerifier: production ? new TurnstileVerifier(env.TURNSTILE_SECRET_KEY as string, logger) : null,
    clock: new SystemClock(),
    ids: new UuidGenerator(),
    hasher: new WebCryptoHasher(),
    logger,
    ipHashSalt: present(env.IP_HASH_SALT) ? (env.IP_HASH_SALT as string) : DEVELOPMENT_SALT,
  }
}
