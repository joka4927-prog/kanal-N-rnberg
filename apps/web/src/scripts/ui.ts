/**
 * Site-wide interaction layer (loaded once from BaseLayout).
 * - scroll reveal for [data-reveal] and children of [data-reveal-group]
 * - header shadow once the page is scrolled
 * - back-to-top button
 * Everything degrades gracefully: without this script all content is visible.
 */

function setupReveal() {
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      const el = child as HTMLElement
      el.dataset.reveal ??= ''
      el.style.setProperty('--reveal-index', String(Math.min(index, 8)))
    })
  })
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')
  const revealAll = () => targets.forEach((el) => el.classList.add('is-revealed'))
  if (!('IntersectionObserver' in window)) return revealAll()

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-revealed')
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
  )
  // IntersectionObserver reports elements that are already in view on its first callback,
  // so no synchronous layout reads are needed here (avoids layout thrashing on load).
  targets.forEach((el) => observer.observe(el))
  window.addEventListener('beforeprint', revealAll)
  // Anchor jumps (e.g. #rueckruf) must never land on invisible content.
  window.addEventListener('hashchange', revealAll)
}

function setupHeader() {
  const header = document.querySelector<HTMLElement>('[data-site-header]')
  const toTop = document.querySelector<HTMLButtonElement>('[data-back-to-top]')
  let ticking = false
  const update = () => {
    ticking = false
    const y = window.scrollY
    header?.toggleAttribute('data-scrolled', y > 8)
    if (toTop) toTop.hidden = y < 700
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    },
    { passive: true },
  )
  update()
  toTop?.addEventListener('click', () => {
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
    document.querySelector<HTMLElement>('#inhalt')?.focus({ preventScroll: true })
  })
}

setupReveal()
setupHeader()
