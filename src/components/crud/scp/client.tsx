

'use client'
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/crud/data-table";
import { getColumns } from "./columns";
import type { Scp, Invariant } from "@/lib/types";
import { ScpForm } from "./form";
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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { deleteDoc, doc, collection } from "firebase/firestore";
import { useUser } from "@/firebase/auth/use-user";
import { Loader2 } from "lucide-react";

interface ScpClientProps {
    data: Scp[];
}

export const ScpClient: React.FC<ScpClientProps> = ({
    data,
}) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();

    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingScp, setEditingScp] = useState<Scp | undefined>(undefined);
    const [rowSelection, setRowSelection] = useState({});
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rowsToDelete, setRowsToDelete] = useState<Row<Scp>[]>([]);

    const invariantsCollection = useMemoFirebase(() => (firestore && user ? collection(firestore, 'invariants') : null), [firestore, user]);
    const { data: invariants, isLoading: loadingInvariants } = useCollection<Invariant>(invariantsCollection);


    const handleAddClick = () => {
        setIsEditing(false);
        setEditingScp(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (scp: Scp) => {
        setIsEditing(true);
        setEditingScp(scp);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (rows: Row<Scp>[]) => {
        setRowsToDelete(rows);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        if (!firestore) return;
        try {
            const idsToDelete = rowsToDelete.map(row => row.original.id);
            await Promise.all(idsToDelete.map(id => deleteDoc(doc(firestore, 'scps', id))));
            
            toast({
                title: `${idsToDelete.length} sanction(s) supprimée(s)`,
                description: `La suppression a été effectuée avec succès.`,
            });
            setRowSelection({});
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setRowsToDelete([]);
        }
    }
    
    const selectedRowCount = Object.keys(rowSelection).length;
    const columns = getColumns({ onEdit: handleEditClick, onDelete: (row) => confirmDelete([row]), invariants: invariants || [] });
    
    if (loadingInvariants) {
        return <div className="flex h-full w-full items-center justify-center"><Loader2 className="animate-spin" /></div>
    }

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} modal>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? "Modifier la sanction" : "Ajouter une sanction"}</DialogTitle>
                    </DialogHeader>
                    <ScpForm 
                        initialData={editingScp} 
                        onSuccess={handleSuccess}
                        invariants={invariants || []}
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement {rowsToDelete.length} sanction(s).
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
                    Sanctions
                </h2>
                <div className="flex items-center gap-2">
                     <Button onClick={handleAddClick}>
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                    </Button>
                </div>
            </div>
            
            <Card>
                <CardHeader>
                     {selectedRowCount > 0 && (
                        <div className="flex items-center gap-2 pt-4">
                            <Button variant="destructive" onClick={() => {
                                const selectedRows = data.filter((_, index) => rowSelection[index as keyof typeof rowSelection]).map(c => ({original: c})) as Row<Scp>[]
                                confirmDelete(selectedRows);
                            }}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Supprimer ({selectedRowCount})
                            </Button>
                        </div>
                    )}
                </CardHeader>
                <CardContent>
                    <DataTable 
                        searchKey="sanction"
                        columns={columns} 
                        data={data}
                        rowSelection={rowSelection}
                        setRowSelection={setRowSelection}
                    />
                </CardContent>
            </Card>
        </>
    )
}
