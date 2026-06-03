import { useState, useRef, useEffect } from 'react'
import { ArrowUp, Brain, CheckCircle2, GraduationCap, MessageCircle, Sparkles } from 'lucide-react'
import { sendChat } from '../api'

function Tutor({ subject, initialTopic = null }) {
  const [activeTopic, setActiveTopic] = useState(initialTopic || subject.gaps?.[0] || null)
  const [messages, setMessages] = useState(activeTopic ? [{
    role: 'assistant',
    content: `Let's work on **${activeTopic.topic}**. ${activeTopic.description} - To get started, what do you already know about this topic?`
  }] : [])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef()
  const [syncedTopic, setSyncedTopic] = useState(initialTopic)

  if (initialTopic && !syncedTopic) {
    setSyncedTopic(initialTopic)
    setActiveTopic(initialTopic)
  }

  const handleSetTopic = (gap) => {
    setActiveTopic(gap)
    setMessages([{
      role: 'assistant',
      content: `Let's work on **${gap.topic}**. ${gap.description} - To get started, what do you already know about this topic?`
    }])
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage = { role: 'user', content: input }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInput('')
    setLoading(true)

    try {
      const history = updatedMessages.slice(0, -1).map(m => ({
        role: m.role,
        content: m.content,
      }))

      const res = await sendChat(
        activeTopic.topic,
        activeTopic.description,
        history,
        input
      )

      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const gaps = subject.gaps || []
  const activeLevelClass = activeTopic?.level?.toLowerCase() || 'moderate'

  return (
    <div className="tutor-workspace">
      <aside className="tutor-topic-rail">
        <div className="tutor-coach-card">
          <div className="coach-avatar">
            <GraduationCap size={26} />
          </div>
          <div>
            <span>Your AI tutor</span>
            <strong>Personal study coach</strong>
            <p>{subject.title}</p>
          </div>
        </div>

        <div className="topic-rail-heading">
          <span>Focus topics</span>
          <strong>{gaps.length}</strong>
        </div>

        {gaps.map((gap, i) => {
          const isActive = activeTopic?.topic === gap.topic
          const levelClass = gap.level?.toLowerCase() || 'moderate'
          return (
            <button
              key={i}
              onClick={() => handleSetTopic(gap)}
              className={`topic-pill ${isActive ? 'active' : ''}`}
              type="button"
            >
              <div>
                <strong>{gap.topic}</strong>
                <span>{gap.description}</span>
              </div>
              <em className={levelClass}>{gap.level}</em>
            </button>
          )
        })}
      </aside>

      <section className="tutor-chat-shell">
        {activeTopic && (
          <div className="tutor-context-bar">
            <div className="context-icon">
              <Brain size={22} />
            </div>
            <div className="context-copy">
              <span>Now coaching</span>
              <h2>{activeTopic.topic}</h2>
              <p>Socratic mode - guided questions, personal feedback, no answer dumping.</p>
            </div>
            <div className={`context-level ${activeLevelClass}`}>
              <Sparkles size={15} />
              {activeTopic.level}
            </div>
          </div>
        )}

        <div className="tutor-message-list">
          {messages.map((msg, i) => (
            <div key={i} className={`message-row ${msg.role}`}>
              {msg.role === 'assistant' && (
                <div className="message-avatar">
                  <MessageCircle size={16} />
                </div>
              )}
              <div className="message-bubble">
                <p>{msg.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message-row assistant">
              <div className="message-avatar">
                <MessageCircle size={16} />
              </div>
              <div className="message-bubble thinking">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="tutor-composer">
          <div className="composer-hint">
            <CheckCircle2 size={15} />
            Answer in your own words. The tutor will adapt from there.
          </div>
          <div className="composer-row">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Type your answer or question..."
              rows={2}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              type="button"
              aria-label="Send message"
            >
              <ArrowUp size={20} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Tutor
