import { useState } from 'react'
import { Play, Download, Loader2 } from 'lucide-react'
import { gradePassword, shannonEntropy } from '../lib/security'
import { findCommonPassword } from '../lib/common-passwords'

const LIMIT = 300

function overallGrade(rows) {
  if (rows.length === 0) return { letter: '—', color: '#666', score: 0 }
  const avg = rows.reduce((s, r) => s + r.score, 0) / rows.length
  const reusedRatio = rows.filter(r => r.reused).length / rows.length
  const commonRatio = rows.filter(r => r.common).length / rows.length
  let score = Math.max(0, Math.round(avg - reusedRatio * 15 - commonRatio * 20))
  let letter = 'F'
  let color = 'var(--danger)'
  if (score >= 90) { letter = 'A'; color = 'var(--accent)' }
  else if (score >= 75) { letter = 'B'; color = '#00c8ff' }
  else if (score >= 60) { letter = 'C'; color = 'var(--warning)' }
  else if (score >= 40) { letter = 'D'; color = 'var(--warning)' }
  else if (score >= 20) { letter = 'E'; color = 'var(--danger)' }
  return { letter, color, score }
}

export default function BatchAudit() {
  const [text, setText] = useState('')
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function analyze() {
    const all = text.split('\n').map(s => s.trim()).filter(Boolean)
    const lines = [...new Set(all)]
    if (lines.length === 0) { setError('Paste at least one password, one per line'); return }
    setError('')
    setBusy(true)
    const counts = new Map()
    for (const l of all) counts.set(l, (counts.get(l) || 0) + 1)
    const out = []
    for (const pwd of lines.slice(0, LIMIT)) {
      const g = gradePassword(pwd)
      const common = await findCommonPassword(pwd)
      out.push({
        password: pwd,
        length: pwd.length,
        entropy: shannonEntropy(pwd),
        letter: g.letter,
        color: g.color,
        score: g.score,
        common: !!common,
        reused: (counts.get(pwd) || 0) > 1,
      })
    }
    setRows(out)
    setBusy(false)
  }

  function download() {
    if (rows.length === 0) return
    const csv = ['#,length,entropy,grade,common,reused', ...rows.map((r, i) => `${i + 1},${r.length},${r.entropy.toFixed(2)},${r.letter},${r.common ? 'yes' : 'no'},${r.reused ? 'yes' : 'no'}`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pm_batch_audit_${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const overall = overallGrade(rows)
  const weak = rows.filter(r => r.score < 50 || r.common).length
  const reused = rows.filter(r => r.reused).length

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ batch.audit ]</h2>
        <div className="bento-panel-badge">HEALTH DASHBOARD</div>
      </div>

      <label htmlFor="batch-input" className="text-[11px] tracking-widest text-muted">PASSWORDS (ONE PER LINE)</label>
      <textarea
        id="batch-input"
        value={text}
        onChange={e => setText(e.target.value)}
        rows={4}
        placeholder={'Summer2024!\nmybank123\ncorrect-horse-battery-staple'}
        className="input-field mt-1 mb-2 allow-select"
        spellCheck={false}
      />

      <div className="flex gap-2 mb-3">
        <button onClick={analyze} disabled={busy} className="btn btn-primary flex-1 justify-center">
          {busy ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />} ANALYZE {Math.min(LIMIT, new Set(text.split('\n').map(s => s.trim()).filter(Boolean)).size)} LINES
        </button>
        <button onClick={download} disabled={rows.length === 0} className="btn" aria-label="Download CSV">
          <Download size={12} />
        </button>
      </div>

      {error && <div className="text-[11px] text-[var(--danger)] mb-2">{error}</div>}

      {rows.length > 0 && (
        <>
          <div className="grid grid-cols-4 gap-2 mb-3">
            <div className="metric-cell text-center">
              <div className="metric-label">GRADE</div>
              <div className="text-2xl font-bold" style={{ color: overall.color, textShadow: `0 0 10px ${overall.color}55` }}>{overall.letter}</div>
            </div>
            <div className="metric-cell text-center">
              <div className="metric-label">TOTAL</div>
              <div className="metric-value">{rows.length}</div>
            </div>
            <div className="metric-cell text-center">
              <div className="metric-label">WEAK</div>
              <div className="metric-value" style={{ color: weak ? 'var(--warning)' : 'var(--data-primary)' }}>{weak}</div>
            </div>
            <div className="metric-cell text-center">
              <div className="metric-label">REUSED</div>
              <div className="metric-value" style={{ color: reused ? 'var(--danger)' : 'var(--data-primary)' }}>{reused}</div>
            </div>
          </div>

          <div className="border border-[var(--border-subtle)] rounded bg-black/40 max-h-44 overflow-y-auto">
            <table className="w-full text-[10px]">
              <thead className="text-muted sticky top-0 bg-[var(--bg-deep)]">
                <tr>
                  <th className="text-left p-1">#</th>
                  <th className="text-left p-1">GRADE</th>
                  <th className="text-right p-1">LEN</th>
                  <th className="text-right p-1">BITS</th>
                  <th className="text-left p-1">FLAGS</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-[rgba(0,136,34,0.12)]">
                    <td className="p-1 text-muted">{i + 1}</td>
                    <td className="p-1 font-bold" style={{ color: r.color }}>{r.letter}</td>
                    <td className="p-1 text-right text-muted">{r.length}</td>
                    <td className="p-1 text-right text-muted">{r.entropy.toFixed(0)}</td>
                    <td className="p-1">
                      {r.common && <span className="text-[var(--danger)]">COMMON </span>}
                      {r.reused && <span className="text-[var(--warning)]">REUSED</span>}
                      {!r.common && !r.reused && <span className="text-muted">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-[10px] text-muted mt-2">
            Passwords are not shown in the table. Everything stays in this tab.
          </div>
        </>
      )}

      {rows.length === 0 && (
        <div className="text-[11px] text-muted text-center">
          Get one health grade for all your saved passwords. Up to {LIMIT} lines.
        </div>
      )}
    </section>
  )
}
