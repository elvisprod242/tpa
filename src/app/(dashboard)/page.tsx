
'use client';
import { useEffect, useMemo, useState } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { DashboardClient } from '@/components/dashboard/dashboard-client';
import { getYear, getMonth, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Conducteur, Vehicule, Infraction, Rapport, Invariant, Scp, Partenaire } from '@/lib/types';
import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

const parseFloatWithComma = (value: string | number): number => {
    if (typeof value === 'number') return value;
    if (typeof value !== 'string') return 0;
    return parseFloat(value.replace(',', '.'));
}

export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  const [activeYear, setActiveYear] = useState<string>(new Date().getFullYear().toString());
  
  useEffect(() => {
    const handleStorageChange = () => {
      if (typeof window !== 'undefined') {
        setActivePartnerId(localStorage.getItem('active_partner_id'));
        setActiveYear(localStorage.getItem('active_year') || new Date().getFullYear().toString());
      }
    };
    handleStorageChange();
    window.addEventListener('activePartnerChange', handleStorageChange);
    window.addEventListener('activeYearChange', handleStorageChange);

    return () => {
      window.removeEventListener('activePartnerChange', handleStorageChange);
      window.removeEventListener('activeYearChange', handleStorageChange);
    };
  }, []);

  const conducteursQuery = useMemoFirebase(() => firestore ? collection(firestore, "conducteurs") : null, [firestore]);
  const vehiculesQuery = useMemoFirebase(() => firestore ? collection(firestore, "vehicules") : null, [firestore]);
  const invariantsQuery = useMemoFirebase(() => firestore ? collection(firestore, "invariants") : null, [firestore]);

  const rapportsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    if (activePartnerId) {
      return query(collection(firestore, "rapports"), where("partenaire_id", "==", activePartnerId));
    }
    return collection(firestore, "rapports");
  }, [firestore, activePartnerId]);

  const infractionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    if (activePartnerId) {
      return query(collection(firestore, "infractions"), where("partenaire_id", "==", activePartnerId));
    }
    return collection(firestore, "infractions");
  }, [firestore, activePartnerId]);
  
  const scpsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    if (activePartnerId) {
      return query(collection(firestore, "scps"), where("partenaire_id", "==", activePartnerId));
    }
    return collection(firestore, "scps");
  }, [firestore, activePartnerId]);

  const { data: conducteurs, isLoading: loadingConducteurs } = useCollection<Conducteur>(conducteursQuery);
  const { data: vehicules, isLoading: loadingVehicules } = useCollection<Vehicule>(vehiculesQuery);
  const { data: rapports, isLoading: loadingRapports } = useCollection<Rapport>(rapportsQuery);
  const { data: infractions, isLoading: loadingInfractions } = useCollection<Infraction>(infractionsQuery);
  const { data: invariants, isLoading: loadingInvariants } = useCollection<Invariant>(invariantsQuery);
  const { data: scps, isLoading: loadingScps } = useCollection<Scp>(scpsQuery);

  const dataLoading = userLoading || loadingConducteurs || loadingVehicules || loadingRapports || loadingInfractions || loadingInvariants || loadingScps;

  const dashboardData = useMemo(() => {
    if (dataLoading || !rapports || !infractions || !conducteurs || !scps || !invariants || !vehicules) {
        return {
            totalDrivers: 0,
            totalVehicles: 0,
            infractionsThisYear: 0,
            topDrivers: [],
            infractionsChartData: [],
            scpChartData: [],
            kpiChartData: [],
            infractionTypeChartData: [],
            tempsTravailData: [],
            tempsConduiteData: [],
            tempsReposData: [],
        };
    }
    
    const yearNumber = parseInt(activeYear, 10);
    const infractionsThisYear = infractions.filter(infraction => getYear(parseISO(infraction.date)) === yearNumber);

    const infractionsChartData = Array.from({ length: 12 }, (_, i) => ({
      name: fr.localize?.month(i, { width: 'abbreviated' }) || '',
      total: infractionsThisYear.filter(infraction => getMonth(parseISO(infraction.date)) === i).length,
    }));
    
    const distanceByDriver = rapports.reduce((acc, report) => {
        if (!report.conducteur_id) return acc;
        const distance = parseFloatWithComma(report['Distance (km)']);
        acc[report.conducteur_id] = (acc[report.conducteur_id] || 0) + distance;
        return acc;
    }, {} as Record<string, number>);

    const topDrivers = Object.entries(distanceByDriver)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([driverId, totalDistance]) => {
            const driver = conducteurs.find(d => d.id === driverId);
            return {
                driver,
                totalDistance: Math.round(totalDistance)
            };
        });

    const scpByDriver = new Map<string, number>();
    infractions.forEach(infraction => {
        const rapport = rapports.find(r => r.id === infraction.rapports_id);
        if(!rapport || !rapport.conducteur_id) return;

        const scpRule = scps.find(s => s.invariant_id === rapport.invariant_id && s.type === infraction.type_infraction);
        if(scpRule) {
            const currentPoints = scpByDriver.get(rapport.conducteur_id) || 0;
            scpByDriver.set(rapport.conducteur_id, currentPoints + (scpRule.point_perdu * infraction.nombre));
        }
    });

    const scpChartData = Array.from(scpByDriver.entries())
        .map(([driverId, total]) => {
            const driver = conducteurs.find(d => d.id === driverId);
            return { name: driver ? `${driver.prenom} ${driver.nom}` : 'Inconnu', total };
        })
        .sort((a,b) => b.total - a.total)
        .slice(0, 5);

    const infractionsByInvariant = new Map<string, number>();
    infractionsThisYear.forEach(infraction => {
        const rapport = rapports.find(r => r.id === infraction.rapports_id);
        if (rapport && rapport.invariant_id) {
            infractionsByInvariant.set(rapport.invariant_id, (infractionsByInvariant.get(rapport.invariant_id) || 0) + 1);
        }
    });
    
    const kpiChartData = Array.from(infractionsByInvariant.entries()).map(([invariantId, value], index) => {
        const invariant = invariants.find(i => i.id === invariantId);
        return {
            name: invariant?.titre || 'Inconnu',
            value,
            fill: `hsl(var(--chart-${(index % 5) + 1}))`,
        }
    });

    const infractionTypeData = infractionsThisYear.reduce((acc, infraction) => {
        if(infraction.type_infraction === 'Alerte') acc.alertes++;
        if(infraction.type_infraction === 'Alarme') acc.alarmes++;
        return acc;
    }, { alertes: 0, alarmes: 0});

    const infractionTypeChartData = [
        { name: 'Alertes', value: infractionTypeData.alertes, fill: 'hsl(var(--chart-2))' },
        { name: 'Alarmes', value: infractionTypeData.alarmes, fill: 'hsl(var(--destructive))' },
    ];
    
    const parseTimeToHours = (time: string) => {
        if (!time || typeof time !== 'string') return 0;
        const [h, m, s] = time.split(':').map(Number);
        return (h || 0) + ((m || 0) / 60) + ((s || 0) / 3600);
    }
    
    const monthlyTimeData = (key: keyof Rapport) => Array.from({ length: 12 }, (_, i) => {
        const total = rapports
            .filter(r => getYear(parseISO(r.date)) === yearNumber && getMonth(parseISO(r.date)) === i)
            .reduce((sum, r) => sum + parseTimeToHours(r[key] as string), 0);
        return { name: fr.localize?.month(i, { width: 'abbreviated' }) || '', total: parseFloat(total.toFixed(2)) };
    });

    return {
      totalDrivers: conducteurs.length,
      totalVehicles: vehicules.length,
      infractionsThisYear: infractionsThisYear.length,
      topDrivers: topDrivers,
      infractionsChartData,
      scpChartData,
      kpiChartData,
      infractionTypeChartData,
      tempsTravailData: monthlyTimeData('durée (hh:mm:ss)'),
      tempsConduiteData: monthlyTimeData('temps de conduite (hh:mm:ss)'),
      tempsReposData: monthlyTimeData("temps d'attente (hh:mm:ss)"),
    }
  }, [
    activeYear, 
    dataLoading,
    conducteurs, 
    vehicules, 
    infractions, 
    rapports, 
    scps, 
    invariants,
  ]);

  useEffect(() => {
    if (!userLoading && !user) {
      router.replace('/login');
    }
  }, [user, userLoading, router]);

  if (dataLoading) {
    return (
      <div className="flex h-[calc(100vh-theme(spacing.16))] w-full items-center justify-center bg-background">
        <Image src="/logo.png" alt="TPA Logo" width={80} height={80} className="animate-pulse" />
      </div>
    );
  }

  return <DashboardClient user={user} {...dashboardData} />;
}
