
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export const useIdle = (timeout: number, onIdle: () => void, enabled: boolean = true) => {
  const [isIdle, setIsIdle] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setIsIdle(true);
      onIdle();
    }, timeout);
  }, [timeout, onIdle]);

  const handleUserActivity = useCallback(() => {
    if (!isIdle) {
      resetTimer();
    }
  }, [isIdle, resetTimer]);

  useEffect(() => {
    if (!enabled) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      return;
    }
    
    resetTimer();

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'];
    events.forEach(event => window.addEventListener(event, handleUserActivity));

    return () => {
      events.forEach(event => window.removeEventListener(event, handleUserActivity));
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [resetTimer, handleUserActivity, enabled]);

  const reset = () => {
    setIsIdle(false);
    resetTimer();
  }

  return { isIdle, reset };
};
