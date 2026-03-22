import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function TopBar({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user } = useAuth();
  return (
    <header className="fixed top-0 w-full z-50 bg-[#050807]/80 backdrop-blur-xl border-b border-outline-variant/30 flex justify-between items-center px-6 h-16">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="material-symbols-outlined text-primary hover:text-white transition-colors"
        >
          menu
        </button>
        <Link to="/" className="text-lg font-semibold tracking-[4px] text-tertiary serif-accent uppercase hover:text-white transition-colors">
          CALENSYNC
        </Link>
      </div>
      <div className="h-8 w-8 rounded-full overflow-hidden border border-tertiary/30">
        <img
          alt="User profile avatar"
          className="h-full w-full object-cover grayscale-[20%]"
          src={user?.photoURL || 'https://picsum.photos/seed/user/200'}
          referrerPolicy="no-referrer"
        />
      </div>
    </header>
  );
}
