
'use client';
import { ConducteurClient } from "@/components/crud/conducteurs/client";
import { Conducteur } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";

export default function ConducteursPage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const conducteursCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "conducteurs") : null),
      [firestore, user]
    );
    const { data: conducteurs, isLoading } = useCollection<Conducteur>(conducteursCollection);

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <ConducteurClient data={conducteurs || []} />
        </div>
    )
}
