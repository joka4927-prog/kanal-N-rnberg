/**
 * Where a horizontal row of cards stands, for its arrow buttons (no DOM access, unit
 * tested). Browsers report fractional positions, so both ends have a tolerance of 2 px.
 */
export function railState(scrollLeft: number, clientWidth: number, scrollWidth: number) {
  const rest = scrollWidth - clientWidth
  return { scrollable: rest > 2, atStart: scrollLeft <= 2, atEnd: scrollLeft >= rest - 2 }
}
