/**
 * Ed25519 signature VERIFICATION (RFC 8032 §5.1.7) in plain BigInt, for a phone whose browser engine has no Ed25519 in
 * WebCrypto (Chrome and Android System WebView before 137). verify.ts uses the engine's own Ed25519 when it has one and
 * this only when it does not. SHA-512 still comes from WebCrypto, which every such engine has.
 *
 * Verification only: there is no secret here, so the running time does not have to be constant. It is tested against
 * the RFC's own vectors and against WebCrypto's answers on the recorded receipts (ed25519.test.ts).
 */
const P = 2n ** 255n - 19n;
/** the order of the base point */
const L = 2n ** 252n + 27742317777372353535851937790883648493n;
const D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;
/** a square root of -1 mod P */
const SQRT_M1 = 19681161376707505956807079304988542015446066515923890162744021073123829784752n;
const BX = 15112221349535400772501151409588531511454012693041857206046113283949847762202n;
const BY = 46316835694926478169428394003475163141307993866256225615783033603165251855960n;

const mod = (a: bigint, m = P) => ((a % m) + m) % m;

function pow(base: bigint, exp: bigint): bigint {
  let r = 1n;
  let b = mod(base);
  for (let e = exp; e > 0n; e >>= 1n) {
    if (e & 1n) r = (r * b) % P;
    b = (b * b) % P;
  }
  return r;
}
const inv = (a: bigint) => pow(a, P - 2n);

/** A point in extended coordinates: x = X/Z, y = Y/Z, T = XY/Z. */
type Point = [bigint, bigint, bigint, bigint];
const ZERO: Point = [0n, 1n, 1n, 0n];
const BASE: Point = [BX, BY, 1n, mod(BX * BY)];

function add(a: Point, b: Point): Point {
  const A = mod((a[1] - a[0]) * (b[1] - b[0]));
  const B = mod((a[1] + a[0]) * (b[1] + b[0]));
  const C = mod(a[3] * 2n * D * b[3]);
  const Dz = mod(a[2] * 2n * b[2]);
  const E = B - A;
  const F = Dz - C;
  const G = Dz + C;
  const H = B + A;
  return [mod(E * F), mod(G * H), mod(F * G), mod(E * H)];
}

function mul(k: bigint, p: Point): Point {
  let r = ZERO;
  let q = p;
  for (let n = k; n > 0n; n >>= 1n) {
    if (n & 1n) r = add(r, q);
    q = add(q, q);
  }
  return r;
}

const same = (a: Point, b: Point) => mod(a[0] * b[2] - b[0] * a[2]) === 0n && mod(a[1] * b[2] - b[1] * a[2]) === 0n;

const fromLE = (bytes: Uint8Array) => bytes.reduceRight((n, b) => (n << 8n) | BigInt(b), 0n);

/** RFC 8032 §5.1.3: 32 bytes -> a point on the curve, or null when they are not one. */
function decode(bytes: Uint8Array): Point | null {
  if (bytes.length !== 32) return null;
  const sign = bytes[31]! >> 7;
  const y = fromLE(bytes) & ((1n << 255n) - 1n);
  if (y >= P) return null;
  const y2 = (y * y) % P;
  const xx = mod((y2 - 1n) * inv(D * y2 + 1n));
  let x = pow(xx, (P + 3n) / 8n);
  if (mod(x * x - xx) !== 0n) x = (x * SQRT_M1) % P;
  if (mod(x * x - xx) !== 0n) return null;
  if (x === 0n && sign) return null;
  if (Number(x & 1n) !== sign) x = P - x;
  return [x, y, 1n, mod(x * y)];
}

/** True when `signature` (64 bytes) is `publicKey`'s (32 bytes) Ed25519 signature of `message`. Never throws. */
export async function verifyEd25519(publicKey: Uint8Array, signature: Uint8Array, message: Uint8Array): Promise<boolean> {
  try {
    if (signature.length !== 64) return false;
    const A = decode(publicKey);
    const R = decode(signature.subarray(0, 32));
    const S = fromLE(signature.subarray(32));
    if (!A || !R || S >= L) return false;
    const data = new Uint8Array(64 + message.length);
    data.set(signature.subarray(0, 32), 0);
    data.set(publicKey, 32);
    data.set(message, 64);
    const h = fromLE(new Uint8Array(await crypto.subtle.digest('SHA-512', data))) % L;
    return same(mul(S, BASE), add(R, mul(h, A)));
  } catch {
    return false;
  }
}
