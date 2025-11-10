
'use client';
import { ControleCabineClient } from "@/components/crud/controle-cabine/client";
import { ControleCabine } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";

export default function ControleCabinePage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const controlesCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "controle_cabine") : null),
      [firestore, user]
    );
    const { data: controles, isLoading } = useCollection<ControleCabine>(controlesCollection);
    
    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <ControleCabineClient data={controles || []} />
        </div>
    )
}
