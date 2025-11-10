
'use client'
import { useState, useEffect } from "react";
import { Plus, Trash2, List, LayoutGrid, Loader2, FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/crud/data-table";
import { getColumns } from "./columns";
import type { Rapport, Conducteur, Partenaire, Invariant, Infraction } from "@/lib/types";
import { RapportForm } from "./form";
import { InfractionForm } from "../infractions/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { RapportGrid } from "./grid";
import { ExcelImportDialog } from "./import-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useCollection } from "@/firebase";
import { collection, deleteDoc, doc, addDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase/provider";
import { useUser } from "@/firebase/auth/use-user";

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

interface RapportClientProps {
    data: Rapport[];
}

export const RapportClient: React.FC<RapportClientProps> = ({
    data,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();
    
    const [isLoading, setIsLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingRapport, setEditingRapport] = useState<Rapport | undefined>(undefined);
    const [view, setView] = useState<'grid' | 'grid'>('grid');
    const [rowSelection, setRowSelection] = useState({});
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rowsToDelete, setRowsToDelete] = useState<Row<Rapport>[]>([]);
    const [isImporting, setIsImporting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isInfractionFormOpen, setIsInfractionFormOpen] = useState(false);
    const [selectedRapportForInfraction, setSelectedRapportForInfraction] = useState<Rapport | undefined>(undefined);
    const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
    
    const conducteursCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'conducteurs') : null, [firestore, user]);
    const partenairesCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'partenaires') : null, [firestore, user]);
    const invariantsCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'invariants') : null, [firestore, user]);
    const infractionsCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'infractions') : null, [firestore, user]);

    const { data: conducteurs, isLoading: loadingConducteurs } = useCollection<Conducteur>(conducteursCollection);
    const { data: partenaires, isLoading: loadingPartenaires } = useCollection<Partenaire>(partenairesCollection);
    const { data: invariants, isLoading: loadingInvariants } = useCollection<Invariant>(invariantsCollection);
    const { data: infractions, isLoading: loadingInfractions } = useCollection<Infraction>(infractionsCollection);

    useEffect(() => {
        const handlePartnerChange = () => {
            if (typeof window !== 'undefined') {
                setActivePartnerId(localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY));
            }
        }
        handlePartnerChange();
        window.addEventListener('activePartnerChange', handlePartnerChange);
        return () => window.removeEventListener('activePartnerChange', handlePartnerChange);
    }, []);

    useEffect(() => {
        setIsLoading(loadingConducteurs || loadingPartenaires || loadingInvariants || loadingInfractions);
    }, [loadingConducteurs, loadingPartenaires, loadingInvariants, loadingInfractions]);

    const handleAddClick = () => {
        setIsEditing(false);
        setEditingRapport(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (rapport: Rapport) => {
        setIsEditing(true);
        setEditingRapport(rapport);
        setOpen(true);
    }
    
    const handleAddInfractionClick = (rapport: Rapport) => {
        setSelectedRapportForInfraction(rapport);
        setIsInfractionFormOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
        setIsImporting(false);
        setIsInfractionFormOpen(false);
    }

    const confirmDelete = (rows: Row<Rapport>[]) => {
        setRowsToDelete(rows);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!firestore) return;
        try {
            const idsToDelete = rowsToDelete.map(row => row.original.id);
            await Promise.all(idsToDelete.map(id => deleteDoc(doc(firestore, 'rapports', id))));
            
            toast({
                title: `${idsToDelete.length} rapport(s) supprimé(s)`,
                description: `La suppression a été effectuée avec succès.`,
            });
            setRowSelection({});
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression des rapports a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setRowsToDelete([]);
        }
    }
    
    const columns = getColumns({ onEdit: handleEditClick, onDelete: (row) => confirmDelete([row]), onAddInfraction: handleAddInfractionClick, conducteurs: conducteurs || [], partenaires: partenaires || [], invariants: invariants || [], infractions: infractions || [] });

    if (isLoading) {
        return (
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        );
    }
    
    const partnerFilteredReports = activePartnerId ? data.filter(r => r.partenaire_id === activePartnerId) : data;

    const assignedReports = partnerFilteredReports.filter(r => r.conducteur_id);
    const unassignedReports = partnerFilteredReports.filter(r => !r.conducteur_id);
    const infractionReportIds = new Set((infractions || []).map(i => i.rapports_id));
    const reportsWithoutInfraction = assignedReports.filter(r => !infractionReportIds.has(r.id));

    const renderContent = (reportsData: Rapport[]) => {
        const selectedRowCount = Object.keys(rowSelection).length;
        const filteredData = reportsData.filter(rapport => {
            const date = format(new Date(rapport.date), "d MMMM yyyy", { locale: fr });
            const conducteur = (conducteurs || []).find(c => c.id === rapport.conducteur_id)
                ? `${(conducteurs || []).find(c => c.id === rapport.conducteur_id)!.prenom} ${(conducteurs || []).find(c => c.id === rapport.conducteur_id)!.nom}`
                : "";
            const partenaire = (partenaires || []).find(p => p.id === rapport.partenaire_id)?.nom || "";
            return (
                date.toLowerCase().includes(searchTerm.toLowerCase()) ||
                conducteur.toLowerCase().includes(searchTerm.toLowerCase()) ||
                partenaire.toLowerCase().includes(searchTerm.toLowerCase())
            );
        });

        return (
        <div>
            {view === 'list' ? (
                 <Card>
                    <CardContent className="p-0">
                        <DataTable 
                            searchKey="date" 
                            columns={columns} 
                            data={filteredData}
                            rowSelection={rowSelection}
                            setRowSelection={setRowSelection}
                            hideSearch
                        />
                    </CardContent>
                </Card>
            ) : (
                <RapportGrid
                    data={filteredData} 
                    onEdit={handleEditClick} 
                    onDelete={(rapport) => confirmDelete([{original: rapport} as Row<Rapport>])}
                    onAddInfraction={handleAddInfractionClick}
                    conducteurs={conducteurs || []}
                    partenaires={partenaires || []}
                    invariants={invariants || []}
                    infractions={infractions || []}
                />
            )}
        </div>
        )
    }

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} modal>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? "Modifier le rapport" : "Ajouter un rapport"}</DialogTitle>
                    </DialogHeader>
                    <RapportForm 
                        initialData={editingRapport} 
                        onSuccess={handleSuccess} 
                        conducteurs={conducteurs || []}
                        partenaires={partenaires || []}
                        invariants={invariants || []}
                    />
                </DialogContent>
            </Dialog>

             <Dialog open={isInfractionFormOpen} onOpenChange={setIsInfractionFormOpen} modal>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Ajouter une infraction</DialogTitle>
                    </DialogHeader>
                    <InfractionForm 
                        onSuccess={handleSuccess} 
                        partenaires={partenaires || []}
                        selectedRapport={selectedRapportForInfraction}
                    />
                </DialogContent>
            </Dialog>


            <ExcelImportDialog
                isOpen={isImporting}
                onClose={() => setIsImporting(false)}
                onSuccess={handleSuccess}
                conducteurs={conducteurs || []}
                invariants={invariants || []}
            />

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement {rowsToDelete.length} rapport(s).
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
                    Gestion des Rapports
                </h2>
                <div className="flex items-center gap-2">
                     <Button onClick={() => setIsImporting(true)} variant="outline">
                        <FileUp className="mr-2 h-4 w-4" />
                        Importer
                    </Button>
                     <Button onClick={handleAddClick}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                    </Button>
                </div>
            </div>

            <div className="flex justify-between items-center mb-4">
                <Input
                    placeholder="Rechercher un rapport..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="max-w-sm"
                />
                <div className="flex items-center gap-2">
                    {Object.keys(rowSelection).length > 0 && view === 'list' && (
                        <Button variant="destructive" size="sm" onClick={() => {
                            const selectedRows = data.filter((_, index) => rowSelection[index as keyof typeof rowSelection]).map(c => ({original: c})) as Row<Rapport>[]
                            confirmDelete(selectedRows);
                            }}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Supprimer ({Object.keys(rowSelection).length})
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
            
            <Tabs defaultValue="assigned" onValueChange={() => {setSearchTerm(''); setRowSelection({})}}>
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="assigned">Assignés ({assignedReports.length})</TabsTrigger>
                    <TabsTrigger value="unassigned">Non Assignés ({unassignedReports.length})</TabsTrigger>
                    <TabsTrigger value="no-infraction">Sans Infraction ({reportsWithoutInfraction.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="assigned" className="pt-4">
                    {renderContent(assignedReports)}
                </TabsContent>
                <TabsContent value="unassigned" className="pt-4">
                    {renderContent(unassignedReports)}
                </TabsContent>
                 <TabsContent value="no-infraction" className="pt-4">
                    {renderContent(reportsWithoutInfraction)}
                </TabsContent>
            </Tabs>

        </>
    )
}
