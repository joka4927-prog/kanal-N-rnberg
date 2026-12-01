import type { LeadFieldName } from '@nsp/contracts/lead-fields'
import { validateLeadForm, type LeadFormValues } from './validate'

/**
 * Browser behaviour of the callback form (progressive enhancement).
 * A success message is only shown after the lead API accepted the request.
 */

const GENERIC_ERROR = 'Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie uns an.'
const NETWORK_ERROR = 'Keine Verbindung zum Server. Bitte prüfen Sie Ihre Internetverbindung oder rufen Sie uns an.'

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  reset: (id?: string) => void
}
type ApiBody =
  { ok: true; mode: 'production' | 'development' } | { ok: false; message?: string; fieldErrors?: Record<string, string[]> } | null

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let turnstileLoading: Promise<void> | undefined
function loadTurnstile(): Promise<void> {
  turnstileLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('turnstile'))
    document.head.appendChild(script)
  })
  return turnstileLoading
}

function readValues(form: HTMLFormElement): LeadFormValues {
  const data = new FormData(form)
  const text = (key: string) => String(data.get(key) ?? '')
  return {
    name: text('name'),
    phone: text('phone'),
    email: text('email'),
    location: text('location'),
    service: text('service'),
    message: text('message'),
    privacyAccepted: data.get('privacyAccepted') !== null,
  }
}

function showFieldErrors(form: HTMLFormElement, errors: Partial<Record<string, string>>) {
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => {
    const field = el.dataset.errorFor as LeadFieldName
    const message = errors[field]
    const input = form.elements.namedItem(field) as HTMLInputElement | null
    el.classList.toggle('hidden', !message)
    if (message) el.textContent = message
    input?.setAttribute('aria-invalid', message ? 'true' : 'false')
  })
  const first = Object.keys(errors)[0]
  if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus()
}

function setBusy(form: HTMLFormElement, busy: boolean) {
  const button = form.querySelector<HTMLButtonElement>('[data-submit]')
  const label = form.querySelector<HTMLElement>('[data-submit-label]')
  if (button) button.disabled = busy
  if (label) label.textContent = busy ? 'Wird gesendet …' : 'Rückruf anfordern'
  form.setAttribute('aria-busy', String(busy))
}

function showError(form: HTMLFormElement, message: string) {
  const box = form.querySelector<HTMLElement>('[data-form-error]')
  if (!box) return
  box.textContent = message
  box.classList.remove('hidden')
  box.focus()
}

function showSuccess(form: HTMLFormElement, mode: 'production' | 'development') {
  const success = form.querySelector<HTMLElement>('[data-form-success]')
  const detail = form.querySelector<HTMLElement>('[data-success-detail]')
  if (detail && mode === 'development')
    detail.textContent = 'Testmodus: Die Anfrage wurde nur in der Entwicklungsumgebung gespeichert, es wurde niemand benachrichtigt.'
  form.querySelector('fieldset')?.setAttribute('hidden', '')
  success?.classList.remove('hidden')
  success?.focus()
}

/** Validates one field when the visitor leaves it, and clears its error as soon as it is fixed. */
function setupLiveValidation(form: HTMLFormElement) {
  const touched = new Set<string>()
  const check = (name: string) => {
    const errors = validateLeadForm(readValues(form))
    const message = errors[name as LeadFieldName]
    const el = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`)
    const input = form.elements.namedItem(name) as HTMLInputElement | null
    if (!el || !input) return
    el.classList.toggle('hidden', !message)
    if (message) el.textContent = message
    input.setAttribute('aria-invalid', message ? 'true' : 'false')
  }
  form.addEventListener('focusout', (event) => {
    const name = (event.target as HTMLInputElement).name
    if (!name || name === 'website' || (!(event.target as HTMLInputElement).value && name !== 'privacyAccepted')) return
    touched.add(name)
    check(name)
  })
  form.addEventListener('input', (event) => {
    const target = event.target as HTMLInputElement
    if (touched.has(target.name) || target.getAttribute('aria-invalid') === 'true') check(target.name)
    if (target.dataset.countTarget) {
      const counter = document.getElementById(target.dataset.countTarget)
      if (counter) counter.textContent = `${target.value.length} / ${counter.dataset.max} Zeichen`
    }
  })
  form.addEventListener('change', (event) => {
    const target = event.target as HTMLInputElement
    if (target.name === 'service' || target.name === 'privacyAccepted') check(target.name)
  })
}

export function initLeadForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-lead-form]').forEach((form) => {
    const endpoint = form.dataset.endpoint
    if (!endpoint) {
      form.addEventListener('submit', (event) => event.preventDefault())
      return
    }
    setupLiveValidation(form)
    const siteKey = form.dataset.turnstileSitekey
    let startedAt: number | undefined
    let idempotencyKey = crypto.randomUUID()
    let turnstileToken: string | undefined
    let widgetId: string | undefined

    form.addEventListener('focusin', () => {
      startedAt ??= Date.now()
      const container = form.querySelector<HTMLElement>('[data-turnstile-container]')
      if (!siteKey || !container || widgetId) return
      widgetId = 'pending'
      loadTurnstile()
        .then(() => {
          widgetId = window.turnstile?.render(container, {
            sitekey: siteKey,
            language: 'de',
            callback: (token: string) => (turnstileToken = token),
            'expired-callback': () => (turnstileToken = undefined),
          })
        })
        .catch(() => showError(form, 'Die Sicherheitsprüfung konnte nicht geladen werden. Bitte rufen Sie uns an.'))
    })

    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      form.querySelector('[data-form-error]')?.classList.add('hidden')
      const values = readValues(form)
      const errors = validateLeadForm(values)
      showFieldErrors(form, errors)
      if (Object.keys(errors).length > 0) return
      if (siteKey && !turnstileToken) {
        showError(form, 'Bitte warten Sie, bis die Sicherheitsprüfung abgeschlossen ist.')
        return
      }

      setBusy(form, true)
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({
            ...values,
            website: String(new FormData(form).get('website') ?? ''),
            startedAt,
            turnstileToken,
            pageUrl: window.location.href.split('#')[0],
            idempotencyKey,
          }),
        })
        const body = (await response.json().catch(() => null)) as ApiBody
        if ((response.status === 201 || response.status === 200) && body?.ok) {
          showSuccess(form, body.mode)
          form.reset()
          idempotencyKey = crypto.randomUUID()
          return
        }
        if (body && !body.ok && body.fieldErrors)
          showFieldErrors(form, Object.fromEntries(Object.entries(body.fieldErrors).map(([key, list]) => [key, list[0]])))
        showError(form, (body && !body.ok && body.message) || GENERIC_ERROR)
        if (widgetId && widgetId !== 'pending') window.turnstile?.reset(widgetId)
        turnstileToken = undefined
      } catch {
        showError(form, NETWORK_ERROR)
      } finally {
        setBusy(form, false)
      }
    })
  })
}
