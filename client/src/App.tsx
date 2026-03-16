import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from './store/authStore';
import LoginPage from './components/Auth/LoginPage';
import AppLayout from './components/Layout/AppLayout';

export default function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const token = useAuthStore((s) => s.token);

  return (
    <AnimatePresence mode="wait">
      {isAuthenticated && token ? (
        <AppLayout key="app" />
      ) : (
        <LoginPage key="login" />
      )}
    </AnimatePresence>
  );
}
