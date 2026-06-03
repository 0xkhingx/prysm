import { BookOpen, X } from 'lucide-react'

function SubjectCard({ subject, onClick, onDelete }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-card)',
        boxShadow: 'var(--shadow-card)',
        borderRadius: 'var(--radius-card)',
        padding: '1.25rem',
        cursor: 'pointer',
        position: 'relative',
        transition: 'box-shadow 0.2s, transform 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'var(--shadow-card)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <button
        onClick={e => { e.stopPropagation(); onDelete?.() }}
        style={{
          position: 'absolute', top: '8px', right: '8px',
          width: '28px', height: '28px', borderRadius: '50%',
          border: 'none', background: 'transparent',
          cursor: 'pointer', display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: 'var(--text-muted)',
          opacity: 0, transition: 'opacity 0.15s, background 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.background = 'var(--weak-bg)'; e.currentTarget.style.color = 'var(--weak-text)' }}
        onMouseLeave={e => { e.currentTarget.style.opacity = '0'; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)' }}
      >
        <X size={14} />
      </button>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div style={{
          width: '40px', height: '40px',
          background: 'var(--accent-tint)',
          borderRadius: '10px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--accent)',
        }}>
          <BookOpen size={20} />
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--accent)', fontFamily: 'var(--font-heading)' }}>
            {subject.mastery ?? 0}%
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>mastery</div>
        </div>
      </div>

      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px', lineHeight: '1.3' }}>
        {subject.title}
      </div>
      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '0.75rem', lineHeight: '1.4' }}>
        {subject.topicCount ?? 0} topics - {subject.date}
      </div>

      <div style={{ height: '4px', background: 'var(--border)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${subject.mastery ?? 0}%`,
          background: 'var(--accent)',
          borderRadius: '99px',
        }} />
      </div>
    </div>
  )
}

export default SubjectCard