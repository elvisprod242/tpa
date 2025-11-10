
'use client'
import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Procedure, Partenaire } from "@/lib/types";
import { ProcedureForm } from "./form";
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
import { ProcedureGrid } from "./grid";
import { useFirestore, useCollection, useUser, useMemoFirebase } from "@/firebase";
import { collection, deleteDoc, doc } from "firebase/firestore";

interface ProcedureClientProps {
    data: Procedure[];
}

export const ProcedureClient: React.FC<ProcedureClientProps> = ({
    data,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingProcedure, setEditingProcedure] = useState<Procedure | undefined>(undefined);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<Procedure | null>(null);

    const partenairesCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, "partenaires") : null), [firestore, user]);
    const { data: partenaires, isLoading: loadingPartenaires } = useCollection<Partenaire>(partenairesCollection);
    
    const canAdd = data.length === 0;

    const handleAddClick = () => {
        setIsEditing(false);
        setEditingProcedure(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (procedure: Procedure) => {
        setIsEditing(true);
        setEditingProcedure(procedure);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (item: Procedure) => {
        setItemToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!itemToDelete || !firestore) return;

        try {
            await deleteDoc(doc(firestore, "procedures", itemToDelete.id));
            toast({
                title: `Procédure supprimée`,
                description: `La suppression a été effectuée avec succès.`,
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression de la procédure a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setItemToDelete(null);
        }
    }

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} modal>
                <DialogContent className="max-w-xl">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? "Modifier la procédure" : "Ajouter une procédure"}</DialogTitle>
                    </DialogHeader>
                    <ProcedureForm 
                        initialData={editingProcedure} 
                        onSuccess={handleSuccess} 
                        partenaires={partenaires || []}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement la procédure.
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
                    Gestion des Procédures
                </h2>
                <div className="flex items-center gap-2">
                     <Button onClick={handleAddClick} disabled={!canAdd}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                    </Button>
                </div>
            </div>
            
            <ProcedureGrid
                data={data} 
                onEdit={handleEditClick} 
                onDelete={confirmDelete}
                partenaires={partenaires || []}
            />
        </>
    )
}
