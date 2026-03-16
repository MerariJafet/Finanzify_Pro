import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import Dashboard from '../Dashboard/Dashboard';
import TransactionList from '../Transactions/TransactionList';
import ReportsPage from '../Reports/ReportsPage';

const pageVariants = {
  initial: { opacity: 0, x: 20, scale: 0.98 },
  animate: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: -20, scale: 0.98 },
};

export default function AppLayout() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard key="dashboard" onNavigate={setCurrentPage} />;
      case 'transactions':
        return <TransactionList key="transactions" />;
      case 'reports':
        return <ReportsPage key="reports" />;
      default:
        return <Dashboard key="dashboard" onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Background orbs */}
      <div
        className="orb"
        style={{
          width: 800,
          height: 800,
          background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)',
          top: '-20%',
          left: '10%',
        }}
      />
      <div
        className="orb"
        style={{
          width: 600,
          height: 600,
          background: 'radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 70%)',
          bottom: '-10%',
          right: '10%',
        }}
      />

      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />

      <main className="flex-1 overflow-auto relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
