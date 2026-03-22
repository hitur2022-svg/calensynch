import { Link, useLocation } from 'react-router-dom';

export function BottomNav() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dash', icon: 'explore' },
    { path: '/calendar', label: 'Calendar', icon: 'calendar_today' },
    { path: '/deadlines', label: 'Deadlines', icon: 'alarm' },
    { path: '/exams', label: 'Exams', icon: 'assignment' },
    { path: '/universities', label: 'Settings', icon: 'settings', fill: true },
  ];

  return (
    <nav className="fixed bottom-0 w-full z-50 pb-safe lg:hidden bg-surface-container-low/95 backdrop-blur-2xl px-4 py-2 border-t border-outline-variant/10">
      <div className="flex justify-between items-center max-w-lg mx-auto py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center min-w-[70px] py-1 transition-all rounded-xl ${
                isActive
                  ? 'text-primary bg-primary-container/30 border border-primary/10 px-4'
                  : 'text-on-surface-variant/60'
              }`}
            >
              <span
                className="material-symbols-outlined text-[22px]"
                style={item.fill || isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {item.icon}
              </span>
              <span className={`text-[8px] tracking-[1px] uppercase mt-1 ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
