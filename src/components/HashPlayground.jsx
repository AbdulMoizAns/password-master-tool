import { useEffect, useState } from 'react'
import { Copy, Check, Gauge } from 'lucide-react'
import { md5 } from '../lib/md5'
import { sha1, sha256, sha512 } from '../lib/security'

const ALGOS = [
  { id: 'md5', label: 'MD5', bits: 128, note: 'Broken. Never use for passwords.' },
  { id: 'sha1', label: 'SHA-1', bits: 160, note: 'Broken. Avoid for passwords.' },
  { id: 'sha256', label: 'SHA-256', bits: 256, note: 'Fast. Good for files, bad for passwords.' },
  { id: 'sha512', label: 'SHA-512', bits: 512, note: 'Fast. Still too fast for passwords.' },
]

async function hashWith(id, text) {
  if (id === 'md5') return md5(text)
  if (id === 'sha1') return sha1(text)
  if (id === 'sha256') return sha256(text)
  return sha512(text)
}

export default function HashPlayground() {
  const [text, setText] = useState('password')
  const [hashes, setHashes] = useState({})
  const [bench, setBench] = useState({})
  const [copied, setCopied] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const next = {}
      for (const a of ALGOS) next[a.id] = await hashWith(a.id, text)
      if (!cancelled) setHashes(next)
    })()
    return () => { cancelled = true }
  }, [text])

  async function benchmark() {
    const out = {}
    for (const a of ALGOS) {
      const start = performance.now()
      for (let i = 0; i < 200; i++) await hashWith(a.id, `${text}${i}`)
      out[a.id] = Math.round(200 / ((performance.now() - start) / 1000))
    }
    setBench(out)
  }

  async function copy(id) {
    if (!hashes[id]) return
    try {
      await navigator.clipboard.writeText(hashes[id])
      setCopied(id)
      setTimeout(() => setCopied(''), 1500)
    } catch { /* clipboard may be denied */ }
  }

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ hash.lab ]</h2>
        <div className="bento-panel-badge">FAST vs SLOW</div>
      </div>

      <label htmlFor="hash-input" className="text-[11px] tracking-widest text-muted">INPUT</label>
      <input
        id="hash-input"
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        className="input-field mt-1 mb-3 allow-select"
        autoComplete="off"
        spellCheck={false}
      />

      <div className="space-y-2">
        {ALGOS.map(a => (
          <div key={a.id} className="metric-cell">
            <div className="flex items-center justify-between mb-1">
              <span className="metric-label">{a.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-muted">{a.bits} bits</span>
                <button onClick={() => copy(a.id)} className={`btn min-h-0 p-1 ${copied === a.id ? 'btn-copied' : ''}`} aria-label={`Copy ${a.label} hash`}>
                  {copied === a.id ? <Check size={10} /> : <Copy size={10} />}
                </button>
              </div>
            </div>
            <div className="font-mono text-[9px] neon-text-sm break-all allow-select leading-relaxed">{hashes[a.id] || 'computing…'}</div>
            <div className="text-[9px] text-muted mt-1">
              {a.note}{bench[a.id] ? ` · ${bench[a.id].toLocaleString()} hashes/sec here` : ''}
            </div>
          </div>
        ))}
      </div>

      <button onClick={benchmark} className="btn w-full justify-center mt-2">
        <Gauge size={12} /> RUN SPEED TEST (200 hashes each)
      </button>

      <div className="text-[10px] text-muted mt-2">
        All four are normal hashes. A password must use a slow hash (bcrypt, scrypt, Argon2) that is designed to cost time and memory.
      </div>
    </section>
  )
}
