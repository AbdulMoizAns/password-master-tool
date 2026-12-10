import { useState } from 'react'
import { CheckCircle, XCircle } from 'lucide-react'
import { DEFAULT_RULES, checkPolicy } from '../lib/policy'

export default function PolicyTester() {
  const [pwd, setPwd] = useState('')
  const [rules, setRules] = useState(DEFAULT_RULES)

  const checks = checkPolicy(pwd, rules)
  const passed = checks.filter(c => c.pass).length
  const allPass = pwd.length > 0 && passed === checks.length

  function setRule(key, value) {
    setRules(r => ({ ...r, [key]: value }))
  }

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ policy.test ]</h2>
        <div className="bento-panel-badge">SITE RULES</div>
      </div>

      <label htmlFor="policy-pwd" className="text-[11px] tracking-widest text-muted">PASSWORD</label>
      <input
        id="policy-pwd"
        type="text"
        value={pwd}
        onChange={e => setPwd(e.target.value)}
        placeholder="Paste the password the site rejected"
        className="input-field mt-1 mb-3 allow-select"
        autoComplete="off"
        spellCheck={false}
      />

      <div className="grid grid-cols-2 gap-2 mb-3">
        <label className="text-[10px] text-muted">
          MIN LENGTH
          <input type="number" min="1" max="128" value={rules.minLength} onChange={e => setRule('minLength', Number(e.target.value) || 0)} className="input-field mt-1" />
        </label>
        <label className="text-[10px] text-muted">
          MAX LENGTH
          <input type="number" min="1" max="256" value={rules.maxLength} onChange={e => setRule('maxLength', Number(e.target.value) || 0)} className="input-field mt-1" />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-x-2 gap-y-1 mb-3 text-[11px]">
        {[
          ['requireUpper', 'A-Z required'],
          ['requireLower', 'a-z required'],
          ['requireDigit', '0-9 required'],
          ['requireSymbol', 'symbol required'],
          ['noSpaces', 'no spaces'],
          ['noRepeat', 'no 3x repeat'],
          ['noSequence', 'no 123 / abc'],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 neon-text-sm cursor-pointer">
            <input type="checkbox" checked={rules[key]} onChange={e => setRule(key, e.target.checked)} />
            {label}
          </label>
        ))}
      </div>

      <div className="metric-cell" aria-live="polite">
        <div className="flex items-center justify-between mb-2">
          <div className="metric-label">RESULT</div>
          <div className={`text-[10px] font-bold ${allPass ? 'neon-text-sm' : 'text-[var(--warning)]'}`}>
            {pwd ? `${passed}/${checks.length} PASS` : 'WAITING'}
          </div>
        </div>
        <div className="grid gap-1">
          {checks.map((c, i) => (
            <div key={i} className="flex items-center gap-2 text-[11px]">
              {c.pass
                ? <CheckCircle size={12} className="text-[var(--accent)] shrink-0" />
                : <XCircle size={12} className="text-[var(--danger)] shrink-0" />}
              <span className={c.pass ? 'text-muted' : 'text-[var(--danger)]'}>{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="text-[10px] text-muted mt-2">
        Change the rules to match the site, then see exactly which rule fails.
      </div>
    </section>
  )
}
