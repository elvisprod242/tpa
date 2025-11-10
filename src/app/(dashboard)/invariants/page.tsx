
'use client';
import { InvariantClient } from "@/components/crud/invariants/client";
import { Invariant } from "@/lib/types";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, writeBatch, doc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const defaultInvariants: Omit<Invariant, 'id' | 'partenaire_id'>[] = [
    { titre: "Kms parcourus", description: "Kilomètres totaux parcourus." },
    { titre: "Temps de conduite", description: "Durée totale de la conduite." },
    { titre: "Temps de repos", description: "Durée totale des temps de repos." },
    { titre: "Nb non-respect du temps repos journalier", description: "Nombre de non-respects du temps de repos journalier." },
    { titre: "Nb non-respect du temps repos hebdomadaire", description: "Nombre de non-respects du temps de repos hebdomadaire." },
    { titre: "Nb non-respect du temps de conduite journalier alarme", description: "Alarme pour non-respect du temps de conduite journalier." },
    { titre: "Nb non-respect du temps de conduite journalier alerte", description: "Alerte pour non-respect du temps de conduite journalier." },
    { titre: "Nb non-respect du temps de conduite hebdomadaire", description: "Nombre de non-respects du temps de conduite hebdomadaire." },
    { titre: "Nb non-respect du temps de travail journalier", description: "Nombre de non-respects du temps de travail journalier." },
    { titre: "Nb non-respect du temps de travail hebdomadaire", description: "Nombre de non-respects du temps de travail hebdomadaire." },
    { titre: "Accélération brusque alarme", description: "Alarme pour accélération brusque." },
    { titre: "Freinage brusque alarme", description: "Alarme pour freinage brusque." },
    { titre: "Tripotage caméra", description: "Détection de manipulation de la caméra." },
    { titre: "Conduite de nuit alerte", description: "Alerte pour conduite de nuit." },
    { titre: "Conduite de nuit alarme", description: "Alarme pour conduite de nuit." },
    { titre: "Nb Sabotage OBC", description: "Nombre de sabotages de l'ordinateur de bord (OBC)." },
    { titre: "Nb Roue libre", description: "Nombre d'occurrences de conduite en roue libre." },
    { titre: "Conduite continue alerte", description: "Alerte pour conduite continue sans pause." },
    { titre: "Conduite continue alarme", description: "Alarme pour conduite continue sans pause." },
    { titre: "Excès des vitesses alerte", description: "Alerte pour excès de vitesse." },
    { titre: "Excès des vitesses alarme", description: "Alarme pour excès de vitesse." },
    { titre: "Nb Usurpation clé OBC", description: "Nombre d'usurpations de la clé OBC." },
    { titre: "Conduite dangereuse", description: "Détection de conduite dangereuse." }
];


export default function InvariantsPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const [isSeeding, setIsSeeding] = useState(false);

    const invariantsCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "invariants") : null),
      [firestore, user]
    );
    const { data: invariants, isLoading } = useCollection<Invariant>(invariantsCollection);

    useEffect(() => {
        const seedData = async () => {
            const activePartnerId = localStorage.getItem('active_partner_id');
            if (firestore && user && invariants && !isLoading && activePartnerId) {
                
                const partnerInvariants = invariants.filter(inv => inv.partenaire_id === activePartnerId);
                const missingInvariants = defaultInvariants.filter(defaultInv => 
                    !partnerInvariants.some(partnerInv => partnerInv.titre === defaultInv.titre)
                );

                if (missingInvariants.length > 0) {
                    setIsSeeding(true);
                    try {
                        const batch = writeBatch(firestore);
                        const invariantsCol = collection(firestore, 'invariants');
                        missingInvariants.forEach(inv => {
                            const newDocRef = doc(invariantsCol);
                            batch.set(newDocRef, {
                                ...inv,
                                partenaire_id: activePartnerId,
                            });
                        });
                        await batch.commit();
                    } catch (error) {
                        console.error("Error seeding invariants:", error);
                    } finally {
                        setIsSeeding(false);
                    }
                }
            }
        };

        seedData();
    }, [invariants, isLoading, firestore, user]);

    if (isLoading || isSeeding) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                {isSeeding && <span className="ml-4">Mise à jour des invariants...</span>}
            </div>
        );
    }

    return (
        <div className="space-y-4">
           <InvariantClient data={invariants || []} />
        </div>
    )
}
