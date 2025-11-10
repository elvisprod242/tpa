'use client'
import { useState, useMemo } from "react";
import { LayoutGrid, List, Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/crud/data-table";
import { columns } from "@/components/crud/partenaires/columns";
import type { Partenaire } from "@/lib/types";
import { PartenaireForm } from "@/components/crud/partenaires/form";
import { PartenaireGrid } from "@/components/crud/partenaires/grid";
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
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useFirestore, useMemoFirebase } from "@/firebase";
import { doc, deleteDoc, collection } from "firebase/firestore";
import { useCollection } from "@/firebase/firestore/use-collection";
import { AuthGuard } from "@/components/auth/auth-guard";
import { useUser } from "@/firebase/auth/use-user";

const PartenairesClient: React.FC = () => {
    const { toast } = useToast();
    const { user } = useUser();
    const firestore = useFirestore();

    const partenairesCollection = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'partenaires');
    }, [firestore, user]);

    const { data, isLoading } = useCollection<Partenaire>(partenairesCollection);

    const [open, setOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingPartenaire, setEditingPartenaire] = useState<Partenaire | undefined>(undefined);
    const [view, setView] = useState<'list' | 'grid'>('grid');
    const [rowSelection, setRowSelection] = useState({});
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [rowsToDelete, setRowsToDelete] = useState<Row<Partenaire>[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    const handleAddClick = () => {
        setIsEditing(false);
        setEditingPartenaire(undefined);
        setOpen(true);
    }
    
    const handleEditClick = (partenaire: Partenaire) => {
        setIsEditing(true);
        setEditingPartenaire(partenaire);
        setOpen(true);
    }

    const handleSuccess = () => {
        setOpen(false);
    }

    const confirmDelete = (rows: Row<Partenaire>[]) => {
        setRowsToDelete(rows);
        setIsDeleteDialogOpen(true);
    }

    const handleDelete = async () => {
        try {
            if (!firestore) throw new Error("Firestore not available");
            const idsToDelete = rowsToDelete.map(row => row.original.id);
            
            await Promise.all(idsToDelete.map(id => deleteDoc(doc(firestore, 'partenaires', id))));
            
            toast({
                title: `${idsToDelete.length} partenaire(s) supprimé(s)`,
                description: `La suppression a été effectuée avec succès.`,
            });

            setRowSelection({});
        } catch (error) {
             console.error("Delete error:", error);
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "La suppression des partenaires a échoué.",
            });
        } finally {
            setIsDeleteDialogOpen(false);
            setRowsToDelete([]);
        }
    }
    
    const selectedRowCount = Object.keys(rowSelection).length;

    const filteredData = useMemo(() => {
        if (!data) return [];
        return data.filter(partenaire => 
            partenaire.nom.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [data, searchTerm]);
    
    if (isLoading) {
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
                        <DialogTitle>{isEditing ? "Modifier le partenaire" : "Ajouter un partenaire"}</DialogTitle>
                    </DialogHeader>
                    <PartenaireForm 
                        initialData={editingPartenaire} 
                        onSuccess={handleSuccess} 
                    />
                </DialogContent>
            </Dialog>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action ne peut pas être annulée. Cela supprimera définitivement {rowsToDelete.length} partenaire(s).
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
                    Gestion des Partenaires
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
                    placeholder="Rechercher un partenaire..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className="max-w-sm"
                />
                <div className="flex items-center gap-2">
                    {selectedRowCount > 0 && view === 'list' && (
                        <Button variant="destructive" onClick={() => {
                            const rows = (data || []).filter((_, index) => Object.keys(rowSelection).includes(String(index))).map(p => ({ original: p })) as Row<Partenaire>[];
                            confirmDelete(rows);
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
                                columns={columns({ onEdit: handleEditClick, onDelete: (row) => confirmDelete([row]) })} 
                                data={filteredData}
                                rowSelection={rowSelection}
                                setRowSelection={setRowSelection}
                                hideSearch
                            />
                        </CardContent>
                    </Card>
                ) : (
                    <PartenaireGrid 
                        data={filteredData} 
                        onEdit={handleEditClick} 
                        onDelete={(partenaire) => confirmDelete([{original: partenaire} as Row<Partenaire>])} 
                    />
                )}
            </div>
        </>
    )
}

export default function PartenairesPage() {
    return (
        <AuthGuard>
            <PartenairesClient />
        </AuthGuard>
    );
}
