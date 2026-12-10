import { useState } from 'react'
import { AlertTriangle, ShieldCheck, Loader2, ExternalLink, Copy, Check, Info } from 'lucide-react'
import { checkEmailNoKey, checkEmailProxy, isValidEmail } from '../lib/breach'

const PROXY_STORE = '_pm_breach_proxy'

export default function BreachEmailCheck() {
  const [email, setEmail] = useState('')
  const [proxy, setProxy] = useState(() => {
    try { return localStorage.getItem(PROXY_STORE) || '' } catch { return '' }
  })
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('')
  const [copied, setCopied] = useState(false)

  function saveProxy(value) {
    setProxy(value)
    try {
      if (value.trim()) localStorage.setItem(PROXY_STORE, value.trim())
      else localStorage.removeItem(PROXY_STORE)
    } catch { /* storage may be blocked */ }
  }

  async function copyEmail() {
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard may be denied */ }
  }

  async function runProxy() {
    if (!isValidEmail(email)) { setError('Enter a valid email address'); return }
    if (!proxy.trim()) { setError('Add your proxy URL first'); return }
    setStatus('loading'); setError(''); setResult(null); setMode('proxy')
    try {
      const r = await checkEmailProxy(proxy, email)
      setResult(r); setStatus('done')
    } catch (e) {
      setError(e.message); setStatus('error')
    }
  }

  async function runFree() {
    if (!isValidEmail(email)) { setError('Enter a valid email address'); return }
    setStatus('loading'); setError(''); setResult(null); setMode('free')
    try {
      const r = await checkEmailNoKey(email)
      setResult(r); setStatus('done')
    } catch (e) {
      setError(e.message); setStatus('error')
    }
  }

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ email.breach ]</h2>
        <div className="bento-panel-badge">OFFICIAL HIBP</div>
      </div>

      <label htmlFor="breach-email" className="text-[11px] tracking-widest text-muted">EMAIL ADDRESS</label>
      <input
        id="breach-email"
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') runProxy() }}
        placeholder="you@example.com"
        className="input-field mt-1 mb-2 allow-select"
        autoComplete="off"
        spellCheck={false}
      />

      <div className="flex gap-2 mb-1">
        <a href="https://haveibeenpwned.com/" target="_blank" rel="noreferrer" className="btn btn-primary flex-1 justify-center">
          <ExternalLink size={12} /> CHECK ON HIBP SITE
        </a>
        <button onClick={copyEmail} disabled={!email} className={`btn ${copied ? 'btn-copied' : ''}`} title="Copy email">
          {copied ? <Check size={12} /> : <Copy size={12} />}
        </button>
      </div>
      <div className="text-[9px] text-muted mb-3">
        Free and official. Opens haveibeenpwned.com in a new tab and runs the check there.
      </div>

      <div aria-live="polite">
        {status === 'error' && (
          <div className="text-[11px] text-[var(--warning)] flex items-start gap-2 mb-2">
            <AlertTriangle size={12} className="mt-0.5 shrink-0" />
            <span>
              {error}
              {mode === 'free' && '. The free provider is often blocked. Use the HIBP site or your own proxy.'}
            </span>
          </div>
        )}

        {result && !result.found && (
          <div className="text-xs neon-text-sm flex items-center gap-2 mb-2">
            <ShieldCheck size={14} /> No public breach found for this address.
          </div>
        )}

        {result && result.found && (
          <div className="mb-2">
            <div className="text-xs text-[var(--danger)] font-bold mb-1">
              FOUND IN {result.breaches.length} BREACH{result.breaches.length > 1 ? 'ES' : ''}
            </div>
            <div className="border border-[var(--border-danger)] rounded bg-[rgba(255,49,49,0.04)] p-2 max-h-32 overflow-y-auto space-y-1">
              {result.breaches.slice(0, 40).map((b, i) => (
                <div key={i} className="text-[11px] text-[var(--danger)]">
                  {b.name}{b.date ? <span className="text-muted"> · {b.date}</span> : null}
                  {b.count ? <span className="text-muted"> · {Number(b.count).toLocaleString()} accounts</span> : null}
                </div>
              ))}
            </div>
            <div className="text-[10px] text-muted mt-2">Change the password on every listed service and turn on 2FA.</div>
          </div>
        )}
      </div>

      <details className="border-t border-[var(--border-subtle)] pt-2">
        <summary className="text-[10px] text-muted cursor-pointer tracking-wider">ADVANCED — USE YOUR OWN PROXY</summary>
        <div className="mt-2">
          <label htmlFor="breach-proxy" className="text-[10px] text-muted">PROXY URL</label>
          <input
            id="breach-proxy"
            type="url"
            value={proxy}
            onChange={e => saveProxy(e.target.value)}
            placeholder="https://your-worker.example.workers.dev/check"
            className="input-field mt-1 mb-2 allow-select"
            autoComplete="off"
            spellCheck={false}
          />
          <div className="flex gap-2">
            <button onClick={runProxy} disabled={status === 'loading'} className="btn flex-1 justify-center">
              {status === 'loading' && mode === 'proxy' ? <Loader2 size={12} className="animate-spin" /> : null}
              CHECK VIA PROXY
            </button>
            <button onClick={runFree} disabled={status === 'loading'} className="btn" title="Free lookup, often blocked">
              {status === 'loading' && mode === 'free' ? <Loader2 size={12} className="animate-spin" /> : null}
              TRY FREE
            </button>
          </div>
          <div className="text-[9px] text-muted mt-1 leading-relaxed">
            Your proxy adds the <code>hibp-api-key</code> header on the server and returns HIBP JSON for <code>?email=</code>.
            Stored in this browser only.
          </div>
        </div>
      </details>

      <div className="metric-cell mt-2">
        <div className="flex items-center gap-1 metric-label mb-1"><Info size={10} /> WHAT WORKS</div>
        <ul className="text-[10px] text-muted space-y-1 leading-relaxed">
          <li>· Official HIBP site: free, reliable, runs in its own tab.</li>
          <li>· Your own proxy with a paid HIBP key: reliable. The key stays on your server.</li>
          <li>· HIBP key in the browser: not possible. HIBP blocks keyed calls from browsers (no CORS), so this site never asks for your key.</li>
          <li>· Free no-key API: often blocked. Best effort only.</li>
        </ul>
      </div>
    </section>
  )
}
