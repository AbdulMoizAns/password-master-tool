import { useEffect, useState } from 'react'
import { Copy, Check, RefreshCw } from 'lucide-react'
import { generatePassphrase, passphraseEntropy } from '../lib/passphrase'
import { formatTime } from '../lib/security'

const SEPARATORS = [
  { value: '-', label: 'dash' },
  { value: '.', label: 'dot' },
  { value: ' ', label: 'space' },
  { value: '_', label: 'underscore' },
  { value: '', label: 'none' },
]

export default function PassphraseGenerator({ onGenerated }) {
  const [count, setCount] = useState(4)
  const [separator, setSeparator] = useState('-')
  const [capitalize, setCapitalize] = useState(true)
  const [phrase, setPhrase] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let cancelled = false
    generatePassphrase({ count, separator, capitalize }).then(p => {
      if (!cancelled) setPhrase(p)
    })
    return () => { cancelled = true }
  }, [count, separator, capitalize])

  async function regenerate() {
    const p = await generatePassphrase({ count, separator, capitalize })
    setPhrase(p)
    if (onGenerated) onGenerated(p)
  }

  async function copy() {
    if (!phrase) return
    try {
      await navigator.clipboard.writeText(phrase)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard may be denied */ }
  }

  const bits = passphraseEntropy(count)
  const crack = formatTime(Math.pow(7776, count) / 2 / 1e10)

  return (
    <section className="no-select bento-panel focus-glow">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ passphrase.gen ]</h2>
        <div className="bento-panel-badge">EFF DICEWARE</div>
      </div>

      <div className="mb-3">
        <label htmlFor="phrase-words" className="flex items-center justify-between mb-1 text-[11px] tracking-widest">
          <span className="text-muted">WORDS</span>
          <span className="neon-text-sm">{count}</span>
        </label>
        <input id="phrase-words" type="range" min="3" max="8" value={count} onChange={e => setCount(Number(e.target.value))} className="w-full" />
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <label className="text-[11px] text-muted">
          SEPARATOR
          <select value={separator} onChange={e => setSeparator(e.target.value)} className="mt-1 w-full">
            {SEPARATORS.map(s => <option key={s.label} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <label className="flex items-end gap-2 text-[11px] neon-text-sm cursor-pointer pb-2">
          <input type="checkbox" checked={capitalize} onChange={e => setCapitalize(e.target.checked)} />
          CAPITALISE
        </label>
      </div>

      <div className="metric-cell mb-2">
        <div className="metric-label">PASSPHRASE</div>
        <div className="text-sm neon-text-sm break-all allow-select min-h-[36px] leading-relaxed">
          {phrase || 'loading wordlist…'}
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-muted mb-2">
        <span>{bits.toFixed(1)} bits · {count} × 12.9</span>
        <span>crack ≈ {crack}</span>
      </div>

      <div className="flex gap-2">
        <button onClick={copy} disabled={!phrase} className={`btn flex-1 justify-center ${copied ? 'btn-copied' : ''}`}>
          {copied ? <><Check size={12} /> COPIED</> : <><Copy size={12} /> COPY</>}
        </button>
        <button onClick={regenerate} className="btn" title="New phrase" aria-label="New passphrase">
          <RefreshCw size={12} />
        </button>
      </div>
      <div className="text-[10px] text-muted mt-2">
        Words are picked from the 7,776-word EFF list. A passphrase is easy to type and easy to remember.
      </div>
    </section>
  )
}
