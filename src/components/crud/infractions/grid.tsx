
'use client';

import React from 'react';
import { Infraction, Partenaire, Rapport, Invariant } from "@/lib/types";
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, AlertTriangle, MoreVertical, FileCheck, FilePlus } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface InfractionGridProps {
    data: Infraction[];
    onDelete: (infraction: Infraction) => void;
    partenaires: Partenaire[];
    rapports: Rapport[];
    invariants: Invariant[];
}

const InfractionCardActions: React.FC<{ infraction: Infraction; onDelete: () => void; }> = ({ onDelete }) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onDelete} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Supprimer
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export const InfractionGrid: React.FC<InfractionGridProps> = ({ data, onDelete, partenaires, rapports, invariants }) => {
    
    const getInvariantTitle = (rapportId: string) => {
        const rapport = rapports.find(r => r.id === rapportId);
        if (!rapport) return "N/A";
        const invariant = invariants.find(i => i.id === rapport.invariant_id);
        return invariant ? invariant.titre : "Invariant inconnu";
    };

    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map(infraction => (
                        <Card key={infraction.id} className="relative flex flex-col">
                           <CardContent className="p-6 flex flex-col gap-4 flex-grow">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-destructive/10 text-destructive p-3 rounded-md w-fit">
                                            <AlertTriangle className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold">{infraction.type_infraction}</h3>
                                            <p className='text-sm text-muted-foreground'>{format(new Date(infraction.date), "d MMM yyyy", { locale: fr })}</p>
                                        </div>
                                    </div>
                                    <InfractionCardActions infraction={infraction} onDelete={() => onDelete(infraction)} />
                                </div>
                                <div className='space-y-2 text-sm'>
                                    <div className='flex items-center gap-2 text-muted-foreground'>
                                        <FileCheck className='h-4 w-4'/>
                                        <span className='font-medium text-foreground'>{getInvariantTitle(infraction.rapports_id)}</span>
                                    </div>
                                    <p><strong>Mesure:</strong> {infraction.mesure_disciplinaire}</p>
                                    <p><strong>Nombre:</strong> {infraction.nombre}</p>
                                </div>
                                 <div className="flex items-center justify-between gap-2">
                                    <div className='flex items-center gap-2'>
                                        {infraction.suivi ? <Badge>Suivi</Badge> : <Badge variant="secondary">Non suivi</Badge>}
                                        {infraction.amelioration ? <Badge variant="outline">Amélioration</Badge> : null}
                                    </div>
                                 </div>
                            </CardContent>
                             <CardFooter>
                                <Button asChild variant="outline" size="sm" className="w-full">
                                    <Link href={`/infractions/${infraction.id}`}>
                                        <FilePlus className="mr-2 h-4 w-4" />
                                        Justificatif
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <p>Aucune infraction trouvée.</p>
                </div>
            )}
        </div>
    );
};
