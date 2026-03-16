import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface SoundToggleProps {
  onToggle?: (enabled: boolean) => void;
}

export default function SoundToggle({ onToggle }: SoundToggleProps) {
  const [enabled, setEnabled] = useState(true);

  const toggle = () => {
    const newState = !enabled;
    setEnabled(newState);
    onToggle?.(newState);
  };

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.9 }}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
      style={{
        background: enabled ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
        border: `1px solid ${enabled ? 'rgba(99, 102, 241, 0.4)' : 'rgba(255, 255, 255, 0.1)'}`,
        color: enabled ? '#a5b4fc' : 'rgba(255,255,255,0.4)',
      }}
      title={enabled ? 'Disable sounds' : 'Enable sounds'}
    >
      {enabled ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      )}
      {enabled ? 'Sound On' : 'Sound Off'}
    </motion.button>
  );
}
