// Diceware passphrase generator using the EFF large wordlist (7,776 words).
import { randomInt } from './security'

const URL = `${import.meta.env.BASE_URL}data/eff_wordlist.txt`
export const DICEWARE_SIZE = 7776
export const BITS_PER_WORD = Math.log2(DICEWARE_SIZE)

let wordsPromise = null

export function loadWordlist() {
  if (!wordsPromise) {
    wordsPromise = fetch(URL)
      .then(r => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(text => text.split('\n').map(s => s.trim().toLowerCase()).filter(Boolean))
      .catch(() => [])
  }
  return wordsPromise
}

export async function generatePassphrase({ count = 4, separator = '-', capitalize = false } = {}) {
  const words = await loadWordlist()
  if (words.length === 0) return ''
  const picked = []
  for (let i = 0; i < count; i++) {
    const w = words[randomInt(0, words.length - 1)]
    picked.push(capitalize ? w.charAt(0).toUpperCase() + w.slice(1) : w)
  }
  return picked.join(separator)
}

export function passphraseEntropy(count) {
  return count * BITS_PER_WORD
}
