
'use client';

import React, { useEffect, useState } from 'react';
import { Vehicule, Conducteur } from "@/lib/types";
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Car, MoreVertical, User } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';

interface VehiculeGridProps {
    data: Vehicule[];
    onEdit: (vehicule: Vehicule) => void;
    onDelete: (vehicule: Vehicule) => void;
    conducteurs: Conducteur[];
}

const VehiculeCardActions: React.FC<{ vehicule: Vehicule; onEdit: () => void; onDelete: () => void; }> = ({ onEdit, onDelete }) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Modifier
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onDelete} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Supprimer
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export const VehiculeGrid: React.FC<VehiculeGridProps> = ({ data, onEdit, onDelete, conducteurs }) => {
    
    const getConducteurName = (conducteurId: string | null) => {
        if (!conducteurId) return <span className='text-sm text-muted-foreground italic'>Non assigné</span>;
        const conducteur = conducteurs.find(c => c.id === conducteurId);
        return conducteur ? `${conducteur.prenom} ${conducteur.nom}` : "Inconnu";
    }


    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map(vehicule => (
                        <Card key={vehicule.id} className="relative">
                           <CardContent className="p-6 flex flex-col gap-4">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-muted p-3 rounded-md w-fit">
                                            <Car className="h-6 w-6 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold">{vehicule.nom}</h3>
                                            <Badge variant="secondary">{vehicule.immatriculation}</Badge>
                                        </div>
                                    </div>
                                    <VehiculeCardActions vehicule={vehicule} onEdit={() => onEdit(vehicule)} onDelete={() => onDelete(vehicule)} />
                                </div>
                                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                                    <User className='h-4 w-4'/>
                                    {getConducteurName(vehicule.conducteur_id)}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <p>Aucun véhicule trouvé.</p>
                </div>
            )}
        </div>
    );
};

    