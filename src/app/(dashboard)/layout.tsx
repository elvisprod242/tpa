'use client';
import React from 'react';
import { Header } from '@/components/layout/header';
import { AuthTimeoutProvider } from '@/contexts/auth-timeout-context';
import { FloatingNavMenu } from '@/components/layout/floating-nav-menu';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <AuthTimeoutProvider>
        <div className="flex min-h-screen w-full flex-col">
          <Header />
          <main className="flex-1 bg-secondary/20 p-6">
            {children}
          </main>
          <FloatingNavMenu />
        </div>
      </AuthTimeoutProvider>
  );
}
