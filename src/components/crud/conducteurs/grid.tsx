'use client';

import React, { useState } from 'react';
import { Conducteur } from "@/lib/types";
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, User, MoreVertical } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ConducteurGridProps {
    data: Conducteur[];
    onEdit: (conducteur: Conducteur) => void;
    onDelete: (conducteur: Conducteur) => void;
}

const getInitials = (displayName?: string | null) => {
    if (!displayName) return 'U';
    const parts = displayName.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return displayName.substring(0, 2).toUpperCase();
};

const ConducteurCardActions: React.FC<{ conducteur: Conducteur; onEdit: (e: React.MouseEvent) => void; onDelete: (e: React.MouseEvent) => void; }> = ({ onEdit, onDelete }) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" onClick={(e) => e.preventDefault()}>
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

export const ConducteurGrid: React.FC<ConducteurGridProps> = ({ data, onEdit, onDelete }) => {
    
    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map(conducteur => (
                        <Link href={`/conducteurs/${conducteur.id}`} key={conducteur.id} className="block">
                            <Card className="h-full transition-all hover:bg-muted/50 rounded-xl">
                               <CardContent className="p-6">
                                    <div className="flex items-start justify-between w-full mb-4">
                                        <div className="flex items-center gap-4">
                                            <Avatar className="h-12 w-12 text-xl">
                                                <AvatarImage src={conducteur.photoURL} alt={`${conducteur.prenom} ${conducteur.nom}`} />
                                                <AvatarFallback>{getInitials(`${conducteur.prenom} ${conducteur.nom}`)}</AvatarFallback>
                                            </Avatar>
                                            <div className='flex flex-col gap-1'>
                                                <h3 className="text-lg font-semibold">{conducteur.prenom} {conducteur.nom}</h3>
                                                 <p className="text-sm text-muted-foreground">{conducteur.lieu_travail}</p>
                                            </div>
                                        </div>
                                        <ConducteurCardActions 
                                            conducteur={conducteur} 
                                            onEdit={(e) => { e.preventDefault(); onEdit(conducteur); }} 
                                            onDelete={(e) => { e.preventDefault(); onDelete(conducteur); }} 
                                        />
                                    </div>
                                    <div className="space-y-2 text-sm border-t pt-4">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">N° Permis:</span>
                                            <span className="font-medium">{conducteur.numero_permis}</span>
                                        </div>
                                         <div className="flex justify-between">
                                            <span className="text-muted-foreground">Catégorie:</span>
                                            <Badge variant="secondary">{conducteur.categorie_permis}</Badge>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Clé OBC:</span>
                                            <span className="font-mono text-xs bg-muted px-2 py-1 rounded">{conducteur.cle_obc}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <p>Aucun conducteur trouvé.</p>
                </div>
            )}
        </div>
    );
};
