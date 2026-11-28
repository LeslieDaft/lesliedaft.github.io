export function speedAt(mode, setting, seconds) {
  switch (mode) {
    case 'constant': return setting;
    case 'accel': return 2 + setting * seconds;
    case 'exp': return 2 ** (1 + seconds / setting);
    case 'super': return 2 ** (2 ** (seconds / setting));
    default: throw new RangeError('Unknown speed mode');
  }
}

export function milesAt(mode, setting, seconds) {
  if (seconds === 0) return 0;
  if (mode === 'constant') return setting * (seconds / 3600);
  if (mode === 'accel') return (2 + setting * seconds / 2) * (seconds / 3600);
  const rate = Math.LN2 / setting;
  const elapsed = rate * seconds;
  if (mode === 'exp') return Math.expm1(elapsed) * (2 / (3600 * rate));
  if (mode !== 'super') throw new RangeError('Unknown speed mode');

  // Substituting x = ln(2) * exp(rate*t) gives the integral of exp(x)/x.
  const x = Math.LN2 * Math.exp(elapsed);
  if (!Number.isFinite(speedAt(mode, setting, seconds))) return Infinity;
  if (x > 50) {
    let sum = 1, term = 1;
    for (let n = 1; n <= 40; n++) {
      term *= n / x;
      sum += term;
      if (term < Number.EPSILON) break;
    }
    return speedAt(mode, setting, seconds) * (sum / (x * rate * 3600));
  }

  let sum = elapsed, term = 1;
  for (let n = 1; ; n++) {
    term *= x / n;
    const delta = term * -Math.expm1(-n * elapsed) / n;
    sum += delta;
    if (n > x && delta <= sum * Number.EPSILON) break;
  }
  return sum / (rate * 3600);
}
