

'use client';
import { VehiculeClient } from "@/components/crud/vehicules/client";
import { Vehicule } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";


export default function VehiculesPage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const vehiculesCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "vehicules") : null),
      [firestore, user]
    );
    const { data: vehicules, isLoading } = useCollection<Vehicule>(vehiculesCollection);
    
    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <VehiculeClient data={vehicules || []} />
        </div>
    )
}

    