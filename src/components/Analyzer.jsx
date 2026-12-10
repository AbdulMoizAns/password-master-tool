import { Eye, EyeOff, Copy, Check, Zap, AlertTriangle, RefreshCw, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  shannonEntropy,
  getCharsetSize,
  bruteForceTime,
  formatTime,
  isInTop20,
  auditAdvice,
  detectSequences,
  gradePassword,
  generateSecurePassword,
} from '../lib/security'
import { findCommonPassword } from '../lib/common-passwords'
import Metrics from './Metrics'
import HashDisplay from './HashDisplay'
import HibpCheck from './HibpCheck'

const DEMO = 'Summer2024!'

export default function Analyzer({ password, setPassword, attackSpeed, setAttackSpeed }) {
  const [show, setShow] = useState(false)
  const [copied, setCopied] = useState(false)
  const [common, setCommon] = useState(null)

  // Offline check against the top 9,999 leaked passwords.
  useEffect(() => {
    let cancelled = false
    const t = setTimeout(async () => {
      const hit = password ? await findCommonPassword(password) : null
      if (!cancelled) setCommon(hit)
    }, 350)
    return () => { cancelled = true; clearTimeout(t) }
  }, [password])

  const L = password.length
  const C = getCharsetSize(password)
  const ent = shannonEntropy(password)
  const crackSeconds = bruteForceTime(password, attackSpeed)
  const crackLabel = L === 0 ? '—' : formatTime(crackSeconds)
  const top20 = isInTop20(password)
  const advice = auditAdvice(password)
  const seqs = detectSequences(password)
  const grade = gradePassword(password, { common: !!common })

  async function copyPwd() {
    if (!password) return
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard may be denied */ }
  }

  function randomPwd() {
    setPassword(generateSecurePassword({ length: 16 }))
  }

  return (
    <section className="no-select bento-panel hero-panel focus-glow">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ analyzer.exe ]</h2>
        <div className="bento-panel-badge">PRO ANALYSIS</div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_230px] items-stretch">
        <div>
          <label htmlFor="hero-password" className="hero-label">PASSWORD TO ANALYZE</label>
          <div className="relative mb-2">
            <input
              id="hero-password"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Type a password — it never leaves this browser"
              className="input-field hero-input pr-24 allow-select"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="hero-grade"
            />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1">
              <button onClick={() => setShow(s => !s)} className="btn min-h-0 p-2" title={show ? 'Hide password' : 'Show password'} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              <button onClick={copyPwd} disabled={!password} className="btn min-h-0 p-2" title="Copy password" aria-label="Copy password">
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            <button onClick={() => setPassword(DEMO)} className="btn">TRY WEAK EXAMPLE</button>
            <button onClick={randomPwd} className="btn"><RefreshCw size={12} /> RANDOM 16</button>
            <button onClick={() => setPassword('')} disabled={!password} className="btn"><Trash2 size={12} /> CLEAR</button>
          </div>

          <div className="mb-3">
            <label htmlFor="hero-speed" className="flex items-center justify-between mb-1 text-[11px] tracking-widest">
              <span className="text-muted">ATTACK SPEED</span>
              <span className="neon-text-sm">{attackSpeed.toExponential(2)} /sec</span>
            </label>
            <input
              id="hero-speed"
              type="range"
              min="1000"
              max="100000000000"
              step="1000"
              value={attackSpeed}
              onChange={e => setAttackSpeed(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-muted mt-1">
              <span>1K/s</span>
              <span>1B/s (default)</span>
              <span>100B/s</span>
            </div>
          </div>

          <Metrics length={L} charset={C} entropy={ent} crackTime={crackLabel} />
          {password && password.split('').some(ch => ch.charCodeAt(0) > 127) && (
            <div className="text-[10px] text-muted mt-2">
              Non-Latin characters detected — charset estimate uses the script pool.
            </div>
          )}
        </div>

        <div id="hero-grade" aria-live="polite" className="grade-box">
          <div className="text-[10px] tracking-widest text-muted">GRADE</div>
          <div className="grade-letter" style={{ color: grade.color, textShadow: `0 0 18px ${grade.color}55` }}>
            {grade.letter}
          </div>
          <div className="text-xs font-bold tracking-widest" style={{ color: grade.color }}>{grade.label}</div>
          <div className="grade-crack">
            <div className="text-[10px] tracking-widest text-muted mt-3">TIME TO CRACK</div>
            <div className="text-sm font-bold neon-text-sm break-words">{crackLabel}</div>
          </div>
          <div className="text-[9px] text-muted mt-2">
            Score {grade.score}/100 · {ent.toFixed(1)} bits
          </div>
        </div>
      </div>

      {(top20 || common || advice.length > 0) && (
        <div className="mt-3 space-y-1" aria-live="polite">
          {top20 && (
            <div className="flex items-start gap-2 text-xs text-[var(--danger)]">
              <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
              <span>TOP-20 COMMON PASSWORD — BREACHED</span>
            </div>
          )}
          {common && !top20 && (
            <div className="flex items-start gap-2 text-xs text-[var(--danger)]">
              <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
              <span>FOUND in the top {common.total.toLocaleString()} leaked passwords (rank #{common.rank.toLocaleString()})</span>
            </div>
          )}
          {advice.map((a, i) => (
            <div key={i} className="text-xs text-[var(--warning)] flex items-start gap-2">
              <span className="text-[var(--warning)]">›</span>
              <span>{a}</span>
            </div>
          ))}
        </div>
      )}

      {password && advice.length === 0 && seqs.length === 0 && !common && !top20 && (
        <div className="mt-3 flex items-center gap-2 text-xs neon-text-sm">
          <Zap size={14} /> No weak patterns found. Keep it unique per account.
        </div>
      )}

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <HashDisplay password={password} />
        <HibpCheck password={password} />
      </div>
    </section>
  )
}
