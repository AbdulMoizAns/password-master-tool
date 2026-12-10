import { useState } from 'react'
import { Copy, Check, RefreshCw, Download } from 'lucide-react'
import { generateSecurePassword } from '../lib/security'

export default function BulkGenerator() {
  const [count, setCount] = useState(20)
  const [length, setLength] = useState(16)
  const [useSymbols, setUseSymbols] = useState(true)
  const [list, setList] = useState([])
  const [copied, setCopied] = useState(false)

  function build() {
    const out = []
    for (let i = 0; i < count; i++) {
      out.push(generateSecurePassword({ length, useSymbols }))
    }
    setList(out)
  }

  async function copyAll() {
    if (!list.length) return
    try {
      await navigator.clipboard.writeText(list.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard may be denied */ }
  }

  function download() {
    if (!list.length) return
    const csv = ['#,password', ...list.map((p, i) => `${i + 1},"${p.replace(/"/g, '""')}"`)].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pm_passwords_${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ bulk.gen ]</h2>
        <div className="bento-panel-badge">UP TO 100</div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <label className="text-[11px] text-muted">
          COUNT
          <input type="number" min="1" max="100" value={count} onChange={e => setCount(Math.min(100, Math.max(1, Number(e.target.value) || 1)))} className="input-field mt-1" />
        </label>
        <label className="text-[11px] text-muted">
          LENGTH
          <input type="number" min="8" max="64" value={length} onChange={e => setLength(Math.min(64, Math.max(8, Number(e.target.value) || 16)))} className="input-field mt-1" />
        </label>
      </div>

      <label className="flex items-center gap-2 text-[11px] neon-text-sm cursor-pointer mb-3">
        <input type="checkbox" checked={useSymbols} onChange={e => setUseSymbols(e.target.checked)} />
        INCLUDE SYMBOLS
      </label>

      <div className="flex gap-2 mb-2">
        <button onClick={build} className="btn btn-primary flex-1 justify-center">
          <RefreshCw size={12} /> GENERATE {count}
        </button>
        <button onClick={copyAll} disabled={!list.length} className={`btn ${copied ? 'btn-copied' : ''}`}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
        </button>
        <button onClick={download} disabled={!list.length} className="btn" aria-label="Download CSV">
          <Download size={12} />
        </button>
      </div>

      {list.length > 0 ? (
        <div className="border border-[var(--border-subtle)] rounded bg-black/50 p-2 max-h-40 overflow-y-auto">
          {list.map((p, i) => (
            <div key={i} className="text-[11px] neon-text-sm font-mono break-all leading-relaxed">
              <span className="text-muted">{String(i + 1).padStart(2, '0')} </span>{p}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-[11px] text-muted text-center py-3">Pick count and length, then press generate.</div>
      )}
    </section>
  )
}
