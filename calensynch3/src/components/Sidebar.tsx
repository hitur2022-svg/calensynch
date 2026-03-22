import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { user } = useAuth();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: 'explore' },
    { path: '/calendar', label: 'Calendar', icon: 'calendar_today' },
    { path: '/deadlines', label: 'Deadlines', icon: 'alarm' },
    { path: '/exams', label: 'Exams', icon: 'assignment' },
    { path: '/universities', label: 'Universities & Settings', icon: 'settings', fill: true },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ 
          x: isOpen ? 0 : -320,
          opacity: isOpen ? 1 : 0
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={`fixed left-0 top-16 h-[calc(100vh-64px)] w-80 bg-surface-container-low flex-col p-8 space-y-6 border-r border-outline-variant/10 z-50 overflow-y-auto no-scrollbar ${
          isOpen ? 'flex' : 'hidden lg:flex'
        }`}
      >
        <div className="flex items-center gap-4 mb-10 bg-forest-deep p-5 rounded-2xl border border-outline-variant/10">
          <div className="h-12 w-12 rounded-full overflow-hidden border border-tertiary/40">
            <img
              alt="User avatar"
              className="h-full w-full object-cover"
              src={user?.photoURL || 'https://picsum.photos/seed/user/200'}
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <p className="text-on-surface font-medium text-sm">{user?.displayName || 'Student'}</p>
            <p className="text-tertiary/80 text-[9px] uppercase tracking-[2px] font-semibold">Academic Curator</p>
          </div>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => {
                  if (window.innerWidth < 1024) onClose();
                }}
                className={`flex items-center gap-5 px-6 py-4 rounded-xl transition-all group ${
                  isActive
                    ? 'bg-forest-deep text-primary border border-primary/10 shadow-lg'
                    : 'text-on-surface-variant hover:bg-forest-deep hover:text-primary'
                }`}
              >
                <span
                  className="material-symbols-outlined"
                  style={item.fill || isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
                <span className={`text-sm tracking-[1px] ${isActive ? 'font-medium' : 'font-light'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </motion.aside>
    </>
  );
}
