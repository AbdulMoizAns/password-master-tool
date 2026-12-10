// TOTP (RFC 6238) implementation

async function hmacSha1(keyBytes, data) {
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, data))
}

function base32decode(str) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const cleaned = str.toUpperCase().replace(/[^A-Z2-7]/g, '')
  const bits = []
  for (const c of cleaned) {
    const val = alphabet.indexOf(c)
    if (val >= 0) bits.push(val.toString(2).padStart(5, '0'))
  }
  const bin = bits.join('')
  const bytes = []
  for (let i = 0; i + 8 <= bin.length; i += 8) bytes.push(parseInt(bin.slice(i, i + 8), 2))
  return new Uint8Array(bytes)
}

function generateBase32Secret(len = 16) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const arr = new Uint8Array(len)
  crypto.getRandomValues(arr)
  return Array.from(arr).map(b => alphabet[b % 32]).join('')
}

// Counter → 8-byte big-endian buffer
function counterBytes(counter) {
  const buf = new ArrayBuffer(8)
  const dv = new DataView(buf)
  dv.setBigUint64(0, BigInt(counter), false)
  return new Uint8Array(buf)
}

// Dynamic truncation per RFC 4226
function truncate(hmac) {
  const offset = hmac[hmac.length - 1] & 0xf
  const code = ((hmac[offset] & 0x7f) << 24) |
               ((hmac[offset + 1] & 0xff) << 16) |
               ((hmac[offset + 2] & 0xff) << 8) |
               (hmac[offset + 3] & 0xff)
  return code
}

export async function generateTOTP(secretB32, period = 30, digits = 6) {
  const counter = Math.floor(Date.now() / 1000 / period)
  const keyBytes = base32decode(secretB32)
  const msg = counterBytes(counter)
  const hmac = await hmacSha1(keyBytes, msg)
  const code = truncate(hmac) % Math.pow(10, digits)
  const totp = String(code).padStart(digits, '0')
  const expiresIn = period - (Math.floor(Date.now() / 1000) % period)
  return { totp, expiresIn, secret: secretB32 }
}

export function createTOTPSecret() {
  return generateBase32Secret(16)
}

// Parse an otpauth://totp/... URI (from a QR export or authenticator setup link).
export function parseOtpauth(uri) {
  try {
    const url = new URL(String(uri).trim())
    if (!url.protocol.startsWith('otpauth')) return null
    const secret = (url.searchParams.get('secret') || '').toUpperCase().replace(/[^A-Z2-7]/g, '')
    if (!secret) return null
    const digits = Math.min(8, Math.max(6, parseInt(url.searchParams.get('digits') || '6', 10) || 6))
    const period = Math.min(120, Math.max(15, parseInt(url.searchParams.get('period') || '30', 10) || 30))
    const path = decodeURIComponent(url.pathname.replace(/^\/+/, ''))
    const issuer = url.searchParams.get('issuer') || (path.includes(':') ? path.split(':')[0] : '')
    return { secret, digits, period, issuer, account: path, algorithm: (url.searchParams.get('algorithm') || 'SHA1').toUpperCase() }
  } catch {
    return null
  }
}
