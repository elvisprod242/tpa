
'use client';
import { RapportClient } from "@/components/crud/rapports/client";
import { Rapport } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";

export default function RapportsPage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const rapportsCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "rapports") : null),
      [firestore, user]
    );
    const { data: rapports, isLoading } = useCollection<Rapport>(rapportsCollection);

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <RapportClient data={rapports || []} />
        </div>
    )
}
