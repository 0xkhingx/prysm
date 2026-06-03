import { useState } from 'react'
import { evaluateDiagnostic } from '../api'

function DiagnosticMCQ({ questions, subjectName, onComplete }) {
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)

  if (!questions?.length) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No diagnostic questions available.</div>
  }

  const question = questions[current]
  const progress = ((current) / questions.length) * 100

  const handleSelect = (index) => setSelected(index)

  const handleNext = async () => {
    const updatedAnswers = [...answers, selected]

    if (current < questions.length - 1) {
      setAnswers(updatedAnswers)
      setSelected(null)
      setCurrent(prev => prev + 1)
    } else {
      setLoading(true)
      try {
        const res = await evaluateDiagnostic(questions, updatedAnswers)
        onComplete(res.data.result, updatedAnswers)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-body)' }}>
          Diagnostic: {subjectName}
        </span>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          {current + 1} of {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ height: '4px', background: 'var(--border)', borderRadius: '99px', marginBottom: '2rem', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'var(--accent)', borderRadius: '99px', transition: 'width 0.3s' }} />
      </div>

      {/* Question */}
      <div style={{
        fontFamily: 'var(--font-question)', fontSize: '20px',
        fontWeight: '500', color: 'var(--text-primary)',
        lineHeight: '1.5', marginBottom: '1.5rem',
      }}>
        {question?.question ?? ''}
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '2rem' }}>
        {(question?.options ?? []).map((option, i) => (
          <button
            key={i}
            onClick={() => handleSelect(i)}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '14px 16px', borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-card)',
              border: selected === i ? '1.5px solid var(--accent)' : 'none',
              background: selected === i ? 'var(--accent-tint)' : 'var(--bg-card)',
              cursor: 'pointer', textAlign: 'left', width: '100%',
              transition: 'all 0.15s',
            }}>
            <span style={{
              width: '28px', height: '28px', borderRadius: '50%',
              border: selected === i ? '1.5px solid var(--accent)' : '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '12px', fontWeight: '600', flexShrink: 0,
              color: selected === i ? 'var(--accent)' : 'var(--text-muted)',
              background: selected === i ? 'var(--accent-tint)' : 'transparent',
            }}>
              {String.fromCharCode(65 + i)}
            </span>
            <span style={{
              fontSize: '14px', color: selected === i ? 'var(--accent)' : 'var(--text-primary)',
              fontFamily: 'var(--font-body)', fontWeight: selected === i ? '500' : '400',
            }}>
              {option}
            </span>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          onClick={() => {
            if (current > 0) {
              setCurrent(prev => prev - 1)
              setAnswers(prev => prev.slice(0, -1))
              setSelected(answers[current - 1] ?? null)
            }
          }}
          disabled={current === 0}
          style={{
            background: 'none', border: 'none', cursor: current === 0 ? 'not-allowed' : 'pointer',
            color: current === 0 ? 'var(--text-muted)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-body)', fontSize: '14px',
          }}>
          {'<'} Previous
        </button>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => {
              const updatedAnswers = [...answers, -1]
              if (current < questions.length - 1) {
                setAnswers(updatedAnswers)
                setSelected(null)
                setCurrent(prev => prev + 1)
              }
            }}
            disabled={current === questions.length - 1}
            style={{
              padding: '10px 18px', borderRadius: 'var(--radius-btn)',
              border: '1px solid var(--border)', background: 'transparent',
              fontFamily: 'var(--font-body)', fontSize: '14px',
              cursor: current === questions.length - 1 ? 'not-allowed' : 'pointer',
              color: 'var(--text-secondary)',
            }}>
            Skip
          </button>

          <button
            onClick={handleNext}
            disabled={selected === null || loading}
            style={{
              padding: '10px 20px', borderRadius: 'var(--radius-btn)',
              border: 'none',
              background: selected === null || loading ? 'var(--border)' : 'var(--accent)',
              color: '#fff', fontFamily: 'var(--font-body)',
              fontSize: '14px', fontWeight: '600',
              cursor: selected === null || loading ? 'not-allowed' : 'pointer',
            }}>
            {loading ? 'Evaluating...' : current === questions.length - 1 ? 'Finish >' : 'Next >'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DiagnosticMCQ