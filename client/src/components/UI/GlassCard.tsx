import React from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
  glow?: 'primary' | 'emerald' | 'rose' | 'none';
  delay?: number;
  style?: React.CSSProperties;
}

const glowClasses = {
  primary: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.25)]',
  emerald: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.25)]',
  rose: 'hover:shadow-[0_0_30px_rgba(244,63,94,0.25)]',
  none: '',
};

export default function GlassCard({
  children,
  className = '',
  onClick,
  hover = true,
  glow = 'none',
  delay = 0,
  style,
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 280,
        damping: 22,
        delay,
      }}
      whileHover={hover ? { scale: 1.018, y: -4, transition: { type: 'spring', stiffness: 340, damping: 20 } } : undefined}
      onClick={onClick}
      className={`glass transition-shadow duration-300 ${hover ? 'cursor-pointer' : ''} ${glowClasses[glow]} ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}
