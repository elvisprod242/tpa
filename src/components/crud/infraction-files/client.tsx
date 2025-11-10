'use client'
import { useState } from "react";
import { Plus, Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { InfractionFile } from "@/lib/types";
import { InfractionFileForm } from "./form";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { InfractionFileGrid } from "./grid";
import { useFirestore } from "@/firebase";
import { deleteDoc, doc } from "firebase/firestore";

interface InfractionFileClientProps {
    data: InfractionFile[];
    infractionId: string;
}

export const InfractionFileClient: React.FC<InfractionFileClientProps> = ({
    data,
    infractionId
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingFile, setEditingFile] = useState<InfractionFile | undefined>(undefined);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<InfractionFile | null>(null);
    
    const handleAddClick = () => {
        setIsEditing(false);
        setEditingFile(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (file: InfractionFile) => {
        setIsEditing(true);
        setEditingFile(file);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (item: InfractionFile) => {
        setItemToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!itemToDelete || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'infractions_files', itemToDelete.id));
            
            toast({
                title: `Fichier supprimé`,
                description: `La suppression a été effectuée avec succès.`,
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setItemToDelete(null);
        }
    }
    
    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} modal>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? "Modifier le justificatif" : "Ajouter un justificatif"}</DialogTitle>
                    </DialogHeader>
                    <InfractionFileForm
                        infractionId={infractionId}
                        initialData={editingFile} 
                        onSuccess={handleSuccess}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement le justificatif.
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
                <div>
                     <Button variant="outline" size="sm" asChild className="mb-2">
                        <Link href="/infractions">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour aux infractions
                        </Link>
                    </Button>
                    <h2 className="text-2xl font-bold tracking-tight font-headline">
                        Justificatifs
                    </h2>
                    <p className="text-muted-foreground">Gérer les fichiers justificatifs pour cette infraction.</p>
                </div>
                <div className="flex items-center gap-2">
                     <Button onClick={handleAddClick}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                    </Button>
                </div>
            </div>
             
            <InfractionFileGrid
                data={data}
                onEdit={handleEditClick}
                onDelete={confirmDelete}
            />
        </>
    )
}
