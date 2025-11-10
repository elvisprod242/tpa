

'use client';
import { ScpClient } from "@/components/crud/scp/client";
import { Scp } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import { useUser } from "@/firebase/auth/use-user";
import { useMemoFirebase } from "@/firebase/provider";
import { Loader2 } from "lucide-react";

export default function AjoutScpPage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const scpsCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "scps") : null),
      [firestore, user]
    );

    const { data: scps, isLoading: loadingScps } = useCollection<Scp>(scpsCollection);
    
    if (loadingScps) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <ScpClient data={scps || []} />
        </div>
    )
}
