import { useMemo, useState } from 'react'
import { Copy, Check, RefreshCw } from 'lucide-react'
import { randomInt } from '../lib/security'

function makePin(length, allowRepeats, avoidSequences, seed) {
  void seed
  const digits = []
  let guard = 0
  while (digits.length < length && guard < 500) {
    guard++
    const d = String(randomInt(0, 9))
    if (!allowRepeats && digits.includes(d)) continue
    if (avoidSequences && digits.length >= 2) {
      const a = Number(digits[digits.length - 2])
      const b = Number(digits[digits.length - 1])
      const c = Number(d)
      if (a + 1 === b && b + 1 === c) continue
      if (a - 1 === b && b - 1 === c) continue
    }
    digits.push(d)
  }
  return digits.join('')
}

export default function PinGenerator() {
  const [length, setLength] = useState(6)
  const [allowRepeats, setAllowRepeats] = useState(true)
  const [avoidSequences, setAvoidSequences] = useState(true)
  const [nonce, setNonce] = useState(0)
  const [copied, setCopied] = useState(false)

  const pin = useMemo(
    () => makePin(length, allowRepeats, avoidSequences, nonce),
    [length, allowRepeats, avoidSequences, nonce],
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(pin)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard may be denied */ }
  }

  const keyspace = allowRepeats ? Math.pow(10, length) : null

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ pin.gen ]</h2>
        <div className="bento-panel-badge">NUMERIC</div>
      </div>

      <div className="mb-2">
        <label htmlFor="pin-length" className="flex items-center justify-between mb-1 text-[11px] tracking-widest">
          <span className="text-muted">DIGITS</span>
          <span className="neon-text-sm">{length}</span>
        </label>
        <input id="pin-length" type="range" min="4" max="12" value={length} onChange={e => setLength(Number(e.target.value))} className="w-full" />
      </div>

      <div className="flex flex-wrap gap-3 mb-3 text-[11px]">
        <label className="flex items-center gap-2 neon-text-sm cursor-pointer">
          <input type="checkbox" checked={allowRepeats} onChange={e => setAllowRepeats(e.target.checked)} />
          ALLOW REPEATS
        </label>
        <label className="flex items-center gap-2 neon-text-sm cursor-pointer">
          <input type="checkbox" checked={avoidSequences} onChange={e => setAvoidSequences(e.target.checked)} />
          NO 123 / 987
        </label>
      </div>

      <div className="metric-cell mb-2 flex items-center justify-between">
        <div>
          <div className="metric-label">PIN</div>
          <div className="text-2xl font-bold neon-text tracking-[0.35em] allow-select">{pin}</div>
        </div>
        <div className="flex gap-1">
          <button onClick={copy} className={`btn min-h-0 p-2 ${copied ? 'btn-copied' : ''}`} aria-label="Copy PIN">
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <button onClick={() => setNonce(n => n + 1)} className="btn min-h-0 p-2" aria-label="New PIN">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      <div className="text-[10px] text-muted">
        {keyspace ? `${keyspace.toLocaleString()} possible PINs` : 'Repeats disabled — keyspace is smaller'} · use only for device locks, not for accounts.
      </div>
    </section>
  )
}
