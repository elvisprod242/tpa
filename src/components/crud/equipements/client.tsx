
'use client'
import { useState, useEffect, useMemo } from "react";
import { Plus, Trash2, List, LayoutGrid, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/crud/data-table";
import { getColumns } from "./columns";
import type { Equipement, Vehicule } from "@/lib/types";
import { EquipementForm } from "./form";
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
import { EquipementGrid } from "./grid";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFirestore } from "@/firebase";
import { doc, deleteDoc } from "firebase/firestore";
import { getYear, parseISO } from "date-fns";

interface EquipementClientProps {
    data: Equipement[];
    vehicules: Vehicule[];
}

export const EquipementClient: React.FC<EquipementClientProps> = ({
    data,
    vehicules,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingEquipement, setEditingEquipement] = useState<Equipement | undefined>(undefined);
    const [view, setView] = useState<'list' | 'grid'>('grid');
    const [rowSelection, setRowSelection] = useState({});
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rowsToDelete, setRowsToDelete] = useState<Row<Equipement>[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeYear, setActiveYear] = useState<string>(new Date().getFullYear().toString());

    useEffect(() => {
        const handleYearChange = () => {
             if (typeof window !== 'undefined') {
                const year = localStorage.getItem('active_year') || new Date().getFullYear().toString();
                setActiveYear(year);
             }
        }
        handleYearChange();
        window.addEventListener('activeYearChange', handleYearChange);
        return () => window.removeEventListener('activeYearChange', handleYearChange);
    }, []);

    const handleAddClick = () => {
        setIsEditing(false);
        setEditingEquipement(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (equipement: Equipement) => {
        setIsEditing(true);
        setEditingEquipement(equipement);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (rows: Row<Equipement>[]) => {
        setRowsToDelete(rows);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!firestore) return;
        try {
            const idsToDelete = rowsToDelete.map(row => row.original.id);
            await Promise.all(idsToDelete.map(id => deleteDoc(doc(firestore, 'equipements', id))));
            
            toast({
                title: `${idsToDelete.length} équipement(s) supprimé(s)`,
                description: `La suppression a été effectuée avec succès.`,
            });
            setRowSelection({});
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression des équipements a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setRowsToDelete([]);
        }
    }
    
    const selectedRowCount = Object.keys(rowSelection).length;
    const columns = getColumns({ onEdit: handleEditClick, onDelete: (row) => confirmDelete([row]), vehicules });
    
    const getVehiculeName = (vehiculeId: string) => {
        const vehicule = vehicules.find(v => v.id === vehiculeId);
        return vehicule ? `${vehicule.nom} (${vehicule.immatriculation})` : "N/A";
    }

    const filteredData = useMemo(() => {
        if (!data) return [];
        return data.filter(equipement => {
            const vehiculeName = getVehiculeName(equipement.vehicule_id);
            const yearMatch = getYear(parseISO(equipement.date)).toString() === activeYear;
            const searchTermMatch = vehiculeName.toLowerCase().includes(searchTerm.toLowerCase());
            return yearMatch && searchTermMatch;
        });
    }, [data, vehicules, activeYear, searchTerm]);

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} modal>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? "Modifier l'équipement" : "Ajouter un équipement"}</DialogTitle>
                    </DialogHeader>
                    <EquipementForm 
                        initialData={editingEquipement} 
                        onSuccess={handleSuccess} 
                        vehicules={vehicules}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement {rowsToDelete.length} équipement(s).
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
                    Gestion des Équipements
                </h2>
                <div className="flex items-center gap-2">
                     <Button onClick={handleAddClick}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                    </Button>
                </div>
            </div>
             <div className="flex justify-between items-center mb-4">
                 <Input
                    placeholder="Rechercher un véhicule..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="max-w-sm"
                />
                <div className="flex items-center gap-2">
                    {selectedRowCount > 0 && view === 'list' && (
                        <Button variant="destructive" onClick={() => {
                            const selectedRows = data.filter((_, index) => rowSelection[index as keyof typeof rowSelection]).map(c => ({original: c})) as Row<Equipement>[]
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
                                searchKey="vehicule_id"
                                columns={columns} 
                                data={filteredData}
                                rowSelection={rowSelection}
                                setRowSelection={setRowSelection}
                                hideSearch
                            />
                        </CardContent>
                    </Card>
                ) : (
                    <EquipementGrid
                        data={filteredData} 
                        onEdit={handleEditClick} 
                        onDelete={(equipement) => confirmDelete([{original: equipement} as Row<Equipement>])}
                        vehicules={vehicules}
                    />
                )}
            </div>
        </>
    )
}
