'use client';

import React, { useState } from 'react';
import { Partenaire } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Handshake, MoreVertical } from 'lucide-react';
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { Input } from '@/components/ui/input';

const STORAGE_KEY = 'partenaires_data';

interface PartenaireGridProps {
    data: Partenaire[];
    onEdit: (partenaire: Partenaire) => void;
    onDelete: (partenaire: Partenaire) => void;
}

const PartenaireCardActions: React.FC<{ partenaire: Partenaire; onEdit: () => void; onDelete: () => void; }> = ({ partenaire, onEdit, onDelete }) => {
    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2">
                        <MoreVertical className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={onEdit}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Modifier
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onDelete()} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Supprimer
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    )
}

export const PartenaireGrid: React.FC<PartenaireGridProps> = ({ data, onEdit, onDelete }) => {

    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {data.map(partenaire => (
                        <Card key={partenaire.id} className="relative">
                            <CardHeader className="flex-row items-center gap-4 space-y-0">
                                <div className="bg-muted p-3 rounded-md w-fit">
                                   <Handshake className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <CardTitle>{partenaire.nom}</CardTitle>
                            </CardHeader>
                            <PartenaireCardActions partenaire={partenaire} onEdit={() => onEdit(partenaire)} onDelete={() => onDelete(partenaire)} />
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <p>Aucun partenaire trouvé.</p>
                </div>
            )}
        </div>
    );
};
