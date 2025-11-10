'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase/provider';
import type { User } from 'firebase/auth';

export interface UserProfile extends User {
  role?: 'admin' | 'user';
}

export function useUser() {
  const auth = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    
    const unsubscribe = auth.onAuthStateChanged(firebaseUser => {
      if (firebaseUser) {
        // TODO: In a real app, you might want to fetch a user profile from Firestore
        // to get additional information like the role.
        const isAdmin = firebaseUser.email?.toLowerCase().includes('admin');
        setUser({ ...firebaseUser, role: isAdmin ? 'admin' : 'user' });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
}
