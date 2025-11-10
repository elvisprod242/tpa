
'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import Image from 'next/image';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useUser();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Image src="/logo.png" alt="TPA Logo" width={80} height={80} className="animate-pulse" />
      </div>
    );
  }

  return <>{children}</>;
}
