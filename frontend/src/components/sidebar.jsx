import {
  BarChart3,
  BellPlus,
  BookOpen,
  Bot,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
} from 'lucide-react'

function Sidebar({ currentPage, onNavigate }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'home', label: 'Notebooks', icon: BookOpen },
    { id: 'analysis', label: 'Analysis', icon: BarChart3 },
    { id: 'tutor', label: 'AI Tutor', icon: Bot },
    { id: 'quiz', label: 'Quiz', icon: HelpCircle },
  ]

  return (
    <aside className="app-sidebar">
      <button className="brand-mark" type="button" onClick={() => onNavigate('dashboard')}>
        <span>P</span>
        <strong>Prysm</strong>
      </button>

      <div className="side-section-label">Main Menu</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navItems.map(item => {
          const Icon = item.icon
          const active = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={active ? 'active' : ''}
              type="button"
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {(item.id === 'analysis' || item.id === 'quiz') && <Plus size={14} className="nav-extra" onClick={(e) => { e.stopPropagation(); onNavigate('home') }} />}
            </button>
          )
        })}
      </nav>

      <div className="quick-add-card">
        <div className="quick-avatars" aria-hidden="true">
          <span>J</span>
          <span>M</span>
          <span>A</span>
        </div>
        <strong>Quick Add New Subject</strong>
        <button type="button" onClick={() => onNavigate('home')}>
          <Plus size={14} />
          Add Subject
        </button>
      </div>

      <div className="sidebar-spacer" />

      <nav className="side-nav secondary" aria-label="Secondary navigation">
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className={currentPage === 'help' ? 'active' : ''}
        >
          <BellPlus size={18} />
          <span>Help Center</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className={currentPage === 'settings' ? 'active' : ''}
        >
          <Settings size={18} />
          <span>Settings</span>
        </button>
      </nav>

      <button className="logout-button" type="button" onClick={() => onNavigate('logout')}>
        <LogOut size={18} />
        <span>Sign Out</span>
      </button>
    </aside>
  )
}

export default Sidebar
