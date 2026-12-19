import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, CookingPot, Refrigerator, Bookmark, Users, Settings } from 'lucide-react'
import Logo from '../components/Logo'
import Avatar from '../components/Avatar'
import { useAuth } from '../context/AuthContext'

const THEME_KEY = 'hostelchef:theme'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/cook', label: 'Cook Now', icon: CookingPot },
  { to: '/kitchen', label: 'My Kitchen', icon: Refrigerator },
  { to: '/saved', label: 'Saved Recipes', icon: Bookmark },
  { to: '/room', label: 'My Room', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function AppLayout() {
  const { user } = useAuth()
  const [theme, setTheme] = useState(getSavedTheme)

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // storage band ho toh bhi app chalta rahe
    }
  }, [theme])

  return (
    <div className={`${theme === 'dark' ? 'dark' : ''} min-h-screen bg-cream text-ink flex flex-col lg:flex-row`}>
      {/* ===== Sidebar ===== */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-line bg-card p-5 flex flex-col gap-6 lg:justify-between lg:sticky lg:top-0 lg:h-screen">
        <div className="flex flex-col gap-8">
          <div className="px-2">
            <Logo size={36} />
          </div>

          <nav aria-label="Main navigation" className="flex flex-row flex-wrap lg:flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                    isActive ? 'bg-terracotta-light text-terracotta-dark font-medium' : 'text-muted hover:bg-cream hover:text-ink'
                  }`
                }
              >
                <item.icon className="w-5 h-5" strokeWidth={1.75} />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <NavLink
          to="/settings"
          className="hidden lg:flex items-center gap-3 px-2 pt-4 border-t border-line hover:opacity-80 transition-opacity"
        >
          <Avatar name={user.name} size={36} />
          <span className="min-w-0">
            <span className="block font-medium truncate">{user.name}</span>
            <span className="block text-sm text-muted truncate">{user.email}</span>
          </span>
        </NavLink>
      </aside>

      {/* ===== Page content ===== */}
      <main className="flex-1 min-w-0 px-6 py-10 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <Outlet context={{ theme, setTheme }} />
        </div>
      </main>
    </div>
  )
}

export default AppLayout