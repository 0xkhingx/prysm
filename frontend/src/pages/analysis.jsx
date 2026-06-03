import { ArrowRight, BarChart3, BookOpen, CheckCircle2, CircleAlert, Target } from 'lucide-react'

function Analysis({ subject, onStudy, onQuiz }) {
  const gaps = subject.gaps || []

  const weakCount = gaps.filter(g => g.level === 'Weak').length
  const moderateCount = gaps.filter(g => g.level === 'Moderate').length
  const strongCount = gaps.filter(g => g.level === 'Strong').length
  const total = gaps.length || 1
  const focusTopic = gaps.find(g => g.level === 'Weak') || gaps.find(g => g.level === 'Moderate') || gaps[0]

  const levelClass = (level) => level?.toLowerCase() || 'moderate'
  const mastery = subject.mastery || 0

  return (
    <div className="analysis-page">
      <section className="analysis-overview">
        <div className="analysis-score-card">
          <div className="analysis-score-top">
            <div>
              <span>Diagnostic score</span>
              <strong>{mastery}%</strong>
            </div>
            <div className="analysis-score-icon">
              <BarChart3 size={22} />
            </div>
          </div>
          <div className="analysis-score-track">
            <div style={{ width: `${mastery}%` }} />
          </div>
          <p>{gaps.length} topic signals from your latest diagnostic.</p>
        </div>

        <div className="analysis-balance-card">
          <div className="analysis-card-header">
            <div>
              <h3>Knowledge balance</h3>
              <p>Where your understanding currently sits</p>
            </div>
            <Target size={18} />
          </div>

          <div className="balance-bars">
            <div>
              <span>Weak</span>
              <strong>{weakCount}</strong>
              <div className="mini-track weak"><i style={{ width: `${(weakCount / total) * 100}%` }} /></div>
            </div>
            <div>
              <span>Moderate</span>
              <strong>{moderateCount}</strong>
              <div className="mini-track moderate"><i style={{ width: `${(moderateCount / total) * 100}%` }} /></div>
            </div>
            <div>
              <span>Strong</span>
              <strong>{strongCount}</strong>
              <div className="mini-track strong"><i style={{ width: `${(strongCount / total) * 100}%` }} /></div>
            </div>
          </div>
        </div>

        <div className="analysis-focus-card">
          <div className="analysis-card-header">
            <div>
              <h3>Suggested focus</h3>
              <p>Best next move</p>
            </div>
            <CircleAlert size={18} />
          </div>
          {focusTopic ? (
            <>
              <strong>{focusTopic.topic}</strong>
              <span className={`analysis-badge ${levelClass(focusTopic.level)}`}>{focusTopic.level}</span>
              <p>{focusTopic.description}</p>
            </>
          ) : (
            <p>No topic analysis yet. Add material and complete a diagnostic to see your focus map.</p>
          )}
        </div>
      </section>

      <section className="analysis-topic-panel">
        <div className="analysis-panel-title">
          <div>
            <h3>Topic breakdown</h3>
            <p>Review each area, then move into tutor or quiz practice.</p>
          </div>
          <BookOpen size={19} />
        </div>

        <div className="analysis-topic-list">
          {gaps.map((gap, i) => (
            <article key={i} className="analysis-topic-row">
              <div className="topic-status-dot">
                <CheckCircle2 size={17} />
              </div>
              <div className="analysis-topic-copy">
                <div>
                  <h4>{gap.topic}</h4>
                  <span className={`analysis-badge ${levelClass(gap.level)}`}>{gap.level}</span>
                </div>
                <p>{gap.description}</p>
              </div>
              <div className="analysis-actions">
                <button type="button" className="primary" onClick={() => onStudy(gap)}>
                  Study
                  <ArrowRight size={15} />
                </button>
                <button type="button" onClick={() => onQuiz(gap)}>
                  Quiz
                  <ArrowRight size={15} />
                </button>
              </div>
            </article>
          ))}

          {gaps.length === 0 && (
            <div className="analysis-empty">
              <BookOpen size={24} />
              <strong>No analysis yet</strong>
              <p>Complete a diagnostic and your topic breakdown will appear here.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Analysis
