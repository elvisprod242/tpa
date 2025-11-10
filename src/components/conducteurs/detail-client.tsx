
'use client';
import { Conducteur, Vehicule, Infraction } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ArrowLeft, Car, User, AlertTriangle, Route, Clock, ShieldCheck } from "lucide-react";
import { StatCard } from "../dashboard/stat-card";
import { InfractionsChart } from "../dashboard/infractions-chart";
import Link from "next/link";
import { Button } from "../ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { format, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

type ConducteurDetailClientProps = {
    conducteur: Conducteur;
    vehicule: Vehicule | null;
    stats: {
        totalDistance: number;
        totalDrivingTime: string;
        totalInfractions: number;
        pointsRestants: number;
    };
    recentInfractions: Infraction[];
    infractionsChartData: { name: string; total: number }[];
}

const getInitials = (displayName?: string | null) => {
    if (!displayName) return 'U';
    const parts = displayName.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return displayName.substring(0, 2).toUpperCase();
};

export function ConducteurDetailClient({
    conducteur,
    vehicule,
    stats,
    recentInfractions,
    infractionsChartData,
}: ConducteurDetailClientProps) {

    return (
        <div className="space-y-6">
            <Button variant="outline" size="sm" asChild>
                <Link href="/conducteurs">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour aux conducteurs
                </Link>
            </Button>
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-1">
                    <CardHeader className="items-center text-center">
                        <Avatar className="w-24 h-24 mb-4 text-3xl">
                            <AvatarImage src={conducteur.photoURL} alt={`${conducteur.prenom} ${conducteur.nom}`} />
                            <AvatarFallback>{getInitials(`${conducteur.prenom} ${conducteur.nom}`)}</AvatarFallback>
                        </Avatar>
                        <CardTitle className="font-headline text-2xl">{conducteur.prenom} {conducteur.nom}</CardTitle>
                        <CardDescription>{conducteur.lieu_travail}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 border-t pt-4">
                        <div className="flex justify-between"><span className="text-muted-foreground">N° Permis:</span> <span className="font-medium">{conducteur.numero_permis}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Catégorie:</span> <span className="font-medium">{conducteur.categorie_permis}</span></div>
                        <div className="flex justify-between"><span className="text-muted-foreground">Clé OBC:</span> <span className="font-mono text-sm bg-muted px-2 py-1 rounded">{conducteur.cle_obc}</span></div>
                    </CardContent>
                    {vehicule && (
                         <CardContent className="border-t pt-4">
                            <h3 className="text-sm font-semibold mb-2">Véhicule Assigné</h3>
                            <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                                <Car className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">{vehicule.nom}</p>
                                    <p className="text-sm text-muted-foreground">{vehicule.immatriculation}</p>
                                </div>
                            </div>
                        </CardContent>
                    )}
                </Card>
                <div className="md:col-span-2 space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <StatCard title="Distance Totale" value={`${stats.totalDistance} km`} icon={Route} description="Distance totale enregistrée" />
                        <StatCard title="Temps de Conduite" value={stats.totalDrivingTime} icon={Clock} description="Temps total de conduite" />
                        <StatCard title="Total Infractions" value={stats.totalInfractions.toString()} icon={AlertTriangle} description="Nombre total d'infractions" />
                        <StatCard title="Points SCP" value={`${stats.pointsRestants} / 12`} icon={ShieldCheck} description="Points restants sur le permis" />
                    </div>
                     <Card>
                        <CardHeader>
                            <CardTitle className="font-headline">Infractions par Mois</CardTitle>
                            <CardDescription>Distribution des infractions du conducteur.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <InfractionsChart data={infractionsChartData} />
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Infractions Récentes</CardTitle>
                    <CardDescription>Les 5 dernières infractions enregistrées pour ce conducteur.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Nombre</TableHead>
                                <TableHead>Mesure</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentInfractions.length > 0 ? recentInfractions.map(infraction => (
                                <TableRow key={infraction.id}>
                                    <TableCell>{format(parseISO(infraction.date), 'd MMMM yyyy', { locale: fr })}</TableCell>
                                    <TableCell>{infraction.type_infraction}</TableCell>
                                    <TableCell>{infraction.nombre}</TableCell>
                                    <TableCell>{infraction.mesure_disciplinaire}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">Aucune infraction trouvée.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
