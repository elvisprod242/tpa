
'use client';
import { EquipementClient } from "@/components/crud/equipements/client";
import { Equipement, Vehicule } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";


export default function EquipementsPage() {
    const firestore = useFirestore();
    const { user } = useUser();

    const equipementsCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "equipements") : null),
      [firestore, user]
    );
    const vehiculesCollection = useMemoFirebase(
        () => (firestore && user ? collection(firestore, 'vehicules') : null),
        [firestore, user]
    );
    
    const { data: allEquipements, isLoading: loadingEquipements } = useCollection<Equipement>(equipementsCollection);
    const { data: vehicules, isLoading: loadingVehicules } = useCollection<Vehicule>(vehiculesCollection);

    if (loadingEquipements || loadingVehicules) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <EquipementClient data={allEquipements || []} vehicules={vehicules || []} />
        </div>
    )
}
