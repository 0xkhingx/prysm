import { useState } from 'react'
import Analysis from './analysis'
import Tutor from './tutor'
import Quiz from './quiz'
import Notes from './notes'

function Subject({ subject, initialTab = 'analysis', onTabChange, onBack, onRetake }) {
  const [activeTab, setActiveTab] = useState(initialTab)
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [syncedTab, setSyncedTab] = useState(initialTab)

  if (initialTab !== syncedTab) {
    setSyncedTab(initialTab)
    setActiveTab(initialTab)
  }

  const selectTab = (tab, topic = null) => {
    if (topic) setSelectedTopic(topic)
    setActiveTab(tab)
    onTabChange?.(tab)
  }

  const tabs = [
    { id: 'analysis', label: 'Analysis' },
    { id: 'tutor', label: 'Tutor' },
    { id: 'quiz', label: 'Quiz' },
    { id: 'notes', label: 'Notes' },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <button
          onClick={onBack}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', fontSize: '13px',
            fontFamily: 'var(--font-body)', marginBottom: '0.75rem',
            padding: 0, display: 'flex', alignItems: 'center', gap: '4px',
          }}>
          {'<'} Back
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{
              fontFamily: 'var(--font-heading)', fontSize: '28px',
              fontWeight: '700', color: 'var(--text-primary)',
            }}>
              {subject.title}
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              {subject.topicCount ?? 0} topics - Created {subject.date}
            </p>
          </div>
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {subject.mastery}% mastery
            </div>
            <div style={{ width: '160px', height: '6px', background: 'var(--border)', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${subject.mastery}%`, background: 'var(--accent)', borderRadius: '99px' }} />
            </div>
            <button
              onClick={onRetake}
              style={{
                padding: '6px 14px', borderRadius: 'var(--radius-btn)',
                border: '1px solid var(--accent)', background: 'transparent',
                color: 'var(--accent)', fontFamily: 'var(--font-body)',
                fontSize: '12px', fontWeight: '600', cursor: 'pointer',
              }}>
              Retake diagnostic
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: '6px',
        marginBottom: '1.5rem',
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => selectTab(tab.id)}
            style={{
              padding: '8px 18px', border: 'none', borderRadius: 'var(--radius-badge)',
              cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '14px',
              fontWeight: activeTab === tab.id ? '600' : '500',
              background: activeTab === tab.id ? 'var(--accent)' : 'var(--bg-card)',
              color: activeTab === tab.id ? '#fff' : 'var(--text-secondary)',
              boxShadow: activeTab === tab.id ? 'none' : 'var(--shadow-card)',
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'analysis' && <Analysis subject={subject} onStudy={(gap) => selectTab('tutor', gap)} onQuiz={(gap) => selectTab('quiz', gap)} />}
      {activeTab === 'tutor' && <Tutor subject={subject} initialTopic={selectedTopic} />}
      {activeTab === 'quiz' && <Quiz subject={subject} initialTopic={selectedTopic} />}
      {activeTab === 'notes' && <Notes subject={subject} />}
    </div>
  )
}

export default Subject
