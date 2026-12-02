/**
 * Behaviour behind the two interactive pipe drawings (no DOM access, unit tested):
 * the house cross-section in the hero and the "Blick ins Rohr" cleaning lab.
 */

/** Pipe sections of the house drawing in flow direction. */
export type DrainSection = 1 | 2 | 3 | 4 | 5
export type WaterState = 'flowing' | 'backed' | 'dry'

/**
 * What a blockage in one section does to the water in another one.
 * 1 (kitchen branch) joins the stack (2) from the side, so a blockage there only
 * affects that branch; everywhere else water backs up behind the blockage and the
 * pipe after it runs dry.
 */
export function waterState(section: DrainSection, blocked: DrainSection | undefined): WaterState {
  if (blocked === undefined) return 'flowing'
  if (blocked === 1) return section === 1 ? 'backed' : 'flowing'
  return section <= blocked ? 'backed' : 'dry'
}

export type CleaningState = 'blocked' | 'running' | 'free'

export const LAB_FREE_FROM = 97
const LAB_BLOCKED_UNTIL = 4

/** Slider position (0–100 %) → state and the text announced to the visitor. */
export function cleaningStatus(position: number): { state: CleaningState; text: string } {
  if (position >= LAB_FREE_FROM) return { state: 'free', text: 'Rohr frei – das Wasser läuft wieder ab.' }
  if (position <= LAB_BLOCKED_UNTIL) return { state: 'blocked', text: 'Das Rohr ist verstopft. Ziehen Sie das Werkzeug nach rechts.' }
  return { state: 'running', text: `${Math.round(position)} % des Rohrs sind schon frei.` }
}

/** Position of the automatic run after `elapsed` ms, from `start` to 100 (ease in and out). */
export function autoCleanPosition(start: number, elapsed: number, duration: number): number {
  const t = duration <= 0 ? 1 : Math.min(1, Math.max(0, elapsed / duration))
  const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
  return start + (100 - start) * eased
}
