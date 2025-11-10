
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  LayoutDashboard,
  Users,
  Car,
  FileText,
  GanttChartSquare,
  ClipboardList,
  AlertTriangle,
  Handshake,
  FileCheck,
  Server,
  Hourglass,
  Clock,
  Bed,
  ClipboardCheck as ClipboardCheckIcon,
  Megaphone,
  ShieldAlert,
  TrendingUp,
  Settings,
  Grip,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const menuItems = [
  { href: '/', label: 'Tableau de bord', icon: LayoutDashboard, color: 'text-sky-500' },
  { href: '/partenaires', label: 'Partenaires', icon: Handshake, color: 'text-rose-500' },
  { href: '/conducteurs', label: 'Conducteurs', icon: Users, color: 'text-orange-500' },
  { href: '/vehicules', label: 'Véhicules', icon: Car, color: 'text-blue-500' },
  { href: '/equipements', label: 'Équipements', icon: Server, color: 'text-indigo-500' },
  { href: '/rapports', label: 'Rapports', icon: FileText, color: 'text-amber-500' },
  { href: '/infractions', label: 'Infractions', icon: AlertTriangle, color: 'text-red-500' },
  { href: '/temps-travail', label: 'Temps de travail', icon: Hourglass, color: 'text-lime-500' },
  { href: '/temps-conduite', label: 'Temps de conduite', icon: Clock, color: 'text-cyan-500' },
  { href: '/temps-repos', label: 'Temps de repos', icon: Bed, color: 'text-violet-500' },
  { href: '/invariants', label: 'Invariants', icon: FileCheck, color: 'text-emerald-500' },
  { href: '/objectifs', label: 'Objectifs', icon: GanttChartSquare, color: 'text-fuchsia-500' },
  { href: '/procedures', label: 'Procédures', icon: ClipboardList, color: 'text-teal-500' },
  { href: '/controle-cabine', label: 'Contrôle Cabine', icon: ClipboardCheckIcon, color: 'text-pink-500' },
  { href: '/communication', label: 'Communication', icon: Megaphone, color: 'text-yellow-500' },
  { href: '/scp', label: 'SCP', icon: ShieldAlert, color: 'text-red-600' },
  { href: '/kpi', label: 'KPI', icon: TrendingUp, color: 'text-green-500' },
];

const settingsItems = [
    { href: '/profil', label: 'Profil', icon: Users, color: 'text-gray-500' },
    { href: '/parametres', label: 'Paramètres', icon: Settings, color: 'text-gray-500' },
]

export function FloatingNavMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      <Button
        variant="default"
        size="icon"
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        onClick={() => setIsOpen(true)}
      >
        <Grip className="h-6 w-6" />
        <span className="sr-only">Ouvrir le menu</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {/* Allow vertical scrolling when content exceeds viewport height.
        - Add overflow-y-auto to DialogContent so the dialog can scroll.
        - Use max-h-screen and min-h-0 on the inner container so flex children can shrink and the inner scroll works. */}
      <DialogContent className="h-screen w-screen max-w-full rounded-none border-0 bg-background/95 p-0 backdrop-blur-sm overflow-y-auto data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
        {/* Use full width inside the dialog so content spans the dialog edge-to-edge */}
        <div className="w-full flex max-h-screen min-h-0 flex-col p-6">
            <DialogHeader className='mb-8'>
              <DialogTitle className="text-2xl font-bold font-headline">Menu</DialogTitle>
            </DialogHeader>

            {/* Ensure the scrolling region can shrink inside the flex container */}
            <div className="flex-1 min-h-0 overflow-y-auto">
              <nav className="grid grid-cols-2 gap-4 md:grid-cols-5">
                {menuItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                        "flex flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition-colors hover:bg-accent hover:text-accent-foreground",
                        pathname === item.href ? "bg-accent text-accent-foreground" : "bg-card"
                    )}
                  >
                    <item.icon className={cn("h-8 w-8", item.color)} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                ))}
              </nav>

              <hr className="my-8"/>

               <nav className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {settingsItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                        "flex flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition-colors hover:bg-accent hover:text-accent-foreground",
                        pathname === item.href ? "bg-accent text-accent-foreground" : "bg-card"
                    )}
                  >
                    <item.icon className={cn("h-8 w-8", item.color)} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
