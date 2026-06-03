import { useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MoreVertical,
  Search,
  Sparkles,
  TrendingUp,
  UserRound,
} from 'lucide-react'

function DonutChart({ weak, moderate, strong }) {
  const total = weak + moderate + strong
  const strongPercent = total ? Math.round((strong / total) * 100) : 0

  return (
    <div className="attendance-ring" style={{ '--ring-value': `${strongPercent}%` }}>
      <div>
        <strong>{strongPercent}%</strong>
        <span>strong</span>
      </div>
    </div>
  )
}

function Dashboard({ subjects, onOpenSubject }) {
  const [searchQuery, setSearchQuery] = useState('')
  const totalSubjects = subjects.length
  const avgMastery = totalSubjects > 0
    ? Math.round(subjects.reduce((sum, s) => sum + (s.mastery || 0), 0) / totalSubjects)
    : 0
  const totalTopics = subjects.reduce((sum, s) => sum + (s.topicCount || 0), 0)

  let weakCount = 0
  let moderateCount = 0
  let strongCount = 0
  subjects.forEach(s => (s.gaps || []).forEach(g => {
    if (g.level === 'Weak') weakCount++
    else if (g.level === 'Moderate') moderateCount++
    else strongCount++
  }))

  const weakTopics = subjects.flatMap(s =>
    (s.gaps || []).filter(g => g.level === 'Weak').map(g => ({ ...g, subject: s }))
  )
  const recentSubjects = [...subjects].sort((a, b) => b.id - a.id).slice(0, 4)
  const featuredSubject = recentSubjects[0]
  const displayName = featuredSubject?.title ? `${featuredSubject.title} learner` : 'Prysm learner'

  const filteredSubjects = searchQuery
    ? subjects.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : subjects
  const performanceSubjects = filteredSubjects.length ? filteredSubjects.slice(0, 5) : [
    { id: 'empty-1', title: 'Add a subject', mastery: 0, topicCount: 0 },
    { id: 'empty-2', title: 'Run diagnostic', mastery: 0, topicCount: 0 },
    { id: 'empty-3', title: 'Review gaps', mastery: 0, topicCount: 0 },
  ]

  const agendaItems = weakTopics.length ? weakTopics.slice(0, 5) : recentSubjects.map(subject => ({
    topic: 'Review diagnostic results',
    level: 'Moderate',
    subject,
  }))

  const strongestSubject = subjects.length
    ? [...subjects].sort((a, b) => (b.mastery || 0) - (a.mastery || 0))[0]
    : null

  return (
    <div className="school-dashboard">
      <section className="dashboard-main">
        <div className="dashboard-topline">
          <div>
            <p className="eyebrow">UNI - 2456826</p>
            <h1>Study snapshot</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" type="button" aria-label="Schedule" onClick={() => alert('Schedule view coming soon')}>
              <CalendarDays size={18} />
            </button>
            <button className="icon-button" type="button" aria-label="Notifications" onClick={() => alert('No new notifications')}>
              <Bell size={18} />
            </button>
          </div>
        </div>

        <div className="student-summary">
          <div className="student-avatar">
            <UserRound size={30} />
          </div>
          <div className="student-identity">
            <h2>{displayName}</h2>
            <div className="identity-grid">
              <span><b>ID</b> UNI-{featuredSubject?.id || '2456826'}</span>
              <span><b>Focus</b> {featuredSubject?.title || 'No subject yet'}</span>
              <span><b>Topics</b> {totalTopics}</span>
            </div>
          </div>
          <button className="edit-pill" type="button" aria-label="Edit profile">
            <Sparkles size={16} />
          </button>
        </div>

        <div className="metric-strip">
          <div className="metric-card">
            <BookOpen size={18} />
            <strong>{totalSubjects}</strong>
            <span>Total subjects</span>
          </div>
          <div className="metric-card">
            <TrendingUp size={18} />
            <strong>{avgMastery}%</strong>
            <span>Average mastery</span>
          </div>
          <div className="metric-card">
            <AlertTriangle size={18} />
            <strong>{weakCount}</strong>
            <span>Weak topics</span>
          </div>
        </div>

        <section className="panel performance-panel">
          <div className="panel-header">
            <div>
              <h3>Academic performance</h3>
              <p>Mastery by subject</p>
            </div>
            <button className="soft-select" type="button" onClick={() => alert('Filter options coming soon')}>All</button>
          </div>

          <div className="performance-chart">
            {performanceSubjects.map((subject, index) => {
              const value = subject.mastery || 0
              return (
                <button
                  key={subject.id}
                  className="performance-column"
                  type="button"
                  onClick={() => subjects.length && onOpenSubject(subject)}
                  style={{ '--bar-height': `${Math.max(value, 12)}%`, '--bar-delay': `${index * 40}ms` }}
                >
                  <span>{subject.title}</span>
                  <strong>{value}%</strong>
                  <div className="chart-bar">
                    <div />
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <div className="lower-grid">
          <section className="panel parent-panel">
            <div className="panel-header compact">
              <h3>Guided next steps</h3>
              <MoreVertical size={16} />
            </div>
            <div className="mentor-list">
              <button className="mentor-row" type="button" onClick={() => featuredSubject && onOpenSubject(featuredSubject)}>
                <div className="mentor-avatar warm"><BookOpen size={18} /></div>
                <div>
                  <strong>{featuredSubject?.title || 'Create your first subject'}</strong>
                  <span>{featuredSubject ? 'Continue notebook' : 'Start with a notebook'}</span>
                </div>
              </button>
              <button className="mentor-row" type="button" onClick={() => strongestSubject && onOpenSubject(strongestSubject)}>
                <div className="mentor-avatar cool"><BarChart3 size={18} /></div>
                <div>
                  <strong>{strongestSubject?.title || 'Run a diagnostic'}</strong>
                  <span>{strongestSubject ? 'Strongest area' : 'Find your baseline'}</span>
                </div>
              </button>
            </div>
          </section>

          <section className="panel attendance-panel">
            <div className="panel-header compact">
              <h3>Topic summary</h3>
              <MoreVertical size={16} />
            </div>
            <div className="attendance-body">
              <DonutChart weak={weakCount} moderate={moderateCount} strong={strongCount} />
              <div className="legend-list">
                <span><i className="dot strong" />Strong {strongCount}</span>
                <span><i className="dot moderate" />Moderate {moderateCount}</span>
                <span><i className="dot weak" />Weak {weakCount}</span>
              </div>
            </div>
          </section>
        </div>
      </section>

      <aside className="dashboard-side">
        <div className="search-shell">
          <Search size={17} />
          <input placeholder="Search here..." aria-label="Search dashboard" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>

        <section className="panel side-panel">
          <div className="panel-header">
            <div>
              <h3>Grades and assignments</h3>
              <p>Current notebook status</p>
            </div>
            <CalendarDays size={17} />
          </div>

          <div className="grade-table">
            {performanceSubjects.slice(0, 4).map(subject => (
              <button
                key={subject.id}
                type="button"
                onClick={() => subjects.length && onOpenSubject(subject)}
                className="grade-row"
              >
                <span>{subject.title}</span>
                <strong>{subject.mastery || 0}%</strong>
                <em className={(subject.mastery || 0) >= avgMastery ? 'improved' : 'stable'}>
                  {(subject.mastery || 0) >= avgMastery ? 'Improved' : 'Stable'}
                </em>
                <MoreVertical size={15} />
              </button>
            ))}
          </div>
        </section>

        <section className="panel side-panel">
          <div className="task-list">
            {(agendaItems.length ? agendaItems : [{ topic: 'Add material', subject: { title: 'Notebook setup' } }]).slice(0, 4).map((item, index) => (
              <button
                key={`${item.topic}-${index}`}
                type="button"
                className="task-row"
                onClick={() => item.subject?.id && onOpenSubject(item.subject)}
              >
                <div>
                  <span>{item.subject?.title || 'Subject'}</span>
                  <strong>{item.topic}</strong>
                </div>
                <em className={item.level === 'Weak' ? 'pending' : 'completed'}>
                  {item.level === 'Weak' ? 'Pending' : 'Ready'}
                </em>
                <MoreVertical size={15} />
              </button>
            ))}
          </div>
        </section>

        <section className="panel notice-panel">
          <div className="panel-header compact">
            <h3>Recent notice</h3>
            <Clock3 size={16} />
          </div>
          <div className="notice-card">
            <div className="notice-author">
              <div className="mentor-avatar neutral"><CheckCircle2 size={17} /></div>
              <div>
                <strong>Prysm Coach</strong>
                <span>Learning tracker</span>
              </div>
            </div>
            <p>
              {weakCount > 0
                ? `You have ${weakCount} weak topic${weakCount === 1 ? '' : 's'} ready for focused practice.`
                : 'Your current weak-topic queue is clear. Keep building momentum.'}
            </p>
          </div>
        </section>
      </aside>
    </div>
  )
}

export default Dashboard
