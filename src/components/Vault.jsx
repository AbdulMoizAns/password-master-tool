import { useCallback, useState } from 'react'
import { Trash2, Eye, EyeOff, Key, Download, Shield, Lock, Unlock } from 'lucide-react'
import {
  createVault, unlockVault, saveVaultItems, lockVault,
  vaultExists, readLegacyVault, clearLegacyVault,
} from '../lib/vault'

export default function Vault() {
  const [status, setStatus] = useState(() => (vaultExists() ? 'locked' : 'setup'))
  const [items, setItems] = useState([])
  const [master, setMaster] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [site, setSite] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState({})
  const [showForm, setShowForm] = useState(false)
  const [legacy] = useState(readLegacyVault)

  async function handleCreate(e) {
    e.preventDefault()
    if (master.length < 8) { setError('Use at least 8 characters'); return }
    if (master !== confirm) { setError('The two passwords do not match'); return }
    setBusy(true); setError('')
    try {
      const start = legacy.length > 0 ? legacy : []
      const created = await createVault(master, start)
      if (start.length > 0) clearLegacyVault()
      setItems(created)
      setStatus('unlocked')
      setMaster(''); setConfirm('')
    } catch (err) {
      setError(err.message || 'Could not create the vault')
    } finally { setBusy(false) }
  }

  async function handleUnlock(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const loaded = await unlockVault(master)
      setItems(loaded)
      setStatus('unlocked')
      setMaster('')
    } catch (err) {
      setError(err.message || 'Could not unlock')
    } finally { setBusy(false) }
  }

  const persist = useCallback(async next => {
    setItems(next)
    try { await saveVaultItems(next) } catch { setError('Could not save. Vault is locked?') }
  }, [])

  async function addItem() {
    if (!site.trim() || !username.trim() || !password.trim()) return
    const next = [...items, { site: site.trim(), username: username.trim(), password: password.trim(), created: Date.now() }]
    await persist(next)
    setSite(''); setUsername(''); setPassword(''); setShowForm(false)
  }

  async function removeItem(idx) {
    await persist(items.filter((_, i) => i !== idx))
  }

  function downloadTxt() {
    if (items.length === 0) return
    const lines = items.map((e, i) => `${i + 1}. ${e.site} | ${e.username} | ${e.password}`)
    const blob = new Blob(['PASSWORD MASTER VAULT EXPORT\n' + '='.repeat(40) + '\n\n' + lines.join('\n') + '\n\n--- END ---'], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `vault_export_${Date.now()}.txt`; a.click()
    URL.revokeObjectURL(url)
  }

  function downloadCsv() {
    if (items.length === 0) return
    const esc = v => `"${String(v).replace(/"/g, '""')}"`
    const csv = ['title,username,password', ...items.map(e => [e.site, e.username, e.password].map(esc).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `vault_import_${Date.now()}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  function handleLock() {
    lockVault()
    setItems([])
    setVisible({})
    setStatus('locked')
  }

  return (
    <section className="no-select bento-panel focus-glow">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ vault.enc ]</h2>
        <div className="flex items-center gap-2">
          {status === 'unlocked' && (
            <button onClick={handleLock} className="btn p-1.5" title="Lock vault"><Lock size={12} /></button>
          )}
          <div className="bento-panel-badge">{status === 'unlocked' ? 'UNLOCKED' : 'AES-GCM'}</div>
        </div>
      </div>

      {status !== 'unlocked' && (
        <form onSubmit={status === 'setup' ? handleCreate : handleUnlock}>
          <div className="text-[11px] text-muted mb-2">
            {status === 'setup'
              ? 'Set a master password. It encrypts the vault with AES-GCM and never leaves this browser.'
              : 'Enter the master password to unlock the vault.'}
          </div>
          <label htmlFor="vault-master" className="text-[10px] text-muted tracking-widest">MASTER PASSWORD</label>
          <input
            id="vault-master"
            type="password"
            value={master}
            onChange={e => setMaster(e.target.value)}
            className="input-field mt-1 mb-2"
            autoComplete="new-password"
          />
          {status === 'setup' && (
            <>
              <label htmlFor="vault-confirm" className="text-[10px] text-muted tracking-widest">CONFIRM</label>
              <input
                id="vault-confirm"
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                className="input-field mt-1 mb-2"
                autoComplete="new-password"
              />
            </>
          )}
          {error && <div className="text-[11px] text-[var(--danger)] mb-2">{error}</div>}
          {status === 'setup' && legacy.length > 0 && (
            <div className="text-[10px] text-[var(--warning)] mb-2">
              {legacy.length} entries from the old unencrypted vault will be imported.
            </div>
          )}
          <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center">
            {busy ? 'WORKING…' : status === 'setup' ? <><Shield size={12} /> CREATE VAULT</> : <><Unlock size={12} /> UNLOCK</>}
          </button>
          {status === 'setup' && (
            <div className="text-[9px] text-muted mt-2">
              There is no recovery. If you forget the master password, the data cannot be read.
            </div>
          )}
        </form>
      )}

      {status === 'unlocked' && (
        <>
          <div className="flex gap-2 mb-3">
            <button onClick={() => setShowForm(s => !s)} className="btn flex-1 justify-center">
              {showForm ? 'CLOSE' : '+ ADD ENTRY'}
            </button>
            {items.length > 0 && (
              <>
                <button onClick={downloadTxt} className="btn p-1.5" title="Export .txt"><Download size={12} /></button>
                <button onClick={downloadCsv} className="btn p-1.5" title="Export CSV"><Download size={12} /></button>
              </>
            )}
          </div>

          {showForm && (
            <div className="mb-3 space-y-2 border border-[var(--border-subtle)] rounded p-3 bg-[rgba(0,0,0,0.3)]">
              <input value={site} onChange={e => setSite(e.target.value)} placeholder="Site / service" className="input-field" aria-label="Site" />
              <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username / email" className="input-field" aria-label="Username" />
              <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password" className="input-field" aria-label="Password" />
              <button onClick={addItem} disabled={!site || !username || !password} className="btn btn-primary w-full justify-center">SAVE</button>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <div className="pulse-glow text-center">
                <Shield size={44} className="text-[var(--accent)]" style={{ filter: 'drop-shadow(0 0 8px rgba(0,255,65,0.3))' }} />
              </div>
              <pre className="text-muted text-center leading-tight" style={{ fontSize: 10 }}>{`╔═══════════════════════╗
║  N E O N   V A U L T ║
║                       ║
║    [  🔒  ]           ║
║   ENCRYPTED EMPTY     ║
╚═══════════════════════╝`}</pre>
              <div className="text-xs text-muted">No stored credentials. Click + ADD ENTRY.</div>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {items.map((item, idx) => (
                <div key={idx} className="border border-[var(--border-subtle)] rounded p-2 bg-[rgba(0,0,0,0.3)] hover:border-[var(--border-default)] transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs neon-text-sm font-bold">{item.site}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setVisible(v => ({ ...v, [idx]: !v[idx] }))} className="btn min-h-0 p-1" aria-label="Show password">
                        {visible[idx] ? <EyeOff size={12} /> : <Eye size={12} />}
                      </button>
                      <button onClick={() => removeItem(idx)} className="btn btn-danger min-h-0 p-1" aria-label="Delete entry">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="text-[10px] text-muted"><span>User: {item.username}</span></div>
                  <div className="text-[10px] text-muted mt-1 flex items-center gap-1">
                    <Key size={10} />
                    <span>{visible[idx] ? item.password : '•'.repeat(Math.min(item.password.length, 20))}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="text-[9px] text-muted mt-2">
        AES-GCM 256 with PBKDF2-SHA256 (310,000 rounds). Stored only in this browser.
      </div>
    </section>
  )
}
