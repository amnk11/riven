/**
 * Calculates a new fractional index string given the previous and next field index strings.
 * Reuses the scale-2 decimal fractional indexing convention (e.g., "1.00", "1.50", "2.00").
 */
export function calculateFractionalIndex(
  prevIndex?: string | null,
  nextIndex?: string | null
): string {
  const prev = prevIndex !== undefined && prevIndex !== null ? parseFloat(prevIndex) : null;
  const next = nextIndex !== undefined && nextIndex !== null ? parseFloat(nextIndex) : null;

  if (prev === null && next === null) {
    return "1.00";
  }

  if (prev === null && next !== null) {
    const val = next > 1.0 ? next - 1.0 : next / 2.0;
    return val.toFixed(2);
  }

  if (prev !== null && next === null) {
    const val = prev + 1.0;
    return val.toFixed(2);
  }

  if (prev !== null && next !== null) {
    const val = (prev + next) / 2.0;
    return val.toFixed(2);
  }

  return "1.00";
}
