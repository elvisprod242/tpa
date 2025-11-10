
'use client';
import { useEffect, useState, useMemo } from 'react';
import { Partenaire, Rapport, Conducteur, ObjectifJournalier, TempsTravail } from '@/lib/types';
import { Card, CardContent } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { isWithinInterval, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { MonthSelector } from '../layout/month-selector';
import { DriverReport } from './driver-report';
import { Button } from '../ui/button';
import { Target } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { ObjectifJournalierForm } from './objectif-journalier-form';
import { TempsTravailForm } from '../crud/temps-travail/form';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useUser } from '@/firebase/auth/use-user';

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';
const ACTIVE_YEAR_STORAGE_KEY = 'active_year';
const OBJECTIF_TEMPS_TRAVAIL_STORAGE_KEY = 'objectif_temps_travail_data';

interface TempsTravailClientProps {
    rapports: Rapport[];
    partenaires: Partenaire[];
    conducteurs: Conducteur[];
    analyses: TempsTravail[];
}

export function TempsTravailClient({ rapports, partenaires, conducteurs, analyses }: TempsTravailClientProps) {
    const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
    const [activeYear, setActiveYear] = useState<string | null>(null);
    const [activeMonth, setActiveMonth] = useState<number>(new Date().getMonth());
    const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [objectif, setObjectif] = useState<ObjectifJournalier | null>(null);
    const [isObjectiveModalOpen, setIsObjectiveModalOpen] = useState(false);
    
    const [isAnalyseModalOpen, setIsAnalyseModalOpen] = useState(false);
    const [selectedRapport, setSelectedRapport] = useState<Rapport | undefined>(undefined);
    const [selectedAnalyse, setSelectedAnalyse] = useState<TempsTravail | undefined>(undefined);

    const loadData = () => {
        if (typeof window !== 'undefined') {
            const partnerId = localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY);
            const year = localStorage.getItem(ACTIVE_YEAR_STORAGE_KEY);
            setActivePartnerId(partnerId);
            setActiveYear(year || new Date().getFullYear().toString());
            
            // Load Objectif
            const objectifsData = localStorage.getItem(OBJECTIF_TEMPS_TRAVAIL_STORAGE_KEY);
            if (objectifsData && partnerId) {
                const allObjectifs = JSON.parse(objectifsData) as ObjectifJournalier[];
                const partnerObjectif = allObjectifs.find(o => o.partenaire_id === partnerId);
                setObjectif(partnerObjectif || null);
            } else {
                setObjectif(null);
            }
        }
    };
    
    useEffect(() => {
        setIsMounted(true);
        loadData();
        window.addEventListener('storage', loadData);
        window.addEventListener('activePartnerChange', () => {
            const partnerId = localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY);
            setActivePartnerId(partnerId);
            setSelectedDriverId(null); // Reset driver on partner change
            loadData();
        });
        window.addEventListener('activeYearChange', loadData);

        return () => {
            window.removeEventListener('storage', loadData);
            window.removeEventListener('activePartnerChange', loadData);
            window.removeEventListener('activeYearChange', loadData);
        };
    }, []);

    const filteredDrivers = useMemo(() => {
        if (!activePartnerId) return conducteurs;
        return conducteurs;
    }, [conducteurs, activePartnerId]);

    const driverRapports = useMemo(() => {
        if (!selectedDriverId) return [];
        const targetDate = new Date(parseInt(activeYear || new Date().getFullYear().toString(), 10), activeMonth);
        const monthStart = startOfMonth(targetDate);
        const monthEnd = endOfMonth(targetDate);

        return rapports.filter(r => {
            const reportDate = parseISO(r.date);
            return (
                r.conducteur_id === selectedDriverId &&
                isWithinInterval(reportDate, { start: monthStart, end: monthEnd })
            );
        });
    }, [rapports, selectedDriverId, activeYear, activeMonth]);
    
    const handleObjectiveSuccess = () => {
        setIsObjectiveModalOpen(false);
        loadData();
    }
    
    const handleAnalyseSuccess = () => {
        setIsAnalyseModalOpen(false);
        // No need to call loadData() for analyses as useCollection will update it
    }

    const handleEditAnalyse = (rapport: Rapport, analyse: TempsTravail | undefined) => {
        setSelectedRapport(rapport);
        setSelectedAnalyse(analyse);
        setIsAnalyseModalOpen(true);
    }

    const activePartner = activePartnerId ? partenaires.find(p => p.id === activePartnerId) : null;

    if (!isMounted) {
        return null;
    }

    return (
        <div className="space-y-6">
            <Dialog open={isObjectiveModalOpen} onOpenChange={setIsObjectiveModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{objectif ? "Modifier" : "Définir"} l'objectif de temps de travail</DialogTitle>
                    </DialogHeader>
                    <ObjectifJournalierForm 
                        initialData={objectif} 
                        onSuccess={handleObjectiveSuccess}
                        storageKey={OBJECTIF_TEMPS_TRAVAIL_STORAGE_KEY}
                    />
                </DialogContent>
            </Dialog>

             <Dialog open={isAnalyseModalOpen} onOpenChange={setIsAnalyseModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Analyse du temps de travail</DialogTitle>
                    </DialogHeader>
                    <TempsTravailForm 
                        initialData={selectedAnalyse} 
                        rapport={selectedRapport}
                        onSuccess={handleAnalyseSuccess} 
                    />
                </DialogContent>
            </Dialog>

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <h2 className="text-2xl font-bold tracking-tight font-headline">
                    Rapport de Temps de Travail
                    {activePartner && <span className="text-muted-foreground text-lg"> / {activePartner.nom}</span>}
                    {activeYear && <span className="text-muted-foreground text-lg"> / {activeYear}</span>}
                </h2>
                <div className="flex items-center gap-2">
                    <MonthSelector
                        activeMonth={activeMonth}
                        onMonthChange={setActiveMonth}
                    />
                    <Select onValueChange={setSelectedDriverId} value={selectedDriverId || ''}>
                        <SelectTrigger className="w-[220px]">
                            <SelectValue placeholder="Sélectionner un chauffeur" />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredDrivers.length > 0 ? (
                                filteredDrivers.map(driver => (
                                    <SelectItem key={driver.id} value={driver.id}>
                                        {driver.prenom} {driver.nom}
                                    </SelectItem>
                                ))
                            ) : (
                                <div className="p-2 text-sm text-muted-foreground">Aucun chauffeur.</div>
                            )}
                        </SelectContent>
                    </Select>
                     {activePartnerId && (
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="outline" size="icon" onClick={() => setIsObjectiveModalOpen(true)}>
                                        <Target className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Définir l'objectif journalier</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                     )}
                </div>
            </div>

            {selectedDriverId ? (
                <DriverReport 
                    rapports={driverRapports} 
                    objectif={objectif} 
                    analyses={analyses}
                    onEditAnalyse={handleEditAnalyse}
                />
            ) : (
                <Card>
                    <CardContent className='p-12 text-center text-muted-foreground'>
                        Veuillez sélectionner un chauffeur pour afficher son rapport de temps de travail.
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
