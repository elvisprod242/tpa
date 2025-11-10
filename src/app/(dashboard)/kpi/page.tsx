'use client';
import { KpiClient } from "@/components/kpi/kpi-client";
import { Rapport, Infraction, Invariant, Objectif } from "@/lib/types";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { Loader2 } from "lucide-react";


export default function KpiPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const rapportsCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "rapports") : null), [firestore, user]);
    const infractionsCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "infractions") : null), [firestore, user]);
    const invariantsCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "invariants") : null), [firestore, user]);
    const objectifsCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "objectifs") : null), [firestore, user]);

    const { data: rapports, isLoading: rapportsLoading } = useCollection<Rapport>(rapportsCollection);
    const { data: infractions, isLoading: infractionsLoading } = useCollection<Infraction>(infractionsCollection);
    const { data: invariants, isLoading: invariantsLoading } = useCollection<Invariant>(invariantsCollection);
    const { data: objectifs, isLoading: objectifsLoading } = useCollection<Objectif>(objectifsCollection);

    const isLoading = rapportsLoading || infractionsLoading || invariantsLoading || objectifsLoading;

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <KpiClient 
                rapports={rapports || []} 
                infractions={infractions || []}
                invariants={invariants || []}
                objectifs={objectifs || []}
            />
        </div>
    )
}
