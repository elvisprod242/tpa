'use client';

import React from 'react';
import { ThemeToggle } from './theme-toggle';
import { UserNav } from './user-nav';
import { PartnerSelector } from './partner-selector';
import { YearSelector } from './year-selector';
import Image from 'next/image';
import Link from 'next/link';

export function Header() {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b bg-background px-6">
      <div className="flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Image src="/logo.png" alt="TPA Logo" width={32} height={32} />
          <span className="font-headline hidden sm:inline-block">TPA</span>
        </Link>
        <PartnerSelector />
      </div>
      
      <div className="flex items-center gap-4">
        <YearSelector />
        <ThemeToggle />
        <UserNav />
      </div>
    </header>
  );
}
