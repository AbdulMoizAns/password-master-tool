// Email breach lookup.
// HIBP blocks authenticated API calls from browsers (no CORS on keyed endpoints),
// so the key must stay on a server. The site offers:
//   1. official HIBP site (free, opens in a new tab)
//   2. a user-run proxy endpoint that calls HIBP with the key on the server
//   3. a free no-key provider as best effort only
function timeout(ms) {
  const c = new AbortController()
  const t = setTimeout(() => c.abort(), ms)
  return { signal: c.signal, clear: () => clearTimeout(t) }
}

export async function checkEmailNoKey(email) {
  const t = timeout(12000)
  try {
    const res = await fetch(`https://api.xposedornot.com/v1/check-email/${encodeURIComponent(email)}`, {
      signal: t.signal,
      headers: { Accept: 'application/json' },
    })
    if (res.status === 404 || res.status === 422) return { found: false, breaches: [] }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const raw = data.breaches || data.Breaches || data.breach_names || []
    const flat = Array.isArray(raw) ? raw.flat() : []
    const breaches = flat.map(b => (typeof b === 'string' ? { name: b } : b)).filter(Boolean)
    return { found: breaches.length > 0, breaches }
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? 'Request timed out' : (e.message || 'Network error'), { cause: e })
  } finally {
    t.clear()
  }
}

function normalise(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.breaches)) return data.breaches
  if (Array.isArray(data?.Breaches)) return data.Breaches
  return []
}

// Your own proxy: GET <base>?email=<address>
// It adds the hibp-api-key header on the server and returns HIBP JSON,
// or { breaches: [...] }, or [] for no breach.
export async function checkEmailProxy(baseUrl, email) {
  let url
  try {
    url = new URL(baseUrl)
  } catch {
    throw new Error('Proxy URL is not valid')
  }
  if (!/^https?:$/.test(url.protocol)) throw new Error('Proxy URL must start with http:// or https://')
  url.searchParams.set('email', email)

  const t = timeout(15000)
  try {
    const res = await fetch(url.toString(), { signal: t.signal, headers: { Accept: 'application/json' } })
    if (res.status === 404) return { found: false, breaches: [] }
    if (res.status === 401 || res.status === 403) throw new Error(`Proxy rejected the request (${res.status}). Check the server key.`)
    if (res.status === 429) throw new Error('Rate limit reached, wait a minute')
    if (!res.ok) throw new Error(`Proxy returned HTTP ${res.status}`)
    const data = await res.json()
    const list = normalise(data)
    const breaches = list.map(b => ({
      name: b.Name || b.name || (typeof b === 'string' ? b : 'Unknown breach'),
      date: b.BreachDate || b.date || '',
      count: b.PwnCount || b.count || 0,
    }))
    return { found: breaches.length > 0, breaches }
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Proxy request timed out', { cause: e })
    throw e
  } finally {
    t.clear()
  }
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}
