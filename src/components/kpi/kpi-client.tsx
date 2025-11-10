
'use client';
import React, { useEffect, useState, useMemo } from 'react';
import { Rapport, Infraction, Invariant, Objectif } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { getYear, getMonth, parseISO, format, getDaysInYear, getDaysInMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { MonthSelector } from '../layout/month-selector';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

interface KpiClientProps {
    rapports: Rapport[];
    infractions: Infraction[];
    invariants: Invariant[];
    objectifs: Objectif[];
}

const parseFloatWithComma = (value: string | number): number => {
    if (typeof value === 'number') return value;
    if (typeof value !== 'string') return 0;
    return parseFloat(value.replace(',', '.'));
}

const parseTimeToSeconds = (time: string): number => {
    if (!time || typeof time !== 'string') return 0;
    const parts = time.split(':').map(Number);
    if (parts.length === 3) {
        return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    if (parts.length === 2) {
        return parts[0] * 3600 + parts[1] * 60;
    }
    return 0;
};

const parseTimeToHours = (timeInSeconds: number): number => {
    return parseFloat((timeInSeconds / 3600).toFixed(2));
};


export function KpiClient({ rapports, infractions, invariants, objectifs }: KpiClientProps) {
    const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
    const [activeYear, setActiveYear] = useState<string>(new Date().getFullYear().toString());
    const [activeMonth, setActiveMonth] = useState<number>(new Date().getMonth());
    const [isMounted, setIsMounted] = useState(false);
    const [view, setView] = useState<'monthly' | 'yearly'>('monthly');

    const loadData = () => {
        if (typeof window !== 'undefined') {
            const partnerId = localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY);
            const year = localStorage.getItem('active_year') || new Date().getFullYear().toString();
            setActivePartnerId(partnerId);
            setActiveYear(year);
        }
    };
    
    useEffect(() => {
        setIsMounted(true);
        loadData();
        window.addEventListener('storage', loadData);
        window.addEventListener('activePartnerChange', loadData);
        window.addEventListener('activeYearChange', () => {
            const year = localStorage.getItem('active_year') || new Date().getFullYear().toString();
            setActiveYear(year);
        });

        return () => {
            window.removeEventListener('storage', loadData);
            window.removeEventListener('activePartnerChange', loadData);
            window.removeEventListener('activeYearChange', loadData);
        }
    }, []);

    const kpiData = useMemo(() => {
        const partnerInvariants = activePartnerId ? invariants.filter(i => i.partenaire_id === activePartnerId) : invariants;
        const partnerObjectifs = activePartnerId ? objectifs.filter(o => o.partenaire_id === activePartnerId) : objectifs;

        const kpiConfig = [
            { id: 'kms_parcourus', label: 'Kms parcourus' },
            { id: 'temps_conduite', label: 'Temps de conduite' },
            { id: 'temps_repos', label: 'Temps de repos' },
            { id: "Nb non-respect du temps repos journalier", isInfraction: true },
            { id: "Nb non-respect du temps repos hebdomadaire", isInfraction: true },
            { id: "Nb non-respect du temps de conduite journalier alarme", isInfraction: true, type: "Alarme" },
            { id: "Nb non-respect du temps de conduite journalier alerte", isInfraction: true, type: "Alerte" },
            { id: "Nb non-respect du temps de conduite hebdomadaire", isInfraction: true },
            { id: "Nb non-respect du temps de travail journalier", isInfraction: true },
            { id: "Nb non-respect du temps de travail hebdomadaire", isInfraction: true },
            { id: "Accélération brusque alarme", isInfraction: true, type: "Alarme" },
            { id: "Freinage brusque alarme", isInfraction: true, type: "Alarme" },
            { id: "Tripotage caméra", isInfraction: true },
            { id: "Conduite de nuit alerte", isInfraction: true, type: "Alerte" },
            { id: "Conduite de nuit alarme", isInfraction: true, type: "Alarme" },
            { id: "Nb Sabotage OBC", isInfraction: true },
            { id: "Nb Roue libre", isInfraction: true },
            { id: "Conduite continue alerte", isInfraction: true, type: "Alerte" },
            { id: "Conduite continue alarme", isInfraction: true, type: "Alarme" },
            { id: "Excès des vitesses alerte", isInfraction: true, type: "Alerte" },
            { id: "Excès des vitesses alarme", isInfraction: true, type: "Alarme" },
            { id: "Nb Usurpation clé OBC", isInfraction: true },
            { id: "Conduite dangereuse", isInfraction: true }
        ].map(item => ({...item, label: item.label || item.id}));

        const baseRapports = activePartnerId ? rapports.filter(r => r.partenaire_id === activePartnerId) : rapports;
        const filteredRapports = baseRapports.filter(r => {
            const d = parseISO(r.date);
            return getYear(d) === parseInt(activeYear, 10) &&
                   (view === 'yearly' || getMonth(d) === activeMonth);
        });

        const baseInfractions = activePartnerId ? infractions.filter(i => i.partenaire_id === activePartnerId) : infractions;
        const filteredInfractions = baseInfractions.filter(i => {
            const d = parseISO(i.date);
            return getYear(d) === parseInt(activeYear, 10) &&
                   (view === 'yearly' || getMonth(d) === activeMonth);
        });
        
        return kpiConfig.map(row => {
            let value: string | number = 0;
            let objectifDisplay = '0';
            
            const invariantForKpi = partnerInvariants.find(inv => inv.titre === row.label);
            
            if (row.isInfraction) {
                value = filteredInfractions
                    .filter(inf => {
                        const rapport = rapports.find(r => r.id === inf.rapports_id);
                        const invariant = invariants.find(i => i.id === rapport?.invariant_id);
                        let typeMatch = true;
                        if(row.type) {
                            typeMatch = inf.type_infraction === row.type;
                        }
                        return invariant?.titre === row.label && typeMatch;
                    })
                    .reduce((acc, inf) => acc + inf.nombre, 0);
            } else {
                 switch (row.id) {
                    case 'kms_parcourus':
                        value = filteredRapports.reduce((acc, r) => acc + parseFloatWithComma(r['Distance (km)']), 0).toFixed(0);
                        break;
                    case 'temps_conduite':
                        value = parseTimeToHours(filteredRapports.reduce((acc, r) => acc + parseTimeToSeconds(r['temps de conduite (hh:mm:ss)']), 0));
                        break;
                    case 'temps_repos':
                        value = parseTimeToHours(filteredRapports.reduce((acc, r) => acc + parseTimeToSeconds(r["temps d'attente (hh:mm:ss)"]), 0));
                        break;
                }
            }

            if(invariantForKpi){
                const objectifsForInvariant = activePartnerId 
                    ? partnerObjectifs.filter(o => o.invariant_id === invariantForKpi.id)
                    : objectifs.filter(o => o.invariant_id === invariantForKpi.id);

                const objectifData = objectifsForInvariant[0]; // Take the first one if multiple exist

                if (objectifData) {
                    let calculatedTarget = objectifData.cible;
                     if (view === 'yearly') {
                        if (objectifData.frequence === 'Journalier') {
                            calculatedTarget *= getDaysInYear(new Date(parseInt(activeYear), 0, 1));
                        } else if (objectifData.frequence === 'Mensuel') {
                            calculatedTarget *= 12;
                        }
                    } else {
                         if (objectifData.frequence === 'Journalier') {
                            calculatedTarget *= getDaysInMonth(new Date(parseInt(activeYear), activeMonth));
                        }
                    }
                    objectifDisplay = `${calculatedTarget} ${objectifData.unite || ''}`.trim();
                } else {
                     objectifDisplay = 'N/A';
                }
            } else {
                 objectifDisplay = 'N/A';
            }

            return { 
                id: row.id, 
                label: row.label, 
                value: typeof value === 'string' ? parseFloat(value) : value,
                objectif: objectifDisplay,
                commentaire: '', 
            };
        });

    }, [activePartnerId, activeYear, activeMonth, view, rapports, infractions, invariants, objectifs]);


    if (!isMounted) {
        return null;
    }
    
    const tableHeaderLabel = view === 'monthly'
        ? format(new Date(parseInt(activeYear), activeMonth), 'MMM-yy', { locale: fr })
        : `Année ${activeYear}`;

    return (
        <Tabs defaultValue="monthly" value={view} onValueChange={(v) => setView(v as 'monthly' | 'yearly')}>
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Tableau de Bord KPI</CardTitle>
                            <CardDescription>Suivi des indicateurs de performance clés.</CardDescription>
                        </div>
                         <div className="flex items-center gap-2">
                             <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="monthly">Mensuel</TabsTrigger>
                                <TabsTrigger value="yearly">Annuel</TabsTrigger>
                            </TabsList>
                            {view === 'monthly' && (
                                <MonthSelector activeMonth={activeMonth} onMonthChange={setActiveMonth} />
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                     <div className="relative w-full overflow-auto border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[400px]">Élément KPI</TableHead>
                                    <TableHead className="text-right capitalize">{tableHeaderLabel}</TableHead>
                                    <TableHead className="text-right">Objectif {view === 'monthly' ? 'mensuel' : 'annuel'}</TableHead>
                                    <TableHead>Commentaire</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {kpiData.length > 0 ? kpiData.map((row) => (
                                    <TableRow key={row.id}>
                                        <TableCell className="font-medium">{row.label}</TableCell>
                                        <TableCell className={`text-right font-semibold ${row.value > 0 && row.objectif === '0' ? 'text-destructive' : ''}`}>{row.value}</TableCell>
                                        <TableCell className="text-right text-muted-foreground">{row.objectif}</TableCell>
                                        <TableCell>
                                            {/* Placeholder for comments */}
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center h-24">Aucune donnée pour cette période.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </Tabs>
    );
}
