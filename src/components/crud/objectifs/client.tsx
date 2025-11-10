
'use client'
import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, List, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/crud/data-table";
import { getColumns } from "./columns";
import type { Objectif, Invariant, User } from "@/lib/types";
import { ObjectifForm } from "./form";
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
import { ObjectifGrid } from "./grid";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFirestore } from "@/firebase";
import { doc, deleteDoc } from "firebase/firestore";

type DisplayObjectif = Partial<Objectif> & {
    invariant_id: string;
    invariant_titre: string;
    partenaire_id: string;
}

interface ObjectifClientProps {
    data: Objectif[];
    invariants: Invariant[];
    users: User[];
}

export const ObjectifClient: React.FC<ObjectifClientProps> = ({
    data,
    invariants,
    users,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingObjectif, setEditingObjectif] = useState<DisplayObjectif | undefined>(undefined);
    const [view, setView] = useState<'list' | 'grid'>('grid');
    const [rowSelection, setRowSelection] = useState({});
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rowsToDelete, setRowsToDelete] = useState<Row<DisplayObjectif>[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activePartnerId, setActivePartnerId] = useState<string | null>(null);

    useEffect(() => {
        const handlePartnerChange = () => {
             if (typeof window !== 'undefined') {
                setActivePartnerId(localStorage.getItem('active_partner_id'));
             }
        }
        handlePartnerChange();
        window.addEventListener('activePartnerChange', handlePartnerChange);
        return () => window.removeEventListener('activePartnerChange', handlePartnerChange);
    }, []);

    const handleAddClick = (invariant: Invariant) => {
        setIsEditing(false);
        setEditingObjectif({
            invariant_id: invariant.id,
            invariant_titre: invariant.titre,
            partenaire_id: invariant.partenaire_id,
        });
        setOpen(true);
    }
    
    const handleEditClick = (objectif: DisplayObjectif) => {
        setIsEditing(true);
        setEditingObjectif(objectif);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (rows: Row<DisplayObjectif>[]) => {
        setRowsToDelete(rows);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!firestore) return;
        try {
            const idsToDelete = rowsToDelete.map(row => row.original.id).filter((id): id is string => !!id);

            if (idsToDelete.length === 0) {
                toast({ variant: 'destructive', title: 'Erreur', description: "Aucun objectif sélectionné pour la suppression." });
                setIsDeleteDialogOpen(false);
                return;
            }

            await Promise.all(idsToDelete.map(id => deleteDoc(doc(firestore, 'objectifs', id))));
            
            toast({
                title: `${idsToDelete.length} objectif(s) supprimé(s)`,
                description: `La suppression a été effectuée avec succès.`,
            });
            setRowSelection({});
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression des objectifs a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setRowsToDelete([]);
        }
    }
    
    const displayData = useMemo(() => {
        const relevantInvariants = activePartnerId 
            ? invariants.filter(inv => inv.partenaire_id === activePartnerId)
            : invariants;

        return relevantInvariants.map(inv => {
            const objectif = data.find(obj => obj.invariant_id === inv.id);
            return {
                ...objectif,
                id: objectif?.id,
                invariant_id: inv.id,
                invariant_titre: inv.titre,
                partenaire_id: inv.partenaire_id,
                chapitre: objectif?.chapitre || '',
            };
        }).filter(item => 
            item.invariant_titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.chapitre.toLowerCase().includes(searchTerm.toLowerCase())
        );

    }, [activePartnerId, invariants, data, searchTerm]);
    
    const selectedRowCount = Object.keys(rowSelection).length;
    const columns = getColumns({ onEdit: handleEditClick, onDelete: (row) => confirmDelete([row]), users });

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} modal>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingObjectif?.id ? "Modifier" : "Ajouter"} l'objectif pour "{editingObjectif?.invariant_titre}"</DialogTitle>
                    </DialogHeader>
                    <ObjectifForm 
                        initialData={editingObjectif}
                        onSuccess={handleSuccess} 
                        users={users}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement {rowsToDelete.length} objectif(s).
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
                    Gestion des Objectifs
                </h2>
            </div>
             <div className="flex justify-between items-center mb-4">
                <Input
                    placeholder="Rechercher un objectif ou un chapitre..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="max-w-sm"
                />
                <div className="flex items-center gap-2">
                    {selectedRowCount > 0 && view === 'list' && (
                        <Button variant="destructive" onClick={() => {
                            const selectedRows = displayData.filter((_, index) => rowSelection[index as keyof typeof rowSelection]).map(c => ({original: c})) as Row<DisplayObjectif>[]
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
                                searchKey="chapitre" 
                                columns={columns} 
                                data={displayData}
                                rowSelection={rowSelection}
                                setRowSelection={setRowSelection}
                                hideSearch
                            />
                        </CardContent>
                    </Card>
                ) : (
                    <ObjectifGrid
                        data={displayData} 
                        onEdit={handleEditClick} 
                        onDelete={(objectif) => confirmDelete([{original: objectif} as Row<DisplayObjectif>])}
                    />
                )}
            </div>
        </>
    )
}
