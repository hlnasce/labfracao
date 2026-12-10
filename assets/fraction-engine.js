// Núcleo racional exato: compara e simplifica sem arredondamento de ponto flutuante.
export function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export function rational(numerator, denominator) {
  let n = BigInt(numerator);
  let d = BigInt(denominator);
  if (d === 0n) throw new RangeError('O denominador não pode ser zero.');
  if (d < 0n) { n = -n; d = -d; }
  const divisor = gcd(n, d) || 1n;
  return { n: n / divisor, d: d / divisor };
}

export function compareFractions(aN, aD, bN, bD) {
  const a = rational(aN, aD);
  const b = rational(bN, bD);
  const left = a.n * b.d;
  const right = b.n * a.d;
  return left < right ? -1 : left > right ? 1 : 0;
}

export function formatFraction(n, d) {
  return `${n}/${d}`;
}
