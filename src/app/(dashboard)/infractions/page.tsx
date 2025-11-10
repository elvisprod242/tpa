

'use client';
import { InfractionClient } from "@/components/crud/infractions/client";
import { Infraction } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";

export default function InfractionsPage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const infractionsCollection = useMemoFirebase(
        () => (firestore && user ? collection(firestore, "infractions") : null),
        [firestore, user]
    );
    const { data: infractions, isLoading } = useCollection<Infraction>(infractionsCollection);

    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <InfractionClient data={infractions || []} />
        </div>
    )
}
