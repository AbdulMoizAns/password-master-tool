// Encrypted vault: AES-GCM with a PBKDF2-SHA256 master key.
// Nothing is stored in plaintext. The salt and IV are public, the master password is not.
const STORAGE_KEY = '_pm_vault_v2'
const LEGACY_KEY = '_pm_vault'
const ITERATIONS = 310000
const enc = new TextEncoder()
const dec = new TextDecoder()

let sessionKey = null

function b64(buf) {
  const bytes = new Uint8Array(buf)
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s)
}
function unb64(str) {
  const s = atob(str)
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

async function deriveKey(master, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(master), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data?.salt || !data?.iv || !data?.data) return null
    return data
  } catch { return null }
}

function writeStored(payload) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
}

async function encryptItems(items, key) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const body = enc.encode(JSON.stringify(items))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, body)
  return { salt, iv, data: cipher }
}

export function vaultExists() {
  return readStored() !== null
}

export function isUnlocked() {
  return sessionKey !== null
}

export function lockVault() {
  sessionKey = null
}

// First setup: create the vault with a master password.
export async function createVault(master, items = []) {
  if (master.length < 8) throw new Error('Master password must be at least 8 characters')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await deriveKey(master, salt)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(items)))
  writeStored({ v: 2, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(cipher) })
  sessionKey = key
  return items
}

export async function unlockVault(master) {
  const stored = readStored()
  if (!stored) throw new Error('No vault found')
  const salt = unb64(stored.salt)
  const key = await deriveKey(master, salt)
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(stored.iv) }, key, unb64(stored.data))
    const items = JSON.parse(dec.decode(plain))
    sessionKey = key
    return Array.isArray(items) ? items : []
  } catch {
    throw new Error('Wrong master password')
  }
}

export async function saveVaultItems(items) {
  if (!sessionKey) throw new Error('Vault is locked')
  const { salt, iv, data } = await encryptItems(items, sessionKey)
  writeStored({ v: 2, iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(data) })
}

// Old base64 vault (v1). Only used to import rows into the encrypted vault.
export function readLegacyVault() {
  try {
    const raw = localStorage.getItem(LEGACY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(e => ({
      site: safeAtob(e.site),
      username: safeAtob(e.username),
      password: safeAtob(e.password),
      created: e.created || Date.now(),
    }))
  } catch { return [] }
}

export function clearLegacyVault() {
  try { localStorage.removeItem(LEGACY_KEY) } catch { /* noop */ }
}

function safeAtob(s) {
  try { return atob(s) } catch { return s }
}
