
'use client';
import { ProcedureClient } from "@/components/crud/procedures/client";
import { Procedure } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, query, where } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function ProceduresPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
    
    useEffect(() => {
        const handleStorageChange = () => {
             if (typeof window !== 'undefined') {
                setActivePartnerId(localStorage.getItem('active_partner_id'));
             }
        }
        handleStorageChange();
        window.addEventListener('activePartnerChange', handleStorageChange);
        return () => window.removeEventListener('activePartnerChange', handleStorageChange);
    }, []);

    const proceduresQuery = useMemoFirebase(
      () => {
        if (!firestore || !user) return null;
        if (activePartnerId) {
            return query(collection(firestore, "procedures"), where("partenaire_id", "==", activePartnerId));
        }
        // If no partner is selected, we might want to return all or none. Let's return none for a cleaner UI.
        return null; 
      },
      [firestore, user, activePartnerId]
    );

    const { data: procedures, isLoading } = useCollection<Procedure>(proceduresQuery);
    
    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <ProcedureClient data={procedures || []} />
        </div>
    )
}
