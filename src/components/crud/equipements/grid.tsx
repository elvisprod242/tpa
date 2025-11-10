'use client';

import React from 'react';
import { Equipement, Vehicule } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Server, MoreVertical, Car, CheckCircle, XCircle } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

interface EquipementGridProps {
    data: Equipement[];
    onEdit: (equipement: Equipement) => void;
    onDelete: (equipement: Equipement) => void;
    vehicules: Vehicule[];
}

const EquipementCardActions: React.FC<{ equipement: Equipement; onEdit: () => void; onDelete: () => void; }> = ({ onEdit, onDelete }) => {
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

const BooleanIcon: React.FC<{ value: boolean }> = ({ value }) => {
    return value 
        ? <CheckCircle className="h-5 w-5 text-green-500" /> 
        : <XCircle className="h-5 w-5 text-muted-foreground opacity-50" />;
}

export const EquipementGrid: React.FC<EquipementGridProps> = ({ data, onEdit, onDelete, vehicules }) => {
    const getVehicule = (vehiculeId: string) => {
        return vehicules.find(v => v.id === vehiculeId);
    }

    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map(equipement => {
                        const vehicule = getVehicule(equipement.vehicule_id);
                        return (
                            <Card key={equipement.id} className="relative">
                               <CardHeader className='flex-row items-center justify-between'>
                                    <CardTitle className="font-headline text-lg">{vehicule ? vehicule.nom : 'Véhicule inconnu'}</CardTitle>
                                    <EquipementCardActions equipement={equipement} onEdit={() => onEdit(equipement)} onDelete={() => onDelete(equipement)} />
                               </CardHeader>
                               <CardContent className="flex flex-col gap-4">
                                    <div className='space-y-1'>
                                        {vehicule && <Badge variant="secondary">{vehicule.immatriculation}</Badge>}
                                        <p className="text-sm text-muted-foreground">
                                            Vérifié le {format(new Date(equipement.date), "d MMMM yyyy", { locale: fr })}
                                        </p>
                                    </div>
                                    <div className="flex justify-around items-center pt-4 border-t">
                                        <div className="flex flex-col items-center gap-1">
                                            <span className="text-xs text-muted-foreground">Balise</span>
                                            <BooleanIcon value={equipement.balise} />
                                        </div>
                                         <div className="flex flex-col items-center gap-1">
                                            <span className="text-xs text-muted-foreground">Caméra</span>
                                            <BooleanIcon value={equipement.camera} />
                                        </div>
                                         <div className="flex flex-col items-center gap-1">
                                            <span className="text-xs text-muted-foreground">Détecteur</span>
                                            <BooleanIcon value={equipement.detecteur_de_fatigue} />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <Server className="w-16 h-16" />
                    <p>Aucun équipement trouvé.</p>
                </div>
            )}
        </div>
    );
};
