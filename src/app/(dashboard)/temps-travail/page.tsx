
'use client';
import { TempsTravailClient } from "@/components/dashboard/temps-travail-client";
import { Conducteur, Partenaire, Rapport, TempsTravail } from "@/lib/types";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";


export default function TempsTravailPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const rapportsCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "rapports") : null), [firestore, user]);
    const partenairesCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "partenaires") : null), [firestore, user]);
    const conducteursCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "conducteurs") : null), [firestore, user]);
    const analysesCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "temps_travail") : null), [firestore, user]);

    const { data: rapports, isLoading: rapportsLoading } = useCollection<Rapport>(rapportsCollection);
    const { data: partenaires, isLoading: partenairesLoading } = useCollection<Partenaire>(partenairesCollection);
    const { data: conducteurs, isLoading: conducteursLoading } = useCollection<Conducteur>(conducteursCollection);
    const { data: analyses, isLoading: analysesLoading } = useCollection<TempsTravail>(analysesCollection);

    const isLoading = rapportsLoading || partenairesLoading || conducteursLoading || analysesLoading;

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <TempsTravailClient 
                rapports={rapports || []} 
                partenaires={partenaires || []}
                conducteurs={conducteurs || []}
                analyses={analyses || []}
            />
        </div>
    )
}
