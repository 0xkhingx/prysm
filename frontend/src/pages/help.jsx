import { useMemo, useState } from 'react'
import { BookOpen, Bot, ChevronRight, CircleHelp, FileText, LifeBuoy, MessageCircle, Search } from 'lucide-react'

const helpItems = [
  {
    icon: BookOpen,
    title: 'Create a notebook',
    text: 'Add a subject, upload material or enter a topic, then complete the diagnostic to build your study map.',
  },
  {
    icon: Bot,
    title: 'Use the AI tutor',
    text: 'Open a weak or moderate topic and answer the tutor in your own words so it can guide the next question.',
  },
  {
    icon: FileText,
    title: 'Generate notes',
    text: 'Use the Notes tab inside a subject to turn extracted study material into a concise review sheet.',
  },
]

const faqs = [
  {
    question: 'Why do I need a diagnostic?',
    answer: 'The diagnostic gives Prysm enough signal to classify topics as weak, moderate, or strong.',
  },
  {
    question: 'Where is my study data stored?',
    answer: 'Subjects are stored locally in this browser unless you add a backend persistence layer later.',
  },
  {
    question: 'Why does upload or tutor sometimes fail?',
    answer: 'Those features need the Flask backend running at 127.0.0.1:5000 and a valid backend AI key.',
  },
]

function Help() {
  const [query, setQuery] = useState('')
  const [selectedGuide, setSelectedGuide] = useState(helpItems[0].title)

  const filteredHelp = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return helpItems
    return helpItems.filter(item =>
      `${item.title} ${item.text}`.toLowerCase().includes(needle)
    )
  }, [query])

  const selected = helpItems.find(item => item.title === selectedGuide) || helpItems[0]
  const SelectedIcon = selected.icon

  return (
    <div className="help-page">
      <header className="utility-header">
        <div>
          <span>Support</span>
          <h1>Help Center</h1>
          <p>Quick answers for getting notebooks, diagnostics, tutor sessions, and notes working smoothly.</p>
        </div>
        <div className="utility-header-icon">
          <LifeBuoy size={24} />
        </div>
      </header>

      <div className="help-search">
        <Search size={18} />
        <input
          placeholder="Search help topics..."
          aria-label="Search help topics"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      <section className="help-grid">
        {filteredHelp.map(item => {
          const Icon = item.icon
          return (
            <article key={item.title} className="help-card">
              <div className="help-card-icon">
                <Icon size={20} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <button type="button" onClick={() => setSelectedGuide(item.title)}>
                Read guide
                <ChevronRight size={16} />
              </button>
            </article>
          )
        })}
        {filteredHelp.length === 0 && (
          <div className="help-empty">
            <CircleHelp size={24} />
            <strong>No help topic found</strong>
            <p>Try searching for tutor, notes, backend, or diagnostic.</p>
          </div>
        )}
      </section>

      <section className="help-lower-grid">
        <div className="faq-panel">
          <div className="settings-panel-title">
            <CircleHelp size={18} />
            <div>
              <h3>Common questions</h3>
              <p>Short answers for the current build.</p>
            </div>
          </div>
          <div className="faq-list">
            {faqs.map(item => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>

        <aside className="support-panel">
          <div className="support-avatar">
            <MessageCircle size={24} />
          </div>
          <h3>Need a clean run?</h3>
          <p>Start the Flask backend first, then run the Vite frontend. Keep both terminals open while using AI features.</p>
          <div className="command-card">
            <span>Backend</span>
            <code>python app.py</code>
          </div>
          <div className="command-card">
            <span>Frontend</span>
            <code>npm run dev</code>
          </div>
        </aside>
      </section>

      <section className="guide-panel">
        <div className="settings-panel-title">
          <SelectedIcon size={18} />
          <div>
            <h3>{selected.title}</h3>
            <p>{selected.text}</p>
          </div>
        </div>
        <div className="guide-steps">
          <span>1. Open the relevant subject from Notebooks.</span>
          <span>2. Use the tab that matches your task: Analysis, Tutor, Quiz, or Notes.</span>
          <span>3. Keep the backend running for AI-powered actions.</span>
        </div>
      </section>
    </div>
  )
}

export default Help
