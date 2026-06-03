import { Link } from 'react-router-dom'
import { FileText, Search, Bot } from 'lucide-react'

function Landing() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>

      {/* Navbar */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 2rem', background: 'var(--bg-sidebar)',
      }}>
        <div style={{
          fontFamily: 'var(--font-heading)', fontSize: '22px',
          fontWeight: '700', color: 'var(--text-sidebar-active)',
          letterSpacing: '-0.02em',
        }}>
          Prysm
        </div>
        <Link to="/app" style={{ textDecoration: 'none' }}>
          <button style={{
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius-btn)', padding: '10px 22px',
            fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: '600',
            cursor: 'pointer',
          }}>
            Get Started
          </button>
        </Link>
      </nav>

      {/* Hero */}
      <div style={{
        maxWidth: '700px', margin: '0 auto', textAlign: 'center',
        padding: '5rem 2rem 4rem',
      }}>
        <h1 style={{
          fontFamily: 'var(--font-heading)', fontSize: '44px',
          fontWeight: '700', color: 'var(--text-primary)',
          lineHeight: '1.15', marginBottom: '1rem',
        }}>
          Study smarter.<br />
          Know exactly <span style={{ color: 'var(--accent)' }}>what you don't know</span>.
        </h1>
        <p style={{
          fontSize: '16px', color: 'var(--text-secondary)',
          lineHeight: '1.7', maxWidth: '540px', margin: '0 auto 2rem',
        }}>
          Prysm analyses your past exam questions, finds your weak spots,
          and teaches you through them - one question at a time.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Link to="/app" style={{ textDecoration: 'none' }}>
            <button style={{
              background: 'var(--accent)', color: '#fff', border: 'none',
              borderRadius: 'var(--radius-btn)', padding: '12px 28px',
              fontFamily: 'var(--font-body)', fontSize: '15px', fontWeight: '600',
              cursor: 'pointer',
            }}>
              Get Started {'>'}
            </button>
          </Link>
          <button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} style={{
            background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-btn)', padding: '12px 28px',
            fontFamily: 'var(--font-body)', fontSize: '15px', fontWeight: '500',
            cursor: 'pointer',
          }}>
            See how it works
          </button>
        </div>
      </div>

      {/* Feature cards */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1.5rem', maxWidth: '900px', margin: '0 auto', padding: '0 2rem 5rem',
      }}>
        {[
          { icon: FileText, title: 'Upload your material', desc: 'Drop in PDFs, images, or type in topics you want to master.' },
          { icon: Search, title: 'Get diagnosed', desc: 'Our AI pinpoints exactly which areas you are weak, moderate, or strong in.' },
          { icon: Bot, title: 'Learn with AI', desc: 'Receive personalised tutoring and quizzes tailored to your knowledge gaps.' },
        ].map((f, i) => {
          const Icon = f.icon
          return (
            <div key={i} style={{
              background: 'var(--bg-card)', boxShadow: 'var(--shadow-card)',
              borderRadius: 'var(--radius-card)', padding: '1.75rem',
            }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: 'var(--accent-tint)', color: 'var(--accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '1rem',
              }}>
                <Icon size={24} />
              </div>
              <h3 style={{
                fontFamily: 'var(--font-heading)', fontSize: '17px',
                fontWeight: '700', color: 'var(--text-primary)',
                marginBottom: '0.5rem',
              }}>
                {f.title}
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {f.desc}
              </p>
            </div>
          )
        })}
      </div>

      {/* How it works */}
      <div id="how-it-works" style={{
        maxWidth: '800px', margin: '0 auto', padding: '0 2rem 5rem',
        textAlign: 'center',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-heading)', fontSize: '26px',
          fontWeight: '700', color: 'var(--text-primary)',
          marginBottom: '2.5rem',
        }}>
          How it works
        </h2>
        <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
          {[
            { step: '1', title: 'Upload', desc: 'Upload past exams or type a topic' },
            { step: '2', title: 'Diagnostic quiz', desc: 'Answer 5 smart MCQ questions' },
            { step: '3', title: 'Personalised plan', desc: 'Get gaps identified and start learning' },
          ].map((s, i) => (
            <div key={i} style={{ flex: 1, maxWidth: '220px' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '50%',
                background: 'var(--accent)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-heading)', fontWeight: '700', fontSize: '20px',
                margin: '0 auto 1rem',
              }}>
                {s.step}
              </div>
              <h4 style={{
                fontFamily: 'var(--font-heading)', fontSize: '16px',
                fontWeight: '700', color: 'var(--text-primary)',
                marginBottom: '0.25rem',
              }}>
                {s.title}
              </h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA band */}
      <div style={{
        background: 'var(--bg-sidebar)', padding: '3.5rem 2rem',
        textAlign: 'center',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-heading)', fontSize: '26px',
          fontWeight: '700', color: 'var(--text-sidebar-active)',
          marginBottom: '1.25rem',
        }}>
          Ready to close your knowledge gaps?
        </h2>
        <Link to="/app" style={{ textDecoration: 'none' }}>
          <button style={{
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: 'var(--radius-btn)', padding: '12px 32px',
            fontFamily: 'var(--font-body)', fontSize: '15px', fontWeight: '600',
            cursor: 'pointer',
          }}>
            Get Started for Free {'>'}
          </button>
        </Link>
      </div>

      {/* Footer */}
      <footer style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1.5rem 2rem',
      }}>
        <div style={{
          fontFamily: 'var(--font-heading)', fontSize: '18px',
          fontWeight: '700', color: 'var(--text-primary)',
        }}>
          Prysm
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Built for DSH Hacks V1
        </div>
      </footer>
    </div>
  )
}

export default Landing