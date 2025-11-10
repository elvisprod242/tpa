
'use client';

import React, { useState } from 'react';
import { Rapport, Conducteur, Partenaire, Invariant, Infraction } from "@/lib/types";
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, FileText, MoreVertical, User, FileCheck, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface RapportGridProps {
    data: Rapport[];
    onEdit: (rapport: Rapport) => void;
    onDelete: (rapport: Rapport) => void;
    onAddInfraction: (rapport: Rapport) => void;
    partenaires: Partenaire[];
    conducteurs: Conducteur[];
    invariants: Invariant[];
    infractions: Infraction[];
}

const RapportCardActions: React.FC<{ rapport: Rapport; onEdit: () => void; onDelete: () => void; onAddInfraction: () => void; hasInfraction: boolean; }> = ({ rapport, onEdit, onDelete, onAddInfraction, hasInfraction }) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {rapport.conducteur_id && !hasInfraction && (
                    <DropdownMenuItem onClick={onAddInfraction}>
                        <AlertTriangle className="mr-2 h-4 w-4 text-orange-500" />
                        Ajouter une infraction
                    </DropdownMenuItem>
                )}
                 <DropdownMenuSeparator />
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

export const RapportGrid: React.FC<RapportGridProps> = ({ data, onEdit, onDelete, onAddInfraction, partenaires, conducteurs, invariants, infractions }) => {
    
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    const getConducteurName = (conducteurId: string | null) => {
        if (!conducteurId) return "N/A";
        const conducteur = conducteurs.find(c => c.id === conducteurId);
        return conducteur ? `${conducteur.prenom} ${conducteur.nom}` : "Inconnu";
    }
    
    const getInvariantTitle = (invariantId: string | null) => {
        if (!invariantId) return "N/A";
        const invariant = invariants.find(i => i.id === invariantId);
        return invariant ? invariant.titre : "Invariant inconnu";
    }

    const hasInfraction = (rapportId: string) => {
        return infractions.some(inf => inf.rapports_id === rapportId);
    }
    
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(data.length / itemsPerPage);

    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {currentItems.map(rapport => (
                            <Card key={rapport.id} className="relative">
                               <CardContent className="p-6 flex flex-col gap-4">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-muted p-3 rounded-md w-fit">
                                                <FileText className="h-6 w-6 text-muted-foreground" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold">Rapport du {format(new Date(rapport.date), "d MMM yy", { locale: fr })}</h3>
                                                <p className='text-sm text-muted-foreground'>{rapport.jour}</p>
                                            </div>
                                        </div>
                                        <RapportCardActions 
                                            rapport={rapport} 
                                            onEdit={() => onEdit(rapport)} 
                                            onDelete={() => onDelete(rapport)}
                                            onAddInfraction={() => onAddInfraction(rapport)}
                                            hasInfraction={hasInfraction(rapport.id)}
                                        />
                                    </div>
                                    <div className='space-y-2 text-sm'>
                                        <div className='flex items-center gap-2 text-muted-foreground'>
                                            <FileCheck className='h-4 w-4'/>
                                            <span className='font-medium text-foreground'>{getInvariantTitle(rapport.invariant_id)}</span>
                                        </div>
                                        <div className='flex items-center gap-2 text-muted-foreground'>
                                            <User className='h-4 w-4'/>
                                            <span>{getConducteurName(rapport.conducteur_id)}</span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <p><strong>Distance:</strong> {rapport["Distance (km)"]} km</p>
                                        <p><strong>Vitesse Max:</strong> {rapport["vitesse maximale (km/h)"]} km/h</p>
                                        <p><strong>Tps Conduite:</strong> {rapport["temps de conduite (hh:mm:ss)"]}</p>
                                        <p><strong>Durée Totale:</strong> {rapport["durée (hh:mm:ss)"]}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                     <div className="flex items-center justify-end space-x-2 py-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            <ChevronLeft className="mr-2 h-4 w-4" />
                            Précédent
                        </Button>
                         <span className="text-sm text-muted-foreground">
                            Page {currentPage} sur {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            Suivant
                            <ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <p>Aucun rapport trouvé.</p>
                </div>
            )}
        </div>
    );
};
