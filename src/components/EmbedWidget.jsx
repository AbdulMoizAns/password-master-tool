import { useState } from 'react'
import { Copy, Check, Code2 } from 'lucide-react'

const IFRAME = '<iframe src="https://checkself.site/" title="Password strength analyzer" width="100%" height="900" style="border:1px solid #00FF41;border-radius:6px;background:#020204"></iframe>'

const BOOKMARKLET = "javascript:(function(){window.open('https://checkself.site/#analyze','pm','width=1100,height=900')})()"

export default function EmbedWidget() {
  const [copied, setCopied] = useState('')

  async function copy(text, id) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(''), 1500)
    } catch { /* clipboard may be denied */ }
  }

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ embed.widget ]</h2>
        <div className="flex items-center gap-1 text-[10px] text-muted"><Code2 size={12} /> FREE TO USE</div>
      </div>

      <div className="text-[11px] text-muted mb-2">Put the analyzer on your own site with one line:</div>
      <pre className="text-[9px] neon-text-sm bg-black/50 border border-[var(--border-subtle)] rounded p-2 overflow-x-auto mb-2">{IFRAME}</pre>
      <button onClick={() => copy(IFRAME, 'iframe')} className={`btn w-full justify-center mb-3 ${copied === 'iframe' ? 'btn-copied' : ''}`}>
        {copied === 'iframe' ? <><Check size={12} /> COPIED</> : <><Copy size={12} /> COPY EMBED CODE</>}
      </button>

      <div className="text-[11px] text-muted mb-2">Or add a bookmarklet to your bookmarks bar:</div>
      <pre className="text-[9px] neon-text-sm bg-black/50 border border-[var(--border-subtle)] rounded p-2 overflow-x-auto mb-2">{BOOKMARKLET}</pre>
      <button onClick={() => copy(BOOKMARKLET, 'mark')} className={`btn w-full justify-center ${copied === 'mark' ? 'btn-copied' : ''}`}>
        {copied === 'mark' ? <><Check size={12} /> COPIED</> : <><Copy size={12} /> COPY BOOKMARKLET</>}
      </button>

      <div className="text-[10px] text-muted mt-2">
        The embed loads the same client-side tool. No account and no key are needed.
      </div>
    </section>
  )
}
