// Offline check against the top 9,999 leaked passwords.
// The list is a static file in public/data and is loaded only when needed.
const URL = `${import.meta.env.BASE_URL}data/common-passwords.txt`

let dataPromise = null

function load() {
  if (!dataPromise) {
    dataPromise = fetch(URL)
      .then(r => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(text => {
        const list = text.split('\n').map(s => s.trim().toLowerCase()).filter(Boolean)
        const rank = new Map()
        list.forEach((p, i) => { if (!rank.has(p)) rank.set(p, i + 1) })
        return { list, rank }
      })
      .catch(() => ({ list: [], rank: new Map() }))
  }
  return dataPromise
}

// Returns null when the password is not in the list, else { rank, total }.
export async function findCommonPassword(pwd) {
  if (!pwd) return null
  const { rank, list } = await load()
  const r = rank.get(pwd.toLowerCase())
  if (!r) return null
  return { rank: r, total: list.length }
}

export async function isCommonPassword(pwd) {
  return (await findCommonPassword(pwd)) !== null
}
