const TABS = [
  { id: 'analyze', label: 'ANALYZE', hint: 'Strength + breaches' },
  { id: 'generate', label: 'GENERATE', hint: 'Passwords + phrases' },
  { id: 'tools', label: 'TOOLS', hint: 'Vault + lab' },
  { id: 'learn', label: 'LEARN', hint: '100 articles' },
]

export default function TabBar({ tab, onChange }) {
  return (
    <nav aria-label="Sections" className="no-select mb-4 flex flex-wrap gap-2">
      {TABS.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          aria-current={tab === t.id ? 'page' : undefined}
          className={`tab-item ${tab === t.id ? 'tab-item-active' : ''}`}
          title={t.hint}
        >
          <span className="tab-bracket">[</span>
          {t.label}
          <span className="tab-bracket">]</span>
        </button>
      ))}
      <span className="hidden md:flex items-center ml-auto text-[11px] text-muted tracking-widest">
        {TABS.find(t => t.id === tab)?.hint}
      </span>
    </nav>
  )
}
