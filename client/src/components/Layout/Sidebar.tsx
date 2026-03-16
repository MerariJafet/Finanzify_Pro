import React from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useSounds } from '../../hooks/useSounds';
import SoundToggle from '../UI/SoundToggle';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

function IconDashboard() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function IconTransactions() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16V4m0 0L3 8m4-4l4 4" />
      <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function IconReports() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', Icon: IconDashboard },
  { id: 'transactions', label: 'Transactions', Icon: IconTransactions },
  { id: 'reports', label: 'Reports', Icon: IconReports },
];

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const { play, setEnabled } = useSounds();

  const handleNavigate = (page: string) => {
    play('click');
    onNavigate(page);
  };

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="flex flex-col h-screen"
      style={{
        width: 244,
        minWidth: 244,
        background: 'rgba(8, 8, 22, 0.82)',
        backdropFilter: 'blur(30px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.07)',
      }}
    >
      {/* Logo */}
      <div className="px-5 pt-7 pb-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 4px 18px rgba(99,102,241,0.48)',
              border: '1px solid rgba(255,255,255,0.18)',
            }}
          >
            💎
          </div>
          <div>
            <h1 className="font-black text-white leading-tight" style={{ fontSize: '15px', letterSpacing: '-0.02em' }}>Finanzify</h1>
            <p className="text-xs font-semibold" style={{ color: '#a78bfa', letterSpacing: '0.04em' }}>PRO</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <p
          className="text-xs font-semibold px-3 mb-3"
          style={{ color: 'rgba(255,255,255,0.22)', letterSpacing: '0.10em' }}
        >
          MENU
        </p>
        {navItems.map(({ id, label, Icon }, index) => (
          <motion.button
            key={id}
            onClick={() => handleNavigate(id)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06 + 0.1 }}
            className={`nav-item w-full text-left ${currentPage === id ? 'active' : ''}`}
          >
            <span
              className="flex-shrink-0"
              style={{ color: currentPage === id ? '#a78bfa' : 'inherit' }}
            >
              <Icon />
            </span>
            <span className="flex-1">{label}</span>
            {currentPage === id && (
              <motion.div
                layoutId="nav-dot"
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: '#6366f1', boxShadow: '0 0 6px rgba(99,102,241,0.7)' }}
              />
            )}
          </motion.button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-5 space-y-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="pt-4">
          <SoundToggle onToggle={setEnabled} />
        </div>

        {/* User card */}
        <div
          className="flex items-center gap-3 p-3 rounded-2xl"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black flex-shrink-0 leading-none"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
              border: '1px solid rgba(255,255,255,0.14)',
            }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate leading-tight">{user?.name || 'User'}</p>
            <p className="text-xs truncate mt-0.5" style={{ color: 'rgba(255,255,255,0.36)', fontSize: '11px' }}>
              {user?.email || ''}
            </p>
          </div>
          <motion.button
            onClick={() => { play('click'); logout(); }}
            whileHover={{ scale: 1.15, color: '#fb7185' }}
            whileTap={{ scale: 0.88 }}
            className="flex-shrink-0 p-1.5 rounded-lg transition-colors"
            style={{ color: 'rgba(255,255,255,0.32)' }}
            title="Sign out"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </motion.button>
        </div>
      </div>
    </motion.aside>
  );
}
