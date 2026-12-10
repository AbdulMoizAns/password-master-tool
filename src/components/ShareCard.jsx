import { useCallback, useEffect, useRef } from 'react'
import { Download, Share2 } from 'lucide-react'
import { gradePassword, shannonEntropy, bruteForceTime, formatTime } from '../lib/security'

const W = 1200
const H = 630

export default function ShareCard({ password, attackSpeed }) {
  const canvasRef = useRef(null)
  const grade = gradePassword(password)
  const ent = shannonEntropy(password)
  const crack = password ? formatTime(bruteForceTime(password, attackSpeed)) : '—'

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#020204'
    ctx.fillRect(0, 0, W, H)

    ctx.strokeStyle = 'rgba(0,255,65,0.08)'
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

    ctx.strokeStyle = 'rgba(0,255,65,0.5)'
    ctx.strokeRect(24, 24, W - 48, H - 48)

    ctx.fillStyle = '#00FF41'
    ctx.font = 'bold 32px monospace'
    ctx.fillText('PASSWORD MASTER', 64, 96)
    ctx.fillStyle = '#4f9e63'
    ctx.font = '18px monospace'
    ctx.fillText('BRUTE-FORCE RESISTANCE REPORT', 64, 130)

    ctx.fillStyle = grade.color.startsWith('#') ? grade.color : '#00FF41'
    ctx.font = 'bold 200px monospace'
    ctx.fillText(grade.letter, 64, 360)

    ctx.fillStyle = '#c0c0c8'
    ctx.font = 'bold 34px monospace'
    ctx.fillText(grade.label, 340, 250)
    ctx.fillStyle = '#4f9e63'
    ctx.font = '20px monospace'
    ctx.fillText(`SCORE ${grade.score}/100`, 340, 292)
    ctx.fillText(`ENTROPY ${ent.toFixed(1)} BITS`, 340, 326)

    ctx.fillStyle = '#c0c0c8'
    ctx.font = 'bold 30px monospace'
    ctx.fillText('TIME TO CRACK', 340, 410)
    ctx.fillStyle = '#00E635'
    const crackText = String(crack).length > 22 ? `${String(crack).slice(0, 22)}…` : String(crack)
    ctx.font = 'bold 40px monospace'
    ctx.fillText(crackText, 340, 460)

    ctx.fillStyle = '#4f9e63'
    ctx.font = '18px monospace'
    ctx.fillText('checkself.site · client-side only · nothing left your browser', 64, H - 72)
    ctx.fillText('This card shows the result only. The password is never drawn.', 64, H - 48)
  }, [grade, ent, crack])

  useEffect(() => { draw() }, [draw])

  function download() {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.toBlob(blob => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `pm_result_${Date.now()}.png`
      a.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }

  async function share() {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.toBlob(async blob => {
      if (!blob) return
      const file = new File([blob], 'password-result.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'Password strength result' }) } catch { /* cancelled */ }
      } else {
        download()
      }
    }, 'image/png')
  }

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ result.card ]</h2>
        <div className="bento-panel-badge">SHAREABLE PNG</div>
      </div>

      <canvas ref={canvasRef} width={W} height={H} className="w-full rounded border border-[var(--border-subtle)]" aria-label="Result card preview" />

      <div className="flex gap-2 mt-2">
        <button onClick={download} className="btn flex-1 justify-center"><Download size={12} /> DOWNLOAD PNG</button>
        <button onClick={share} className="btn"><Share2 size={12} /> SHARE</button>
      </div>
      <div className="text-[10px] text-muted mt-2">
        The card shows the grade, entropy and crack time. The password itself is never drawn.
      </div>
    </section>
  )
}
