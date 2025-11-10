
'use client';
import { useState } from "react";
import { Plus, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Communication, PlanningCommunication } from "@/lib/types";
import { CommunicationDetailForm } from "./form";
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
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useFirestore } from "@/firebase";
import { deleteDoc, doc } from "firebase/firestore";
import { CommunicationDetailGrid } from "./grid";

interface CommunicationDetailClientProps {
    planning: PlanningCommunication | null;
    data: Communication[];
}

export const CommunicationDetailClient: React.FC<CommunicationDetailClientProps> = ({
    planning,
    data,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();

    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingCommunication, setEditingCommunication] = useState<Communication | undefined>(undefined);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<Communication | null>(null);
    
    const handleAddClick = () => {
        setIsEditing(false);
        setEditingCommunication(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (communication: Communication) => {
        setIsEditing(true);
        setEditingCommunication(communication);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (item: Communication) => {
        setItemToDelete(item);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!itemToDelete || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'communications', itemToDelete.id));
            
            toast({
                title: `Communication supprimée`,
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
                        <DialogTitle>{isEditing ? "Modifier la communication" : "Ajouter une communication"}</DialogTitle>
                    </DialogHeader>
                    <CommunicationDetailForm
                        planning={planning}
                        initialData={editingCommunication} 
                        onSuccess={handleSuccess}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement cette communication.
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
                        <Link href="/communication">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour
                        </Link>
                    </Button>
                    {planning ? (
                        <>
                            <h2 className="text-2xl font-bold tracking-tight font-headline">
                                {planning.theme}
                            </h2>
                            <p className="text-muted-foreground">{planning.periode} - Animé par {planning.animateur}</p>
                        </>
                    ) : (
                        <div>
                            <Skeleton className="h-8 w-64 mb-1" />
                            <Skeleton className="h-4 w-48" />
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2">
                     <Button onClick={handleAddClick} disabled={!planning}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                    </Button>
                </div>
            </div>
             
            <CommunicationDetailGrid 
                data={data}
                onEdit={handleEditClick}
                onDelete={confirmDelete}
            />
        </>
    )
}
