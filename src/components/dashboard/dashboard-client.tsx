
'use client';
import { UserProfile } from '@/lib/types';
import { StatCard } from './stat-card';
import { AlertTriangle, Car, Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { TopDrivers } from './recent-reports';
import { InfractionsChart } from './infractions-chart';
import { ScpChart } from './scp-chart';
import { KpiPieChart } from './kpi-pie-chart';
import type { Conducteur } from '@/lib/types';
import { TimeChart } from './time-chart';
import { InfractionTypeChart } from './infraction-type-chart';

type ScpDriverData = {
    name: string;
    total: number;
};

type KpiChartData = {
    name: string;
    value: number;
    fill: string;
};

type TimeChartData = {
  name: string;
  total: number;
};

type TopDriverData = {
  driver?: Conducteur;
  totalDistance: number;
}

type DashboardClientProps = {
  totalDrivers: number;
  totalVehicles: number;
  infractionsThisYear: number;
  topDrivers: TopDriverData[];
  infractionsChartData: { name: string; total: number }[];
  scpChartData: ScpDriverData[];
  kpiChartData: KpiChartData[];
  infractionTypeChartData: KpiChartData[];
  tempsTravailData: TimeChartData[];
  tempsConduiteData: TimeChartData[];
  tempsReposData: TimeChartData[];
  user: UserProfile | null;
};

export function DashboardClient({
  totalDrivers,
  totalVehicles,
  infractionsThisYear,
  topDrivers,
  infractionsChartData,
  scpChartData,
  kpiChartData,
  infractionTypeChartData,
  tempsTravailData,
  tempsConduiteData,
  tempsReposData,
  user,
}: DashboardClientProps) {

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">
          Bonjour, {user?.displayName || 'Utilisateur'} 👋
        </h2>
        <p className="text-muted-foreground">
          Voici un aperçu de vos opérations de transport.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Conducteurs"
          value={totalDrivers.toString()}
          icon={Users}
          description="Nombre total de conducteurs actifs"
        />
        <StatCard
          title="Total Véhicules"
          value={totalVehicles.toString()}
          icon={Car}
          description="Flotte totale de véhicules"
        />
        <StatCard
          title="Infractions (cette année)"
          value={infractionsThisYear.toString()}
          icon={AlertTriangle}
          description="Infractions enregistrées cette année"
        />
      </div>
      
      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
          <Card>
            <CardHeader>
                <CardTitle className="font-headline text-base">Temps de Travail (heures)</CardTitle>
            </CardHeader>
            <CardContent>
                <TimeChart data={tempsTravailData} color="hsl(var(--chart-3))" />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-base">Temps de Conduite (heures)</CardTitle>
            </CardHeader>
            <CardContent>
                <TimeChart data={tempsConduiteData} color="hsl(var(--chart-4))" />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-base">Temps de Repos (heures)</CardTitle>
            </CardHeader>
            <CardContent>
                <TimeChart data={tempsReposData} color="hsl(var(--chart-5))" />
            </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle className='font-headline'>Infractions par Mois</CardTitle>
            <CardDescription>
              Distribution mensuelle des infractions pour l'année sélectionnée.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <InfractionsChart data={infractionsChartData} />
          </CardContent>
        </Card>
        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle className='font-headline'>Top 5 Chauffeurs par Distance</CardTitle>
            <CardDescription>
              Les 5 chauffeurs ayant parcouru le plus de kilomètres.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TopDrivers topDrivers={topDrivers} />
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
         <Card className="col-span-4">
          <CardHeader>
            <CardTitle className='font-headline'>Points Perdus par Chauffeur</CardTitle>
            <CardDescription>
              Classement des chauffeurs ayant perdu le plus de points cette année.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ScpChart data={scpChartData} />
          </CardContent>
        </Card>
         <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle className='font-headline'>Répartition des Infractions (par invariant)</CardTitle>
            <CardDescription>
              Invariants générant le plus d'infractions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <KpiPieChart data={kpiChartData} />
          </CardContent>
        </Card>
      </div>
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-4 lg:col-span-1">
            <CardHeader>
                <CardTitle className='font-headline'>Répartition des Infractions (par type)</CardTitle>
                <CardDescription>
                Proportion des alertes et alarmes.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <InfractionTypeChart data={infractionTypeChartData} />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
