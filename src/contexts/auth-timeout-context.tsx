
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useIdle } from '@/hooks/use-idle';
import { ReAuthModal } from '@/components/auth/re-auth-modal';

const IDLE_TIMEOUT_STORAGE_KEY = 'idle_timeout_minutes';
const DEFAULT_IDLE_TIMEOUT = 15 * 60 * 1000; // 15 minutes

const AuthTimeoutContext = createContext({});

export const useAuthTimeout = () => useContext(AuthTimeoutContext);

export const AuthTimeoutProvider = ({ children }: { children: ReactNode }) => {
  const [isLocked, setIsLocked] = useState(false);
  const [timeoutDuration, setTimeoutDuration] = useState(DEFAULT_IDLE_TIMEOUT);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const storedTimeout = localStorage.getItem(IDLE_TIMEOUT_STORAGE_KEY);
    if (storedTimeout) {
      setTimeoutDuration(parseInt(storedTimeout, 10) * 60 * 1000);
    }
  }, []);

  const handleIdle = () => {
    setIsLocked(true);
  };

  useIdle(timeoutDuration, handleIdle, isMounted);

  const handleSuccess = () => {
    setIsLocked(false);
  };

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === IDLE_TIMEOUT_STORAGE_KEY && event.newValue) {
        setTimeoutDuration(parseInt(event.newValue, 10) * 60 * 1000);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  if (!isMounted) {
    return <>{children}</>;
  }

  return (
    <AuthTimeoutContext.Provider value={{}}>
      {children}
      <ReAuthModal isOpen={isLocked} onSuccess={handleSuccess} />
    </AuthTimeoutContext.Provider>
  );
};
