import { useState, useEffect, useRef } from 'react'
import { BookOpen, Loader2, Search } from 'lucide-react'
import SubjectCard from '../components/subjectcard'
import Modal from '../components/modal'
import DiagnosticMCQ from '../components/diagnosticMCQ'
import { parseFile, parseText, analyseGaps, generateDiagnostic } from '../api'

function Home({ subjects, setSubjects, onOpenSubject }) {
  const [showModal, setShowModal] = useState(false)
  const [modalStage, setModalStage] = useState('input')
  const [subjectName, setSubjectName] = useState('')
  const [activeTab, setActiveTab] = useState('upload')
  const [topicInput, setTopicInput] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [diagnosticQuestions, setDiagnosticQuestions] = useState([])
  const [extractedText, setExtractedText] = useState('')
  const [pendingGaps, setPendingGaps] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const fileRef = useRef()

  const handleNewSubject = () => setShowModal(true)

  const handleCloseModal = () => {
    setShowModal(false)
    setModalStage('input')
    setSubjectName('')
    setTopicInput('')
    setSelectedFile(null)
    setDiagnosticQuestions([])
    setExtractedText('')
    setPendingGaps([])
  }

  const handleSubmit = async () => {
    if (!subjectName.trim()) return alert('Please enter a subject name')
    if (activeTab === 'upload' && !selectedFile) return alert('Please select a file')
    if (activeTab === 'topic' && !topicInput.trim()) return alert('Please enter a topic')

    setLoadingMsg(activeTab === 'upload' ? 'Extracting content from your file...' : 'Preparing topic content...')
    setModalStage('loading')

    try {
      let text = ''

      if (activeTab === 'upload') {
        setLoadingMsg('Extracting content from your file...')
        const res = await parseFile(selectedFile)
        text = res.data.text
      } else {
        setLoadingMsg('Preparing topic content...')
        const res = await parseText(topicInput)
        text = res.data.text
      }

      setExtractedText(text)
      setLoadingMsg('Analysing knowledge gaps...')
      const analysisRes = await analyseGaps(text)
      setPendingGaps(analysisRes.data.gaps)

      setLoadingMsg('Generating diagnostic questions...')
      const diagRes = await generateDiagnostic(text, topicInput)
      setDiagnosticQuestions(diagRes.data.questions)
      setModalStage('diagnostic')

    } catch (err) {
      console.error(err)
      alert('Something went wrong. Make sure your Flask server is running.')
      setModalStage('input')
    }
  }

  useEffect(() => {
    localStorage.setItem('prysm_subjects', JSON.stringify(subjects))
  }, [subjects])

  useEffect(() => {
    if (subjects.length === 0) {
      localStorage.removeItem('prysm_subjects')
    }
  }, [subjects])

  const handleDeleteSubject = (id) => {
    setSubjects(prev => prev.filter(s => s.id !== id))
  }

  const filteredSubjects = subjects.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDiagnosticComplete = (result) => {
    const newSubject = {
      id: Date.now(),
      title: subjectName,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      mastery: result.percentage,
      topicCount: pendingGaps.length,
      gaps: pendingGaps,
      extractedText,
      diagnosticResult: result,
      diagnosticQuestions: diagnosticQuestions,
      history: [{ date: new Date().toLocaleDateString(), mastery: result.percentage }],
    }
    setSubjects(prev => [...prev, newSubject])
    handleCloseModal()
    onOpenSubject(newSubject)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: '700', color: 'var(--text-primary)' }}>Welcome back</h1>
        </div>
        <button
          onClick={handleNewSubject}
          style={{
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius-btn)', padding: '10px 18px',
            fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
          }}>
          + New Subject
        </button>
      </div>

      {subjects.length > 0 && (
        <div style={{
          position: 'relative', marginBottom: '1.5rem', maxWidth: '320px',
        }}>
          <Search size={16} style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)', color: 'var(--text-muted)',
            pointerEvents: 'none',
          }} />
          <input
            type="text"
            placeholder="Search subjects..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              width: '100%', padding: '9px 14px 9px 36px',
              borderRadius: 'var(--radius-btn)', border: '1px solid var(--border)',
              fontFamily: 'var(--font-body)', fontSize: '13px', outline: 'none',
              color: 'var(--text-primary)', background: 'var(--bg-card)',
            }}
          />
        </div>
      )}

      {subjects.length === 0 ? (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: 'calc(100vh - 200px)',
        }}>
          <div
            onClick={handleNewSubject}
            style={{
              border: '2px dashed var(--border)', borderRadius: 'var(--radius-card)',
              padding: '3rem 4rem', textAlign: 'center', cursor: 'pointer',
              color: 'var(--text-muted)', fontSize: '14px',
            }}>
            <div style={{ marginBottom: '0.5rem' }}>
              <BookOpen size={40} style={{ color: 'var(--text-muted)' }} />
            </div>
            <div style={{ fontWeight: '700', marginBottom: '4px', fontSize: '17px', color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)' }}>No subjects yet</div>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Click to create your first notebook</div>
          </div>
        </div>
      ) : filteredSubjects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '15px', fontWeight: '500', marginBottom: '4px' }}>No subjects match "{searchQuery}"</div>
          <div style={{ fontSize: '13px' }}>Try a different search term</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {filteredSubjects.map(subject => (
            <SubjectCard key={subject.id} subject={subject} onClick={() => onOpenSubject(subject)} onDelete={() => handleDeleteSubject(subject.id)} />
          ))}
          <div
            onClick={handleNewSubject}
            style={{
              border: '2px dashed var(--border)', borderRadius: 'var(--radius-card)',
              padding: '1.25rem', cursor: 'pointer', display: 'flex',
              flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: '8px', color: 'var(--text-muted)', fontSize: '14px', minHeight: '160px',
            }}>
            <div style={{ fontSize: '24px' }}>+</div>
            <div>Add new subject</div>
          </div>
        </div>
      )}

      {showModal && (
        <Modal onClose={handleCloseModal}>

          {modalStage === 'loading' && (
            <div className="loading-state">
              <Loader2 size={34} className="loading-spinner" />
              <div className="loading-title">
                {loadingMsg}
              </div>
              <div className="loading-caption">This may take a few seconds...</div>
            </div>
          )}

          {modalStage === 'diagnostic' && (
            <DiagnosticMCQ
              questions={diagnosticQuestions}
              subjectName={subjectName}
              onComplete={handleDiagnosticComplete}
            />
          )}

          {modalStage === 'input' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '700' }}>Create new subject</h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Organise your study materials</p>
                </div>
                <button onClick={handleCloseModal} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' }}>X</button>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>Subject name</label>
                <input
                  type="text"
                  placeholder="e.g. Biochemistry, Calculus..."
                  value={subjectName}
                  onChange={e => setSubjectName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-btn)',
                    border: '1px solid var(--border)', fontFamily: 'var(--font-body)',
                    fontSize: '14px', outline: 'none', color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '1.25rem' }}>
                {['upload', 'topic'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      padding: '8px 16px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border)',
                      background: activeTab === tab ? 'var(--accent)' : 'transparent',
                      color: activeTab === tab ? '#fff' : 'var(--text-secondary)',
                      fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: '500', cursor: 'pointer',
                    }}>
                    {tab === 'upload' ? '[PDF] Upload material' : '[Text] Enter topic'}
                  </button>
                ))}
              </div>

              {activeTab === 'upload' ? (
                <div
                  onClick={() => fileRef.current.click()}
                  onDragOver={e => { e.preventDefault(); e.stopPropagation() }}
                  onDrop={e => { e.preventDefault(); e.stopPropagation(); const f = e.dataTransfer.files[0]; if (f) setSelectedFile(f) }}
                  style={{
                    border: '2px dashed var(--border)', borderRadius: 'var(--radius-card)',
                    padding: '2rem', textAlign: 'center', color: 'var(--text-muted)',
                    fontSize: '14px', marginBottom: '1.25rem', cursor: 'pointer',
                  }}>
                  <div style={{ fontSize: '24px', marginBottom: '0.5rem', fontWeight: '700', color: 'var(--text-muted)' }}>[FILE]</div>
                  <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                    {selectedFile ? selectedFile.name : 'Drop your file here'}
                  </div>
                  <div style={{ fontSize: '12px' }}>Supports PDF, JPG, PNG</div>
                  <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setSelectedFile(e.target.files[0])} style={{ display: 'none' }} />
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="e.g. Thermodynamics, Photosynthesis..."
                  value={topicInput}
                  onChange={e => setTopicInput(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-btn)',
                    border: '1px solid var(--border)', fontFamily: 'var(--font-body)',
                    fontSize: '14px', outline: 'none', marginBottom: '1.25rem',
                  }}
                />
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button onClick={handleCloseModal} style={{
                  padding: '10px 18px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border)',
                  background: 'transparent', fontFamily: 'var(--font-body)', fontSize: '14px', cursor: 'pointer', color: 'var(--text-secondary)',
                }}>Cancel</button>
                <button onClick={handleSubmit} style={{
                  padding: '10px 18px', borderRadius: 'var(--radius-btn)', border: 'none',
                  background: 'var(--accent)', color: '#fff', fontFamily: 'var(--font-body)',
                  fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                }}>Submit</button>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}

export default Home
