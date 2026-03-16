import React from 'react';

interface BentoGridProps {
  children: React.ReactNode;
  className?: string;
}

export default function BentoGrid({ children, className = '' }: BentoGridProps) {
  return (
    <div
      className={`bento-grid ${className}`}
      style={{ padding: '20px', gap: '16px' }}
    >
      {children}
    </div>
  );
}
