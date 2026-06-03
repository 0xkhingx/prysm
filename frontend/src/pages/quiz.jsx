import { useState } from 'react'
import { Loader2, Award, BookOpen, Target, Shuffle, PenLine } from 'lucide-react'
import { generateQuiz, generateFlashcards, generateFreewriteQuestions, gradeFreewrite } from '../api'

const QUIZ_TYPES = [
  { id: 'mcq', label: 'MCQ', icon: Target, desc: 'Multiple choice, 8 questions, instant feedback' },
  { id: 'flashcards', label: 'Flashcards', icon: Shuffle, desc: 'Flip cards, test your recall, self-mark' },
  { id: 'freewrite', label: 'Free write', icon: PenLine, desc: 'Open ended questions, type your answer, AI grades it' },
]

function ResultsScreen({ score, total, topic, percentage, onRestart, onPickTopic }) {
  const passed = percentage >= 60
  return (
    <div style={{ maxWidth: '540px', margin: '0 auto', textAlign: 'center', paddingTop: '2rem' }}>
      <div style={{ marginBottom: '1rem' }}>
        {passed ? <Award size={48} style={{ color: 'var(--accent)' }} /> : <BookOpen size={48} style={{ color: 'var(--text-muted)' }} />}
      </div>
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>
        {passed ? 'Well done!' : 'Keep practising'}
      </h2>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        You scored {score} out of {total} on {topic}
      </p>
      <div style={{
        background: 'var(--accent-tint)',
        borderRadius: 'var(--radius-card)', padding: '2rem', marginBottom: '2rem',
      }}>
        <div style={{ fontSize: '48px', fontWeight: '700', fontFamily: 'var(--font-heading)', color: 'var(--accent)' }}>
          {percentage}%
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
        <button
          onClick={onRestart}
          style={{
            padding: '10px 20px', borderRadius: 'var(--radius-btn)',
            border: '1px solid var(--border)', background: 'transparent',
            fontFamily: 'var(--font-body)', fontSize: '14px', cursor: 'pointer', color: 'var(--text-secondary)',
          }}>
          Try again
        </button>
        <button
          onClick={onPickTopic}
          style={{
            padding: '10px 20px', borderRadius: 'var(--radius-btn)',
            border: 'none', background: 'var(--accent)', color: '#fff',
            fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
          }}>
          Pick another topic
        </button>
      </div>
    </div>
  )
}

function MCQMode({ questions, topic, onFinish }) {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState(0)

  if (!questions?.length) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No questions available.</div>
  }

  const q = questions[current]

  const handleSelect = (i) => { if (!revealed) setSelected(i) }

  const handleReveal = () => {
    if (selected === null) return
    setRevealed(true)
    if (selected === q?.correct) setScore(prev => prev + 1)
  }

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent(prev => prev + 1)
      setSelected(null)
      setRevealed(false)
    } else {
      onFinish(score + (selected === q?.correct ? 1 : 0), questions.length)
    }
  }

  const getOptionStyle = (index) => {
    const base = {
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '14px 16px', borderRadius: 'var(--radius-card)',
      boxShadow: 'var(--shadow-card)',
      cursor: revealed ? 'default' : 'pointer',
      textAlign: 'left', width: '100%', transition: 'all 0.15s',
      fontFamily: 'var(--font-body)', fontSize: '14px', lineHeight: '1.5',
    }
    if (!revealed) {
      return {
        ...base,
        border: selected === index ? '1.5px solid var(--accent)' : 'none',
        background: selected === index ? 'var(--accent-tint)' : 'var(--bg-card)',
        color: selected === index ? 'var(--accent)' : 'var(--text-primary)',
      }
    }
    const isCorrect = index === q?.correct
    const isSelected = index === selected
    if (isCorrect) return { ...base, border: '1.5px solid #059669', background: '#D1FAE5', color: '#065F46', boxShadow: 'none' }
    if (isSelected && !isCorrect) return { ...base, border: '1.5px solid #DC2626', background: '#FEE2E2', color: '#991B1B', boxShadow: 'none' }
    return { ...base, border: 'none', background: 'var(--bg-card)', color: 'var(--text-muted)', opacity: 0.6 }
  }

  const progress = (current / questions.length) * 100

  return (
    <div style={{ maxWidth: '620px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          MCQ - {current + 1} of {questions.length}
        </span>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Score: {score}</span>
      </div>
      <div style={{ height: '4px', background: 'var(--border)', borderRadius: '99px', marginBottom: '2rem', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'var(--accent)', borderRadius: '99px', transition: 'width 0.3s' }} />
      </div>
      <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
        {topic}
      </div>
      <div style={{ fontFamily: 'var(--font-question)', fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', lineHeight: '1.5', marginBottom: '1.5rem', letterSpacing: '-0.01em' }}>
        {q?.question ?? ''}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1.5rem' }}>
        {(q?.options ?? []).map((option, i) => (
          <button key={i} onClick={() => handleSelect(i)} style={getOptionStyle(i)}>
            <span style={{
              width: '28px', height: '28px', borderRadius: '50%',
              border: '1px solid currentColor', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '12px', fontWeight: '600', flexShrink: 0,
            }}>
              {revealed && i === q.correct ? 'Y' : revealed && i === selected && i !== q.correct ? 'N' : String.fromCharCode(65 + i)}
            </span>
            {option}
          </button>
        ))}
      </div>
      {revealed && (
        <div style={{
          background: 'var(--accent-tint)', borderRadius: 'var(--radius-card)',
          padding: '1rem 1.25rem', marginBottom: '1.5rem',
          borderLeft: '3px solid var(--accent)',
        }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--accent)', marginBottom: '4px' }}>Explanation</div>
          <div style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6' }}>{q?.explanation ?? ''}</div>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        {!revealed ? (
          <button onClick={handleReveal} disabled={selected === null} style={{
            padding: '10px 20px', borderRadius: 'var(--radius-btn)', border: 'none',
            background: selected === null ? 'var(--border)' : 'var(--accent)',
            color: '#fff', fontFamily: 'var(--font-body)', fontSize: '14px',
            fontWeight: '600', cursor: selected === null ? 'not-allowed' : 'pointer',
          }}>
            Check answer
          </button>
        ) : (
          <button onClick={handleNext} style={{
            padding: '10px 20px', borderRadius: 'var(--radius-btn)', border: 'none',
            background: 'var(--accent)', color: '#fff', fontFamily: 'var(--font-body)',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer',
          }}>
            {current === questions.length - 1 ? 'See results >' : 'Next >'}
          </button>
        )}
      </div>
    </div>
  )
}

function FlashcardsMode({ cards, topic, onFinish }) {
  const [current, setCurrent] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [score, setScore] = useState(0)

  if (!cards?.length) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No flashcards available.</div>
  }

  const card = cards[current]
  const progress = (current / cards.length) * 100

  const handleGotIt = () => {
    setScore(prev => prev + 1)
    if (current < cards.length - 1) {
      setCurrent(prev => prev + 1)
      setFlipped(false)
    } else {
      onFinish(score + 1, cards.length)
    }
  }

  const handleMissed = () => {
    if (current < cards.length - 1) {
      setCurrent(prev => prev + 1)
      setFlipped(false)
    } else {
      onFinish(score, cards.length)
    }
  }

  return (
    <div style={{ maxWidth: '540px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Flashcards - {current + 1} of {cards.length}
        </span>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Score: {score}</span>
      </div>
      <div style={{ height: '4px', background: 'var(--border)', borderRadius: '99px', marginBottom: '1.5rem', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'var(--accent)', borderRadius: '99px', transition: 'width 0.3s' }} />
      </div>
      <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
        {topic}
      </div>

      <div
        onClick={() => setFlipped(!flipped)}
        style={{
          background: 'var(--bg-card)', boxShadow: 'var(--shadow-card)',
          borderRadius: 'var(--radius-card)', padding: '2.5rem 2rem',
          minHeight: '220px', cursor: 'pointer',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center', marginBottom: '1.5rem',
        }}>
        <div style={{
          fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)',
          textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem',
        }}>
          {flipped ? 'Answer' : 'Question'} - tap to flip
        </div>
        <div style={{
          fontFamily: 'var(--font-question)', fontSize: '18px', fontWeight: '600',
          color: 'var(--text-primary)', lineHeight: '1.6', letterSpacing: '-0.01em',
        }}>
          {flipped ? (card?.answer ?? '') : (card?.question ?? '')}
        </div>
      </div>

      {flipped && (
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={handleMissed} style={{
            padding: '10px 24px', borderRadius: 'var(--radius-btn)',
            border: '1px solid #DC2626', background: '#FEE2E2',
            color: '#991B1B', fontFamily: 'var(--font-body)',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer',
          }}>
            Missed it [X]
          </button>
          <button onClick={handleGotIt} style={{
            padding: '10px 24px', borderRadius: 'var(--radius-btn)',
            border: '1px solid #059669', background: '#D1FAE5',
            color: '#065F46', fontFamily: 'var(--font-body)',
            fontSize: '14px', fontWeight: '600', cursor: 'pointer',
          }}>
            Got it [OK]
          </button>
        </div>
      )}

      {!flipped && (
        <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
          Tap the card to reveal the answer
        </div>
      )}
    </div>
  )
}

function FreewriteMode({ questions, topic, onFinish }) {
  const [current, setCurrent] = useState(0)
  const [answer, setAnswer] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [grading, setGrading] = useState(false)
  const [result, setResult] = useState(null)
  const [totalScore, setTotalScore] = useState(0)

  if (!questions?.length) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No questions available.</div>
  }

  const q = questions[current]
  const progress = (current / questions.length) * 100

  const handleSubmit = async () => {
    if (!answer.trim()) return
    setGrading(true)
    try {
      const res = await gradeFreewrite(topic, q?.question ?? '', answer)
      setResult(res.data.result)
      setSubmitted(true)
      setTotalScore(prev => prev + (res.data.result.score || 0))
    } catch (err) {
      console.error(err)
      alert('Grading failed. Make sure your server is running.')
    } finally {
      setGrading(false)
    }
  }

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent(prev => prev + 1)
      setAnswer('')
      setSubmitted(false)
      setResult(null)
    } else {
      const maxPossible = questions.length * 10
      onFinish(totalScore, maxPossible)
    }
  }

  return (
    <div style={{ maxWidth: '620px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          Free write - {current + 1} of {questions.length}
        </span>
      </div>
      <div style={{ height: '4px', background: 'var(--border)', borderRadius: '99px', marginBottom: '1.5rem', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${progress}%`, background: 'var(--accent)', borderRadius: '99px', transition: 'width 0.3s' }} />
      </div>
      <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
        {topic}
      </div>
        <div style={{
          fontFamily: 'var(--font-question)', fontSize: '19px', fontWeight: '600',
          color: 'var(--text-primary)', lineHeight: '1.5', marginBottom: '1.25rem', letterSpacing: '-0.01em',
        }}>
          {q?.question ?? ''}
      </div>

      {!submitted ? (
        <>
          <textarea
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            rows={6}
            style={{
              width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-card)',
              border: '1px solid var(--border)', fontFamily: 'var(--font-body)',
              fontSize: '14px', resize: 'vertical', outline: 'none',
              color: 'var(--text-primary)', marginBottom: '1rem', lineHeight: '1.6',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={handleSubmit} disabled={!answer.trim() || grading} style={{
              padding: '10px 20px', borderRadius: 'var(--radius-btn)', border: 'none',
              background: !answer.trim() || grading ? 'var(--border)' : 'var(--accent)',
              color: '#fff', fontFamily: 'var(--font-body)', fontSize: '14px',
              fontWeight: '600', cursor: !answer.trim() || grading ? 'not-allowed' : 'pointer',
            }}>
              {grading ? 'Grading...' : 'Submit answer'}
            </button>
          </div>
        </>
      ) : (
        <>
          {result && (
            <div style={{
              background: 'var(--bg-card)', boxShadow: 'var(--shadow-card)',
              borderRadius: 'var(--radius-card)', padding: '1.25rem', marginBottom: '1.25rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  AI Grade
                </span>
                <span style={{
                  fontSize: '24px', fontWeight: '700', fontFamily: 'var(--font-heading)', color: 'var(--accent)',
                }}>
                  {result.score}/10
                </span>
              </div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {result.feedback}
              </div>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={handleNext} style={{
              padding: '10px 20px', borderRadius: 'var(--radius-btn)', border: 'none',
              background: 'var(--accent)', color: '#fff', fontFamily: 'var(--font-body)',
              fontSize: '14px', fontWeight: '600', cursor: 'pointer',
            }}>
            {current === questions.length - 1 ? 'See results >' : 'Next >'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function Quiz({ subject, initialTopic = null }) {
  const [quizType, setQuizType] = useState(null)
  const [activeTopic, setActiveTopic] = useState(initialTopic)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [finished, setFinished] = useState(false)
  const [finalScore, setFinalScore] = useState(0)
  const [finalTotal, setFinalTotal] = useState(0)
  const [loadingMsg, setLoadingMsg] = useState('')
  const [syncedTopic, setSyncedTopic] = useState(initialTopic)

  const gaps = subject.gaps || []

  if (initialTopic && !activeTopic && initialTopic !== syncedTopic) {
    setSyncedTopic(initialTopic)
    setActiveTopic(initialTopic)
  }

  const handleSelectType = (type) => {
    setQuizType(type)
    if (initialTopic) {
      handleStartQuiz(initialTopic, type)
    } else {
      setActiveTopic(null)
    }
  }

  const handleStartQuiz = async (gap, selectedType = quizType) => {
    setLoading(true)
    setActiveTopic(gap)
    setQuestions([])
    setFinished(false)
    setFinalScore(0)
    setFinalTotal(0)

    try {
      if (selectedType === 'mcq') {
        setLoadingMsg('Generating MCQ questions...')
        const res = await generateQuiz(gap.topic, gap.level, subject.extractedText || '')
        setQuestions(res.data.questions)
      } else if (selectedType === 'flashcards') {
        setLoadingMsg('Generating flashcards...')
        const res = await generateFlashcards(gap.topic, gap.level, subject.extractedText || '')
        setQuestions(res.data.cards)
      } else if (selectedType === 'freewrite') {
        setLoadingMsg('Generating free write questions...')
        const res = await generateFreewriteQuestions(gap.topic, gap.level, subject.extractedText || '')
        setQuestions(res.data.questions)
      }
    } catch (err) {
      console.error(err)
      alert('Something went wrong. Make sure your server is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleFinish = (score, total) => {
    setFinalScore(score)
    setFinalTotal(total)
    setFinished(true)
  }

  const handleRestart = () => {
    handleStartQuiz(activeTopic)
  }

  const handlePickTopic = () => {
    setActiveTopic(null)
    setFinished(false)
    setQuestions([])
  }

  const percentage = finalTotal > 0 ? Math.round((finalScore / finalTotal) * 100) : 0

  // Type selector
  if (!quizType) {
    return (
      <div>
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>
            Choose quiz type
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Pick the format that works best for you
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          {QUIZ_TYPES.map(t => {
            const Icon = t.icon
            return (
              <button key={t.id} onClick={() => handleSelectType(t.id)} style={{
                background: 'var(--bg-card)', boxShadow: 'var(--shadow-card)',
                borderRadius: 'var(--radius-card)', padding: '2rem 1.5rem',
                cursor: 'pointer', border: 'none', textAlign: 'center',
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-card)' }}
              >
                <div style={{
                  width: '56px', height: '56px', borderRadius: '14px',
                  background: 'var(--accent-tint)', color: 'var(--accent)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1rem',
                }}>
                  <Icon size={28} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '6px' }}>
                  {t.label}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {t.desc}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // Topic selection screen
  if (!activeTopic || loading) {
    return (
      <div>
        <div style={{ marginBottom: '1.5rem' }}>
          <button onClick={() => setQuizType(null)} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
            fontSize: '13px', padding: 0, marginBottom: '0.75rem', display: 'block',
          }}>
            {'<'} Back to quiz types
          </button>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>
            Choose a topic to quiz
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {quizType === 'mcq' && '8 questions, instant feedback'}
            {quizType === 'flashcards' && '8 cards, self-mark your recall'}
            {quizType === 'freewrite' && '5 questions, AI graded'}
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontSize: '14px' }}>
            <Loader2 size={32} style={{ color: 'var(--accent)', marginBottom: '1rem' }} />
            {loadingMsg}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
            {gaps.map((gap, i) => {
              const levelColor = gap.level === 'Weak' ? 'var(--weak-text)' : gap.level === 'Moderate' ? 'var(--moderate-text)' : 'var(--strong-text)'
              const levelBg = gap.level === 'Weak' ? 'var(--weak-bg)' : gap.level === 'Moderate' ? 'var(--moderate-bg)' : 'var(--strong-bg)'
              return (
                <div key={i} style={{
                  background: 'var(--bg-card)', boxShadow: 'var(--shadow-card)',
                  borderRadius: 'var(--radius-card)', padding: '1.25rem',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', flex: 1, marginRight: '8px' }}>
                      {gap.topic}
                    </h3>
                    <span style={{ background: levelBg, color: levelColor, fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: 'var(--radius-badge)', whiteSpace: 'nowrap' }}>
                      {gap.level}
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '1rem' }}>
                    {gap.description}
                  </p>
                  <button onClick={() => handleStartQuiz(gap)} style={{
                    width: '100%', padding: '8px', borderRadius: 'var(--radius-btn)',
                    border: 'none', background: 'var(--accent)', color: '#fff',
                    fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
                  }}>
                    Start {quizType === 'mcq' ? 'quiz' : quizType === 'flashcards' ? 'flashcards' : 'writing'} {'>'}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // Results
  if (finished) {
    return (
      <ResultsScreen
        score={finalScore}
        total={finalTotal}
        topic={activeTopic.topic}
        percentage={percentage}
        onRestart={handleRestart}
        onPickTopic={handlePickTopic}
      />
    )
  }

  // Active quiz mode
  if (quizType === 'mcq') {
    return <MCQMode questions={questions} topic={activeTopic.topic} onFinish={handleFinish} />
  }
  if (quizType === 'flashcards') {
    return <FlashcardsMode cards={questions} topic={activeTopic.topic} onFinish={handleFinish} />
  }
  if (quizType === 'freewrite') {
    return <FreewriteMode questions={questions} topic={activeTopic.topic} onFinish={handleFinish} />
  }

  return null
}

export default Quiz
