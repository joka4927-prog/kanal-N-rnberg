import { D1CallClickStore } from './adapters/d1CallClickStore'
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
import { DEFAULT_CALL_CLICK_RETENTION_DAYS } from './application/maintenance'
import type { CallClickDependencies, LeadApiMode, LeadDependencies, Logger } from './application/ports'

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
  /** Phone-click counter (owner 2026-12-10): off unless exactly "true". */
  CALL_TRACKING_ENABLED?: string
  /** Bearer token for GET /v1/events/call-click/report (secret). */
  CALL_REPORT_TOKEN?: string
  CALL_CLICK_RETENTION_DAYS?: string
  CALL_RATE_LIMITER?: RateLimitBindingLike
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

export interface CallTrackingConfig {
  enabled: boolean
  retentionDays: number
  /** Names of missing settings; non-empty means the counter refuses clicks (503). */
  missing: string[]
}

/** The phone-click counter is off by default and fails closed in production until fully configured. */
export function resolveCallConfig(env: Env): CallTrackingConfig {
  const mode = resolveMode(env.LEAD_API_MODE)
  const enabled = env.CALL_TRACKING_ENABLED?.trim() === 'true'
  const parsed = Number.parseInt(env.CALL_CLICK_RETENTION_DAYS ?? '', 10)
  const retentionDays = Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_CALL_CLICK_RETENTION_DAYS
  const missing: string[] = []
  if (!enabled) missing.push('CALL_TRACKING_ENABLED')
  if (!env.LEADS_DB) missing.push('LEADS_DB')
  if (!(env.ALLOWED_ORIGINS ?? '').split(',').some((o) => o.trim())) missing.push('ALLOWED_ORIGINS')
  if (mode === 'production') {
    if (!present(env.IP_HASH_SALT)) missing.push('IP_HASH_SALT')
    if (!present(env.CALL_REPORT_TOKEN)) missing.push('CALL_REPORT_TOKEN')
    if (!env.CALL_RATE_LIMITER) missing.push('CALL_RATE_LIMITER')
  }
  return { enabled, retentionDays, missing }
}

/** Wires the counter; null while it is off or incomplete. */
export function createCallDependencies(
  env: Env,
  config: CallTrackingConfig,
  logger: Logger = new ConsoleLogger(),
): CallClickDependencies | null {
  if (config.missing.length > 0 || !env.LEADS_DB) return null
  return {
    store: new D1CallClickStore(env.LEADS_DB),
    rateLimiter: env.CALL_RATE_LIMITER ? new BindingRateLimiter(env.CALL_RATE_LIMITER) : new AllowAllRateLimiter(),
    hasher: new WebCryptoHasher(),
    clock: new SystemClock(),
    logger,
    ipHashSalt: present(env.IP_HASH_SALT) ? (env.IP_HASH_SALT as string) : DEVELOPMENT_SALT,
  }
}
