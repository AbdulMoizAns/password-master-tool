import { useState } from 'react'
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react'

const QUESTIONS = [
  {
    q: 'SMS codes are the strongest form of 2FA.',
    answer: false,
    why: 'SMS can be intercepted or stolen with a SIM swap. It is better than nothing, but not the strongest.',
  },
  {
    q: 'An authenticator app is safer than SMS.',
    answer: true,
    why: 'The code is generated on your device. An attacker must steal the device or the secret.',
  },
  {
    q: 'A hardware security key stops phishing better than a code.',
    answer: true,
    why: 'The key checks the site address, so a fake login page cannot collect the key response.',
  },
  {
    q: 'With 2FA you can safely reuse one password everywhere.',
    answer: false,
    why: '2FA adds a second step. It does not remove the damage of a reused password.',
  },
  {
    q: 'Backup codes should be kept offline or in a password manager.',
    answer: true,
    why: 'If you lose the phone, the backup codes are the only way back in. Keep them away from email.',
  },
  {
    q: '"Push fatigue" means an attacker sends many login prompts until you press Approve.',
    answer: true,
    why: 'Never approve a login you did not start. Report it and change the password.',
  },
]

export default function TwoFactorQuiz() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [picked, setPicked] = useState(null)
  const [done, setDone] = useState(false)

  function choose(value) {
    if (picked !== null) return
    setPicked(value)
    setAnswers(a => [...a, value === QUESTIONS[index].answer])
  }

  function next() {
    if (index + 1 >= QUESTIONS.length) {
      setDone(true)
      return
    }
    setIndex(i => i + 1)
    setPicked(null)
  }

  function reset() {
    setIndex(0)
    setAnswers([])
    setPicked(null)
    setDone(false)
  }

  const score = answers.filter(Boolean).length
  const q = QUESTIONS[index]

  if (done) {
    const pct = Math.round((score / QUESTIONS.length) * 100)
    return (
      <section className="no-select bento-panel">
        <div className="bento-panel-header">
          <h2 className="bento-panel-title">[ 2fa.quiz ]</h2>
          <div className="bento-panel-badge">RESULT</div>
        </div>
        <div className="text-center py-3">
          <div className="text-4xl font-bold neon-text mb-1">{score}/{QUESTIONS.length}</div>
          <div className="text-xs text-muted mb-3">{pct}% correct</div>
          <div className="text-[11px] text-muted">
            {pct >= 80 ? 'Good. Use authenticator apps or security keys where you can.' : 'Read the 2FA articles in the Learn tab, then try again.'}
          </div>
        </div>
        <button onClick={reset} className="btn w-full justify-center"><RotateCcw size={12} /> TRY AGAIN</button>
      </section>
    )
  }

  return (
    <section className="no-select bento-panel">
      <div className="bento-panel-header">
        <h2 className="bento-panel-title">[ 2fa.quiz ]</h2>
        <div className="bento-panel-badge">{index + 1} / {QUESTIONS.length}</div>
      </div>

      <div className="text-sm neon-text-sm mb-3 leading-relaxed">{q.q}</div>

      <div className="flex gap-2 mb-3">
        <button onClick={() => choose(true)} disabled={picked !== null} className={`btn flex-1 justify-center ${picked === true ? (q.answer ? 'btn-copied' : 'btn-danger') : ''}`}>TRUE</button>
        <button onClick={() => choose(false)} disabled={picked !== null} className={`btn flex-1 justify-center ${picked === false ? (!q.answer ? 'btn-copied' : 'btn-danger') : ''}`}>FALSE</button>
      </div>

      {picked !== null && (
        <div className="metric-cell mb-2" aria-live="polite">
          <div className={`flex items-center gap-2 text-xs mb-1 ${picked === q.answer ? 'neon-text-sm' : 'text-[var(--danger)]'}`}>
            {picked === q.answer ? <CheckCircle size={13} /> : <XCircle size={13} />}
            {picked === q.answer ? 'Correct' : 'Not correct'}
          </div>
          <div className="text-[11px] text-muted leading-relaxed">{q.why}</div>
        </div>
      )}

      <button onClick={next} disabled={picked === null} className="btn btn-primary w-full justify-center">
        {index + 1 === QUESTIONS.length ? 'SEE SCORE' : 'NEXT QUESTION'}
      </button>
    </section>
  )
}
