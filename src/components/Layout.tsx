import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/results', label: 'Results' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-navy-800 border-b border-navy-700 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <NavLink to="/" className="text-xl font-bold text-gold flex items-center gap-2">
            <span className="text-2xl">🏀</span>
            March Madness Tracker
          </NavLink>
          <div className="flex gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gold/20 text-gold'
                      : 'text-slate-300 hover:text-white hover:bg-navy-700'
                  }`
                }
                end={item.to === '/'}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
