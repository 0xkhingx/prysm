import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/sidebar'
import Home from './pages/home'
import Subject from './pages/subject'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import Settings from './pages/settings'
import Help from './pages/help'
import Modal from './components/modal'
import DiagnosticMCQ from './components/diagnosticMCQ'

function DashboardLayout() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [subjectTab, setSubjectTab] = useState('analysis')
  const [currentSubject, setCurrentSubject] = useState(null)
  const [retaking, setRetaking] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('prysm_theme') === 'dark')
  const [subjects, setSubjects] = useState(() => {
    try {
      const saved = localStorage.getItem('prysm_subjects')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })

  const handleNavigate = (page) => {
    if (page === 'logout') {
      localStorage.clear()
      window.location.href = '/'
      return
    }
    if (page === 'dashboard' || page === 'home' || page === 'subject' || page === 'settings' || page === 'help') {
      setCurrentPage(page)
    } else if (page === 'analysis' || page === 'tutor' || page === 'quiz') {
      const subject = currentSubject || [...subjects].sort((a, b) => b.id - a.id)[0]
      if (subject) {
        setCurrentSubject(subject)
        setSubjectTab(page)
        setCurrentPage('subject')
      } else {
        setCurrentPage('home')
      }
    } else {
      setCurrentPage('home')
    }
  }

  const handleRetakeDone = (result) => {
    const updated = subjects.map(s =>
      s.id === currentSubject.id
        ? {
            ...s,
            mastery: result.percentage,
            diagnosticResult: result,
            history: [
              ...(s.history || []),
              { date: new Date().toLocaleDateString(), mastery: result.percentage }
            ]
          }
        : s
    )
    setSubjects(updated)
    localStorage.setItem('prysm_subjects', JSON.stringify(updated))
    setCurrentSubject(updated.find(s => s.id === currentSubject.id))
    setRetaking(false)
  }

  useEffect(() => {
    localStorage.setItem('prysm_theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  return (
    <div data-theme={darkMode ? 'dark' : 'light'} style={{ minHeight: '100vh' }}>
      <Sidebar currentPage={currentPage === 'subject' ? subjectTab : currentPage} onNavigate={handleNavigate} />
      <main className="app-main">
        {currentPage === 'dashboard' && (
          <Dashboard
            subjects={subjects}
            onOpenSubject={(subject) => {
              setCurrentSubject(subject)
              setSubjectTab('analysis')
              setCurrentPage('subject')
            }}
          />
        )}
        {currentPage === 'home' && (
          <Home
            subjects={subjects}
            setSubjects={setSubjects}
            onOpenSubject={(subject) => {
              setCurrentSubject(subject)
              setSubjectTab('analysis')
              setCurrentPage('subject')
            }}
          />
        )}
        {currentPage === 'settings' && (
          <Settings subjects={subjects} darkMode={darkMode} onDarkModeChange={setDarkMode} />
        )}
        {currentPage === 'help' && (
          <Help />
        )}
        {currentPage === 'subject' && currentSubject && (
          <>
            <Subject
              subject={currentSubject}
              initialTab={subjectTab}
              onTabChange={setSubjectTab}
              onBack={() => setCurrentPage('home')}
              onRetake={() => setRetaking(true)}
            />
            {retaking && (
              <Modal onClose={() => setRetaking(false)}>
                <div style={{ marginBottom: '1rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: '700' }}>
                    Retake Diagnostic
                  </h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Same questions, fresh attempt. Let's see how much you've improved.
                  </p>
                </div>
                <DiagnosticMCQ
                  questions={currentSubject.diagnosticQuestions || []}
                  subjectName={currentSubject.title}
                  onComplete={handleRetakeDone}
                />
              </Modal>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<DashboardLayout />} />
    </Routes>
  )
}

export default App
