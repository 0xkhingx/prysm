import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { summariseText } from '../api'

function Notes({ subject }) {
  const gaps = subject.gaps || []
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState('raw')

  const handleSummarise = async () => {
    if (summary) { setView('summary'); return }
    if (!subject.extractedText) {
      setView('raw')
      return
    }
    setView('summary')
    setLoading(true)
    try {
      const res = await summariseText(subject.extractedText || '')
      setSummary(res.data.summary)
      setView('summary')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>

      {/* Main content */}
      <div style={{ flex: 1 }}>

        {/* View toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setView('raw')}
              style={{
                padding: '7px 16px', borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border)',
                background: view === 'raw' ? 'var(--accent)' : 'transparent',
                color: view === 'raw' ? '#fff' : 'var(--text-secondary)',
                fontFamily: 'var(--font-body)', fontSize: '13px',
                fontWeight: '500', cursor: 'pointer',
              }}>
              Raw material
            </button>
            <button
              onClick={handleSummarise}
              style={{
                padding: '7px 16px', borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--border)',
                background: view === 'summary' ? 'var(--accent)' : 'transparent',
                color: view === 'summary' ? '#fff' : 'var(--text-secondary)',
                fontFamily: 'var(--font-body)', fontSize: '13px',
                fontWeight: '500', cursor: 'pointer',
              }}>
              {loading ? 'Summarising...' : 'AI Summary'}
            </button>
          </div>
        </div>

        {/* Content card */}
        <div style={{
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--shadow-card)',
          padding: '2rem',
        }}>
          <h2 style={{
            fontFamily: 'var(--font-heading)', fontSize: '20px',
            fontWeight: '700', marginBottom: '1.5rem', color: 'var(--text-primary)',
          }}>
            {view === 'summary' ? 'AI Summary' : subject.title}
          </h2>

          {view === 'raw' ? (
            <div style={{
              fontSize: '14px', lineHeight: '1.8',
              color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
              whiteSpace: 'pre-wrap', letterSpacing: '0.01em',
            }}>
              {subject.extractedText || 'No content available.'}
            </div>
          ) : loading ? (
            <div className="loading-state compact">
              <Loader2 size={32} className="loading-spinner" />
              <div className="loading-title">Generating your summary...</div>
              <div className="loading-caption">Reading the material and shaping clean notes.</div>
            </div>
          ) : (
            <div style={{
              fontSize: '14px', lineHeight: '1.9',
              color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
              whiteSpace: 'pre-wrap', letterSpacing: '0.01em',
            }}>
              {summary}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <div style={{ width: '240px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>

        <div style={{
          background: 'var(--bg-card)', borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--shadow-card)', padding: '1.25rem',
        }}>
          <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
            Subject info
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Topics found</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{gaps.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Mastery</span>
              <span style={{ fontWeight: '600', color: 'var(--accent)' }}>{subject.mastery ?? 0}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Created</span>
              <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{subject.date}</span>
            </div>
          </div>
        </div>

        <div style={{
          background: 'var(--bg-card)', borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--shadow-card)', padding: '1.25rem',
        }}>
          <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
            Topics
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {gaps.map((gap, i) => {
              const levelColor = gap.level === 'Weak' ? 'var(--weak-text)' : gap.level === 'Moderate' ? 'var(--moderate-text)' : 'var(--strong-text)'
              const levelBg = gap.level === 'Weak' ? 'var(--weak-bg)' : gap.level === 'Moderate' ? 'var(--moderate-bg)' : 'var(--strong-bg)'
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-primary)', flex: 1, marginRight: '8px' }}>
                    {gap.topic}
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: 'var(--radius-badge)', background: levelBg, color: levelColor, whiteSpace: 'nowrap' }}>
                    {gap.level}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {subject.diagnosticResult && (
          <div style={{
            background: 'var(--accent-tint)', borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-card)', padding: '1.25rem',
          }}>
            <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>
              Diagnostic result
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'var(--font-heading)', color: 'var(--accent)', marginBottom: '4px' }}>
              {subject.diagnosticResult.percentage}%
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {subject.diagnosticResult.score} of {subject.diagnosticResult.total} correct - {subject.diagnosticResult.mastery} overall
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Notes
