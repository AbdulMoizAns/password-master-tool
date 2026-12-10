import { useEffect, useState } from 'react'
import { QrCode, Copy, Check } from 'lucide-react'
import { generateTOTP, parseOtpauth } from '../lib/totp'

export default function TotpImport() {
  const [uri, setUri] = useState('')
  const [parsed, setParsed] = useState(null)
  const [code, setCode] = useState('------')
  const [remaining, setRemaining] = useState(0)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!parsed) return undefined
    let cancelled = false
    const tick = async () => {
      const r = await generateTOTP(parsed.secret, parsed.period, parsed.digits)
      if (!cancelled) { setCode(r.totp); setRemaining(r.expiresIn) }
    }
    tick()
    const t = setInterval(tick, 1000)
    return () => { cancelled = true; clearInterval(t) }
  }, [parsed])

  function load() {
    const p = parseOtpauth(uri)
    if (!p) {
      setError('That is not a valid otpauth:// link. It must include a secret= value.')
      setParsed(null)
      return
    }
    setError('')
    setParsed(p)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard may be denied */ }
  }

  const pct = parsed ? (remaining / parsed.period) * 100 : 0

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ totp.import ]</h2>
        <div className="flex items-center gap-1 text-[10px] text-muted">
          <QrCode size={12} /> OTPAUTH URI
        </div>
      </div>

      <label htmlFor="totp-uri" className="text-[11px] tracking-widest text-muted">OTPAUTH LINK</label>
      <textarea
        id="totp-uri"
        value={uri}
        onChange={e => setUri(e.target.value)}
        rows={2}
        placeholder="otpauth://totp/Example:you@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example"
        className="input-field mt-1 mb-2 allow-select"
        spellCheck={false}
      />
      <button onClick={load} className="btn btn-primary w-full justify-center mb-2">READ LINK</button>

      {error && <div className="text-[11px] text-[var(--danger)] mb-2">{error}</div>}

      {parsed && (
        <div className="metric-cell" aria-live="polite">
          <div className="text-[10px] text-muted mb-1">
            {parsed.issuer || 'unknown issuer'} {parsed.account ? `· ${parsed.account}` : ''}
          </div>
          <div className="text-3xl font-bold neon-text tracking-[0.25em] allow-select mb-1">{code}</div>
          <div className="flex items-center gap-2 mb-2">
            <div className="flex-1 h-1.5 bg-black/60 rounded overflow-hidden border border-[var(--border-subtle)]">
              <div className="h-full transition-all duration-1000" style={{ width: `${pct}%`, background: 'var(--accent)' }} />
            </div>
            <span className="text-[10px] neon-text-sm">{remaining}s</span>
            <button onClick={copy} className={`btn min-h-0 p-1 ${copied ? 'btn-copied' : ''}`} aria-label="Copy code">
              {copied ? <Check size={11} /> : <Copy size={11} />}
            </button>
          </div>
          <div className="text-[9px] text-muted break-all">
            {parsed.digits} digits · {parsed.period}s · {parsed.algorithm} · secret {parsed.secret.slice(0, 8)}…
          </div>
        </div>
      )}

      <div className="text-[10px] text-muted mt-2">
        This shows how an authenticator app reads a setup link. Only SHA-1 links are supported here.
      </div>
    </section>
  )
}
