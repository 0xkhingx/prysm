import { useState } from 'react'
import { Bell, Database, KeyRound, Moon, Palette, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react'

function SettingToggle({ label, description, enabled = false, onToggle }) {
  return (
    <button
      type="button"
      className="settings-toggle-row"
      role="switch"
      aria-checked={enabled}
      onClick={onToggle}
    >
      <div>
        <strong>{label}</strong>
        <span>{description}</span>
      </div>
      <i className={enabled ? 'enabled' : ''}>
        <b />
      </i>
    </button>
  )
}

function Settings({ subjects, darkMode, onDarkModeChange }) {
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('prysm_preferences')
      return saved ? JSON.parse(saved) : {
        minimalMode: true,
        compactNotebooks: false,
        focusReminders: true,
        quizFollowUps: true,
        weeklySummary: false,
      }
    } catch {
      return {
        minimalMode: true,
        compactNotebooks: false,
        focusReminders: true,
        quizFollowUps: true,
        weeklySummary: false,
      }
    }
  })

  const totalSubjects = subjects.length
  const totalTopics = subjects.reduce((sum, subject) => sum + (subject.topicCount || 0), 0)
  const toggle = (key) => {
    const next = { ...preferences, [key]: !preferences[key] }
    setPreferences(next)
    localStorage.setItem('prysm_preferences', JSON.stringify(next))
  }

  return (
    <div className="settings-page">
      <header className="utility-header">
        <div>
          <span>Workspace</span>
          <h1>Settings</h1>
          <p>Manage how Prysm feels, stores progress, and supports your study sessions.</p>
        </div>
        <div className="utility-header-icon">
          <SlidersHorizontal size={24} />
        </div>
      </header>

      <section className="settings-grid">
        <div className="settings-profile-card">
          <div className="profile-orb">
            <UserRound size={30} />
          </div>
          <div>
            <span>Current learner</span>
            <h2>Prysm student</h2>
            <p>{totalSubjects} subjects tracked - {totalTopics} topic signals</p>
          </div>
        </div>

        <div className="settings-panel">
          <div className="settings-panel-title">
            <Palette size={18} />
            <div>
              <h3>Appearance</h3>
              <p>Keep the interface calm and focused.</p>
            </div>
          </div>
          <SettingToggle
            label="Minimal study mode"
            description="Reduce decorative density during work sessions."
            enabled={preferences.minimalMode}
            onToggle={() => toggle('minimalMode')}
          />
          <SettingToggle
            label="Dark mode"
            description="Switch Prysm to a darker study interface."
            enabled={darkMode}
            onToggle={() => onDarkModeChange(!darkMode)}
          />
          <SettingToggle
            label="Compact notebooks"
            description="Show tighter subject cards when your library grows."
            enabled={preferences.compactNotebooks}
            onToggle={() => toggle('compactNotebooks')}
          />
        </div>

        <div className="settings-panel">
          <div className="settings-panel-title">
            <Bell size={18} />
            <div>
              <h3>Study reminders</h3>
              <p>Light nudges based on your weak topics.</p>
            </div>
          </div>
          <SettingToggle
            label="Focus-topic reminders"
            description="Surface pending weak topics on the dashboard."
            enabled={preferences.focusReminders}
            onToggle={() => toggle('focusReminders')}
          />
          <SettingToggle
            label="Quiz follow-ups"
            description="Prompt review after a quiz attempt."
            enabled={preferences.quizFollowUps}
            onToggle={() => toggle('quizFollowUps')}
          />
          <SettingToggle
            label="Weekly summary"
            description="Collect progress into one weekly review."
            enabled={preferences.weeklySummary}
            onToggle={() => toggle('weeklySummary')}
          />
        </div>

        <div className="settings-panel">
          <div className="settings-panel-title">
            <Database size={18} />
            <div>
              <h3>Local data</h3>
              <p>Your notebooks are currently stored in this browser.</p>
            </div>
          </div>
          <div className="settings-data-list">
            <div>
              <span>Subjects</span>
              <strong>{totalSubjects}</strong>
            </div>
            <div>
              <span>Topic signals</span>
              <strong>{totalTopics}</strong>
            </div>
            <div>
              <span>Storage</span>
              <strong>Local</strong>
            </div>
          </div>
        </div>

        <div className="settings-panel secure">
          <div className="settings-panel-title">
            <ShieldCheck size={18} />
            <div>
              <h3>Access</h3>
              <p>Backend AI calls use your configured server key.</p>
            </div>
          </div>
          <div className="access-row">
            <KeyRound size={18} />
            <div>
              <strong>API key handled by backend</strong>
              <span>No key is exposed in this frontend settings page.</span>
            </div>
          </div>
          <div className="access-row">
            <Moon size={18} />
            <div>
              <strong>Session preferences</strong>
              <span>Visual preferences are ready for persistence when needed.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Settings
