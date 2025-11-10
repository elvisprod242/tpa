

'use client'
import { useState, useEffect, useMemo } from "react";
import { Trash2, List, LayoutGrid, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/crud/data-table";
import { getColumns } from "./columns";
import type { Infraction, Rapport, Partenaire, Invariant } from "@/lib/types";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Row } from "@tanstack/react-table";
import { InfractionGrid } from "./grid";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { format, getYear, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { useUser } from "@/firebase/auth/use-user";
import { collection, deleteDoc, doc } from "firebase/firestore";

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';
const ACTIVE_YEAR_STORAGE_KEY = 'active_year';

interface InfractionClientProps {
    data: Infraction[];
}

export const InfractionClient: React.FC<InfractionClientProps> = ({
    data,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();

    const [isLoading, setIsLoading] = useState(true);
    const [view, setView] = useState<'list' | 'grid'>('grid');
    const [rowSelection, setRowSelection] = useState({});
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rowsToDelete, setRowsToDelete] = useState<Row<Infraction>[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
    const [activeYear, setActiveYear] = useState<string>(new Date().getFullYear().toString());

    useEffect(() => {
        const handleStorageChange = () => {
             if (typeof window !== 'undefined') {
                setActivePartnerId(localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY));
                setActiveYear(localStorage.getItem(ACTIVE_YEAR_STORAGE_KEY) || new Date().getFullYear().toString());
             }
        }
        handleStorageChange();
        window.addEventListener('activePartnerChange', handleStorageChange);
        window.addEventListener('activeYearChange', handleStorageChange);
        return () => {
            window.removeEventListener('activePartnerChange', handleStorageChange);
            window.removeEventListener('activeYearChange', handleStorageChange);
        }
    }, []);
    
    const rapportsCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'rapports') : null, [firestore, user]);
    const partenairesCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'partenaires') : null, [firestore, user]);
    const invariantsCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'invariants') : null, [firestore, user]);

    const { data: rapports, isLoading: loadingRapports } = useCollection<Rapport>(rapportsCollection);
    const { data: partenaires, isLoading: loadingPartenaires } = useCollection<Partenaire>(partenairesCollection);
    const { data: invariants, isLoading: loadingInvariants } = useCollection<Invariant>(invariantsCollection);
    
    useEffect(() => {
        setIsLoading(loadingRapports || loadingPartenaires || loadingInvariants);
    }, [loadingRapports, loadingPartenaires, loadingInvariants]);
    
    const confirmDelete = (rows: Row<Infraction>[]) => {
        setRowsToDelete(rows);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!firestore) return;
        try {
            const idsToDelete = rowsToDelete.map(row => row.original.id);
            await Promise.all(idsToDelete.map(id => deleteDoc(doc(firestore, 'infractions', id))));
            
            toast({
                title: `${idsToDelete.length} infraction(s) supprimée(s)`,
                description: `La suppression a été effectuée avec succès.`,
            });
            setRowSelection({});
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression des infractions a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setRowsToDelete([]);
        }
    }

    const partnerInfractions = useMemo(() => {
        if (!data) return [];
        
        const yearFilteredData = data.filter(infraction => getYear(parseISO(infraction.date)).toString() === activeYear);

        if (!activePartnerId) return yearFilteredData;

        return yearFilteredData.filter(infraction => infraction.partenaire_id === activePartnerId);
    }, [data, activePartnerId, activeYear]);
    
    const columns = getColumns({ onDelete: (row) => confirmDelete([row]), partenaires: partenaires || [], rapports: rapports || [], invariants: invariants || [] });
    
    const alertes = partnerInfractions.filter(i => i.type_infraction === 'Alerte');
    const alarmes = partnerInfractions.filter(i => i.type_infraction === 'Alarme');

    const renderContent = (infractionsData: Infraction[]) => {
        const selectedRowCount = Object.keys(rowSelection).length;
        
        const getInvariantTitle = (rapportId: string) => {
            if (!rapports || !invariants) return "";
            const rapport = rapports.find(r => r.id === rapportId);
            if (!rapport) return "";
            const invariant = invariants.find(i => i.id === rapport.invariant_id);
            return invariant ? invariant.titre : "";
        };

        const filteredData = infractionsData.filter(infraction => {
            const dateFormatted = format(new Date(infraction.date), "d MMMM yyyy", { locale: fr });
            const invariantTitle = getInvariantTitle(infraction.rapports_id);
            const lowerCaseSearchTerm = searchTerm.toLowerCase();

            return (
                dateFormatted.toLowerCase().includes(lowerCaseSearchTerm) ||
                invariantTitle.toLowerCase().includes(lowerCaseSearchTerm) ||
                infraction.type_infraction.toLowerCase().includes(lowerCaseSearchTerm) ||
                infraction.mesure_disciplinaire.toLowerCase().includes(lowerCaseSearchTerm)
            );
        });

        return (
            <div>
                 <div className="flex justify-between items-center mb-4">
                    <Input
                        placeholder="Rechercher une infraction..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        className="max-w-sm"
                    />
                    <div className="flex items-center gap-2">
                        {selectedRowCount > 0 && view === 'list' && (
                            <Button variant="destructive" onClick={() => {
                                const selectedRows = data.filter((_, index) => rowSelection[index as keyof typeof rowSelection]).map(c => ({original: c})) as Row<Infraction>[]
                                confirmDelete(selectedRows);
                            }}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Supprimer ({selectedRowCount})
                            </Button>
                        )}
                        <div className="flex items-center gap-2 border rounded-md p-1">
                            <Button variant={view === 'list' ? 'secondary' : 'ghost'} size="icon" onClick={() => setView('list')}>
                                <List className="h-4 w-4" />
                            </Button>
                            <Button variant={view === 'grid' ? 'secondary' : 'ghost'} size="icon" onClick={() => setView('grid')}>
                                <LayoutGrid className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            
                <div>
                    {view === 'list' ? (
                        <Card>
                            <CardContent>
                                <DataTable 
                                    searchKey="type_infraction"
                                    columns={columns} 
                                    data={filteredData}
                                    rowSelection={rowSelection}
                                    setRowSelection={setRowSelection}
                                    hideSearch
                                />
                            </CardContent>
                        </Card>
                    ) : (
                        <InfractionGrid
                            data={filteredData} 
                            onDelete={(infraction) => confirmDelete([{original: infraction} as Row<Infraction>])}
                            partenaires={partenaires || []}
                            rapports={rapports || []}
                            invariants={invariants || []}
                        />
                    )}
                </div>
            </div>
        )
    }
    
    if (isLoading) {
        return (
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        );
    }

    return (
        <>
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement {rowsToDelete.length} infraction(s).
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                        Supprimer
                    </AlertDialogAction>
                </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

             <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold tracking-tight font-headline">
                    Gestion des Infractions
                </h2>
            </div>
            
             <Tabs defaultValue="alertes" onValueChange={() => {setSearchTerm(''); setRowSelection({})}}>
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="alertes">Alertes ({alertes.length})</TabsTrigger>
                    <TabsTrigger value="alarmes">Alarmes ({alarmes.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="alertes" className="pt-4">
                    {renderContent(alertes)}
                </TabsContent>
                <TabsContent value="alarmes" className="pt-4">
                    {renderContent(alarmes)}
                </TabsContent>
            </Tabs>
        </>
    )
}
