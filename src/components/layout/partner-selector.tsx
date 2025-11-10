
'use client';

import React, { useEffect, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';
import { Partenaire } from '@/lib/types';
import { Handshake, ChevronsUpDown, Loader2 } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useUser } from '@/firebase/auth/use-user';

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function PartnerSelector() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  const partenairesCollection = useMemoFirebase(
    () => (firestore && user ? collection(firestore, 'partenaires') : null),
    [firestore, user]
  );
  const { data: partenaires, isLoading } = useCollection<Partenaire>(partenairesCollection);

  useEffect(() => {
    const loadActivePartner = () => {
      if (typeof window !== 'undefined') {
        const storedActivePartner = localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY);
        setActivePartnerId(storedActivePartner);
      }
    };
    
    setIsMounted(true);
    loadActivePartner();

    window.addEventListener('activePartnerChange', loadActivePartner);

    return () => {
      window.removeEventListener('activePartnerChange', loadActivePartner);
    };
  }, []);

  const handleSelect = (partnerId: string) => {
    if (partnerId === 'all') {
        localStorage.removeItem(ACTIVE_PARTNER_STORAGE_KEY);
        setActivePartnerId(null);
        window.dispatchEvent(new CustomEvent('activePartnerChange', { detail: { partnerId: null } }));
    } else if (partnerId) {
      localStorage.setItem(ACTIVE_PARTNER_STORAGE_KEY, partnerId);
      setActivePartnerId(partnerId);
      window.dispatchEvent(new CustomEvent('activePartnerChange', { detail: { partnerId } }));
    }
  };
  
  if (!isMounted || isLoading) {
    return (
        <Button variant="outline" className="w-[200px] justify-start" disabled>
            <Handshake className="mr-2 h-4 w-4" />
            <span className="truncate">{isLoading ? 'Chargement...' : 'Tous les partenaires'}</span>
            {isLoading && <Loader2 className="ml-auto h-4 w-4 animate-spin" />}
        </Button>
    );
  }

  const activePartner = partenaires?.find(p => p.id === activePartnerId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-[200px] justify-between">
            <div className="flex items-center gap-2">
                <Handshake className="h-4 w-4" />
                <span className="truncate">{activePartner ? activePartner.nom : "Tous les partenaires"}</span>
            </div>
            <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[220px]" align="start">
        <DropdownMenuLabel>Choisir un partenaire</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={activePartnerId || 'all'} onValueChange={handleSelect}>
            <DropdownMenuRadioItem value="all">
                Tous les partenaires
            </DropdownMenuRadioItem>
            {(partenaires || []).length > 0 ? (
            partenaires!.map(partenaire => (
                <DropdownMenuRadioItem key={partenaire.id} value={partenaire.id}>
                {partenaire.nom}
                </DropdownMenuRadioItem>
            ))
            ) : (
            <DropdownMenuItem disabled>Aucun partenaire trouvé.</DropdownMenuItem>
            )}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
