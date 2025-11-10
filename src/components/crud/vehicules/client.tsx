
'use client'
import { useState, useEffect } from "react";
import { Plus, Trash2, List, LayoutGrid, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/crud/data-table";
import { getColumns } from "./columns";
import type { Vehicule, Conducteur } from "@/lib/types";
import { VehiculeForm } from "./form";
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
import { VehiculeGrid } from "./grid";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, deleteDoc, doc } from "firebase/firestore";

interface VehiculeClientProps {
    data: Vehicule[];
}

export const VehiculeClient: React.FC<VehiculeClientProps> = ({
    data,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();
    
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingVehicule, setEditingVehicule] = useState<Vehicule | undefined>(undefined);
    const [view, setView] = useState<'list' | 'grid'>('grid');
    const [rowSelection, setRowSelection] = useState({});
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rowsToDelete, setRowsToDelete] = useState<Row<Vehicule>[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const conducteursCollection = useMemoFirebase(
      () => (firestore && user ? collection(firestore, "conducteurs") : null),
      [firestore, user]
    );
    const { data: conducteurs, isLoading: loadingConducteurs } = useCollection<Conducteur>(conducteursCollection);


    const handleAddClick = () => {
        setIsEditing(false);
        setEditingVehicule(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (vehicule: Vehicule) => {
        setIsEditing(true);
        setEditingVehicule(vehicule);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (rows: Row<Vehicule>[]) => {
        setRowsToDelete(rows);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!firestore) return;
        try {
            const idsToDelete = rowsToDelete.map(row => row.original.id);
            await Promise.all(idsToDelete.map(id => deleteDoc(doc(firestore, 'vehicules', id))));
            
            toast({
                title: `${idsToDelete.length} véhicule(s) supprimé(s)`,
                description: `La suppression a été effectuée avec succès.`,
            });
            setRowSelection({});
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression des véhicules a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setRowsToDelete([]);
        }
    }
    
    const selectedRowCount = Object.keys(rowSelection).length;
    const columns = getColumns({ onEdit: handleEditClick, onDelete: (row) => confirmDelete([row]), conducteurs: conducteurs || [] });

    const filteredData = data.filter(vehicule => 
        vehicule.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicule.immatriculation.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loadingConducteurs) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isEditing ? "Modifier le véhicule" : "Ajouter un véhicule"}</DialogTitle>
                    </DialogHeader>
                    <VehiculeForm 
                        initialData={editingVehicule} 
                        onSuccess={handleSuccess}
                        conducteurs={conducteurs || []}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement {rowsToDelete.length} véhicule(s).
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
                    Gestion des Véhicules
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
                            const selectedRows = data.filter((_, index) => rowSelection[index as keyof typeof rowSelection]).map(c => ({original: c})) as Row<Vehicule>[]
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
                                searchKey="nom" 
                                columns={columns} 
                                data={filteredData}
                                rowSelection={rowSelection}
                                setRowSelection={setRowSelection}
                                hideSearch
                            />
                        </CardContent>
                    </Card>
                ) : (
                    <VehiculeGrid
                        data={filteredData} 
                        onEdit={handleEditClick} 
                        onDelete={(vehicule) => confirmDelete([{original: vehicule} as Row<Vehicule>])}
                        conducteurs={conducteurs || []}
                    />
                )}
            </div>
        </>
    )
}

    