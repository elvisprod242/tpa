
'use client';

import { useMemo } from "react";
import type { Conducteur, Rapport, Infraction, Vehicule, Scp } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { ConducteurDetailClient } from "@/components/conducteurs/detail-client";
import { getMonth, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useFirestore, useUser, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import React from "react";

export default function ConducteurDetailPage({ params }: { params: { conducteurId: string } }) {
    const firestore = useFirestore();
    const { user } = useUser();
    
    const conducteurId = React.use(params).conducteurId;

    // Fetch conducteur
    const conducteurDocRef = useMemoFirebase(
        () => (firestore && conducteurId ? doc(firestore, "conducteurs", conducteurId) : null),
        [firestore, conducteurId]
    );
    const { data: conducteur, isLoading: loadingConducteur } = useDoc<Conducteur>(conducteurDocRef);

    // Fetch vehicule
    const vehiculesQuery = useMemoFirebase(
        () => (firestore && conducteurId ? query(collection(firestore, "vehicules"), where("conducteur_id", "==", conducteurId)) : null),
        [firestore, conducteurId]
    );
    const { data: vehicules, isLoading: loadingVehicules } = useCollection<Vehicule>(vehiculesQuery);
    const vehicule = vehicules && vehicules.length > 0 ? vehicules[0] : null;

    // Fetch rapports
    const rapportsQuery = useMemoFirebase(
        () => (firestore && conducteurId ? query(collection(firestore, "rapports"), where("conducteur_id", "==", conducteurId)) : null),
        [firestore, conducteurId]
    );
    const { data: rapports, isLoading: loadingRapports } = useCollection<Rapport>(rapportsQuery);

    // Fetch infractions
    const rapportIds = useMemo(() => rapports?.map(r => r.id) || [], [rapports]);
    const infractionsQuery = useMemoFirebase(
        () => (firestore && rapportIds.length > 0 ? query(collection(firestore, "infractions"), where("rapports_id", "in", rapportIds)) : null),
        [firestore, rapportIds]
    );
    const { data: infractions, isLoading: loadingInfractions } = useCollection<Infraction>(infractionsQuery);
    
    // Fetch all SCPs
    const scpsCollection = useMemoFirebase(
        () => (firestore ? collection(firestore, "scps") : null),
        [firestore]
    );
    const { data: scps, isLoading: loadingScps } = useCollection<Scp>(scpsCollection);

    const loading = loadingConducteur || loadingVehicules || loadingRapports || loadingInfractions || loadingScps;
    
    const stats = useMemo(() => {
        if (!rapports || !infractions || !scps) return { totalDistance: 0, totalDrivingTime: '0h 0m', totalInfractions: 0, pointsRestants: 12 };
        
        const totalDistance = rapports.reduce((acc, r) => acc + parseFloat(r['Distance (km)'].replace(',', '.')), 0);
        
        const totalDrivingTimeSeconds = rapports.reduce((acc, r) => {
            const parts = r['temps de conduite (hh:mm:ss)'].split(':').map(Number);
            return acc + (parts[0] * 3600) + (parts[1] * 60) + (parts[2] || 0);
        }, 0);
        
        const hours = Math.floor(totalDrivingTimeSeconds / 3600);
        const minutes = Math.floor((totalDrivingTimeSeconds % 3600) / 60);

        const totalPointsPerdus = infractions.reduce((acc, infraction) => {
            const rapport = rapports.find(r => r.id === infraction.rapports_id);
            if(!rapport) return acc;
            const scpRule = scps.find(s => s.invariant_id === rapport.invariant_id && s.type === infraction.type_infraction);
            if (scpRule) {
                return acc + ((scpRule.point_perdu || 0) * infraction.nombre);
            }
            return acc;
        }, 0);

        return {
            totalDistance: Math.round(totalDistance),
            totalDrivingTime: `${hours}h ${minutes}m`,
            totalInfractions: infractions.length,
            pointsRestants: 12 - totalPointsPerdus
        }
    }, [rapports, infractions, scps]);

    const infractionsChartData = useMemo(() => {
        if (!infractions) return [];
        return Array.from({ length: 12 }, (_, i) => ({
            name: fr.localize?.month(i, { width: 'abbreviated' }) || '',
            total: infractions.filter(infraction => getMonth(parseISO(infraction.date)) === i).length,
        }));
    }, [infractions]);

    if (loading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    if (!conducteur) {
        return (
             <div className="flex h-full w-full items-center justify-center">
                <p>Conducteur non trouvé.</p>
            </div>
        )
    }
    
    return (
        <ConducteurDetailClient
            conducteur={conducteur}
            vehicule={vehicule}
            stats={stats}
            recentInfractions={(infractions || []).slice(0, 5)}
            infractionsChartData={infractionsChartData}
        />
    )
}
