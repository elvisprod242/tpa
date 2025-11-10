

'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { ArrowRight, User, Shield, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Infraction, Rapport, Conducteur, Invariant, Scp } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { useUser } from '@/firebase/auth/use-user';
import { collection, query, where } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { getYear, parseISO, format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ScpPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const [activeYear, setActiveYear] = useState<string>(new Date().getFullYear().toString());
    const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
    const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);

    const conducteursCollection = useMemoFirebase(() => (firestore ? collection(firestore, "conducteurs") : null), [firestore]);
    const { data: conducteurs, isLoading: loadingConducteurs } = useCollection<Conducteur>(conducteursCollection);
    
    const partnerScpsQuery = useMemoFirebase(() => (firestore && activePartnerId ? query(collection(firestore, "scps"), where("partenaire_id", "==", activePartnerId)) : null), [firestore, activePartnerId]);
    const { data: partnerScps, isLoading: loadingScps } = useCollection<Scp>(partnerScpsQuery);

    // Only create the collection reference when firestore and an authenticated user are available.
    // This prevents unauthenticated list/read attempts while auth state is still null.
    const invariantsCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "invariants") : null), [firestore, user]);
    const { data: allInvariants, isLoading: loadingInvariants } = useCollection<Invariant>(invariantsCollection);

    const rapportsCollection = useMemoFirebase(() => (firestore ? collection(firestore, "rapports") : null), [firestore]);
    const { data: allRapports, isLoading: loadingRapports } = useCollection<Rapport>(rapportsCollection);
    
    const partnerInfractionsQuery = useMemoFirebase(() => {
        if (!firestore || !activePartnerId) return null;
        return query(collection(firestore, "infractions"), where("partenaire_id", "==", activePartnerId));
    }, [firestore, activePartnerId]);
    const { data: partnerInfractions, isLoading: loadingInfractions } = useCollection<Infraction>(partnerInfractionsQuery);


    useEffect(() => {
         const handleStorageChange = () => {
             if (typeof window !== 'undefined') {
                const year = localStorage.getItem('active_year') || new Date().getFullYear().toString();
                setActiveYear(year);
                const partnerId = localStorage.getItem('active_partner_id');
                setActivePartnerId(partnerId);
                if(activePartnerId !== partnerId) {
                  setSelectedDriverId(null);
                }
             }
        }
        handleStorageChange();
        window.addEventListener('activeYearChange', handleStorageChange);
        window.addEventListener('activePartnerChange', handleStorageChange);
        
        return () => {
            window.removeEventListener('activeYearChange', handleStorageChange);
            window.removeEventListener('activePartnerChange', handleStorageChange);
        }
    }, [activePartnerId]);

    const driverInfractionsThisYear = useMemo(() => {
        if (!partnerInfractions || !selectedDriverId) return [];

        const yearNum = parseInt(activeYear, 10);
        
        return partnerInfractions.filter(inf => {
            const reportDate = parseISO(inf.date);
            const rapport = allRapports?.find(r => r.id === inf.rapports_id);
            return rapport?.conducteur_id === selectedDriverId && getYear(reportDate) === yearNum;
        });
    }, [partnerInfractions, selectedDriverId, activeYear, allRapports]);


    const driverStatus = useMemo(() => {
        if (!driverInfractionsThisYear || !partnerScps || !allRapports) return { totalPointsPerdus: 0, totalInfractions: 0, pointsRestants: 12, status: 'safe' };
        
        const totalInfractionsCount = driverInfractionsThisYear.reduce((acc, inf) => acc + (inf.nombre || 1), 0);

        const totalPointsPerdus = driverInfractionsThisYear.reduce((acc, infraction) => {
            const rapport = allRapports?.find(r => r.id === infraction.rapports_id);
            if (!rapport) return acc;
            
            const scpRule = partnerScps?.find(s => 
                s.invariant_id === rapport.invariant_id && 
                s.type.toLowerCase() === infraction.type_infraction.toLowerCase()
            );
            return acc + (scpRule ? (scpRule.point_perdu || 0) * (infraction.nombre || 1) : 0);
        }, 0);

        const pointsRestants = 12 - totalPointsPerdus;
        
        let status: 'safe' | 'warning' | 'danger' = 'safe';
        if (pointsRestants <= 5) {
            status = 'danger';
        } else if (pointsRestants <= 10) {
            status = 'warning';
        }

        return {
            totalPointsPerdus,
            totalInfractions: totalInfractionsCount,
            pointsRestants,
            status,
        };
    }, [driverInfractionsThisYear, partnerScps, allRapports]);

    const isLoading = loadingConducteurs || loadingScps || loadingInvariants || loadingRapports || loadingInfractions;

    const infractionsWithDetails = useMemo(() => {
        if (isLoading || !selectedDriverId) return [];

        return driverInfractionsThisYear.map(infraction => {
            const rapport = allRapports?.find(r => r.id === infraction.rapports_id);
            if (!rapport) return null;

            const invariant = allInvariants?.find(inv => inv.id === rapport.invariant_id);
            const scpRule = partnerScps?.find(s => 
                s.invariant_id === rapport.invariant_id && 
                s.type.toLowerCase() === infraction.type_infraction.toLowerCase()
            );
            const pointsPerdus = scpRule ? (scpRule.point_perdu || 0) * (infraction.nombre || 1) : 0;

            return {
                ...infraction,
                invariantTitle: invariant?.titre || "N/A",
                sanction: scpRule?.sanction || infraction.mesure_disciplinaire,
                pointsPerdus: pointsPerdus
            };
        }).filter(Boolean).sort((a,b) => parseISO(b!.date).getTime() - parseISO(a!.date).getTime());
    }, [driverInfractionsThisYear, allRapports, allInvariants, partnerScps, isLoading, selectedDriverId]);


    const renderDriverBreakdown = () => {
        if (!selectedDriverId) {
             return (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <User className="h-12 w-12" />
                    <p>Veuillez sélectionner un chauffeur pour voir ses infractions.</p>
                </div>
            );
        }

        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <p>Chargement des infractions...</p>
                </div>
            );
        }

        if (infractionsWithDetails.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <p>Aucune infraction à afficher pour ce chauffeur cette année.</p>
                </div>
            );
        }

        return (
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Invariant</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead className="text-center">Nombre</TableHead>
                            <TableHead>Sanction</TableHead>
                            <TableHead className="text-right">Points Perdus</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {infractionsWithDetails.map((infraction) => (
                           <TableRow key={infraction!.id}>
                                <TableCell>{format(parseISO(infraction!.date), "d MMM yyyy", { locale: fr })}</TableCell>
                                <TableCell className="font-medium">{infraction!.invariantTitle}</TableCell>
                                <TableCell>
                                    <Badge variant={infraction!.type_infraction === 'Alarme' ? 'destructive' : 'secondary'}>{infraction!.type_infraction}</Badge>
                                </TableCell>
                                <TableCell className="text-center">
                                    {infraction!.nombre}
                                </TableCell>
                                <TableCell>{infraction!.sanction}</TableCell>
                                <TableCell className="text-right font-bold text-destructive">
                                    {infraction!.pointsPerdus > 0 ? `-${infraction!.pointsPerdus}` : '0'}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }
    
    if (loadingConducteurs) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight font-headline">Suivi Annuel des Infractions</h2>
                    <p className="text-muted-foreground">Analyse des infractions par chauffeur et par invariant.</p>
                </div>
                 <div className="flex items-center gap-2">
                    <Select onValueChange={setSelectedDriverId} value={selectedDriverId || ''}>
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Choisir un chauffeur..." />
                        </SelectTrigger>
                        <SelectContent>
                            {(conducteurs || []).map(driver => (
                                <SelectItem key={driver.id} value={driver.id}>
                                    {driver.prenom} {driver.nom}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button asChild>
                        <Link href="/ajout-scp">
                            Gérer les Sanctions
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </div>
            
            {driverStatus && selectedDriverId && (
                <Card className={cn(
                    "border-l-4",
                    driverStatus.status === 'safe' && "border-green-500",
                    driverStatus.status === 'warning' && "border-yellow-500",
                    driverStatus.status === 'danger' && "border-red-500",
                )}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className={cn(
                                "h-6 w-6",
                                driverStatus.status === 'safe' && "text-green-500",
                                driverStatus.status === 'warning' && "text-yellow-500",
                                driverStatus.status === 'danger' && "text-red-500",
                            )}/>
                            Statut du Chauffeur
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-3 gap-4">
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
                            <span className="text-sm text-muted-foreground">Points Restants</span>
                            <span className="text-3xl font-bold">{driverStatus.pointsRestants} / 12</span>
                        </div>
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
                             <span className="text-sm text-muted-foreground">Points Perdus</span>
                             <span className="text-3xl font-bold text-destructive">{driverStatus.totalPointsPerdus}</span>
                        </div>
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg">
                             <span className="text-sm text-muted-foreground">Total Infractions</span>
                            <span className="text-3xl font-bold">{driverStatus.totalInfractions}</span>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Détail des Infractions</CardTitle>
                    <CardDescription>Infractions pour le chauffeur et l'année sélectionnés.</CardDescription>
                </CardHeader>
                <CardContent>
                   {renderDriverBreakdown()}
                </CardContent>
            </Card>
        </div>
    )
}
