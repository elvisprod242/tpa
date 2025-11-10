
'use client';

import React from 'react';
import { Objectif, Invariant } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, GanttChartSquare, MoreVertical, FileCheck, CircleUser, PlusCircle } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';

type DisplayObjectif = Partial<Objectif> & {
    invariant_id: string;
    invariant_titre: string;
}

interface ObjectifGridProps {
    data: DisplayObjectif[];
    onEdit: (objectif: DisplayObjectif) => void;
    onDelete: (objectif: DisplayObjectif) => void;
}

const ObjectifCardActions: React.FC<{ objectif: DisplayObjectif; onEdit: () => void; onDelete: () => void; }> = ({ objectif, onEdit, onDelete }) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>
                    {objectif.id ? <Pencil className="mr-2 h-4 w-4" /> : <PlusCircle className="mr-2 h-4 w-4 text-green-500" />}
                    {objectif.id ? 'Modifier' : 'Ajouter un objectif'}
                </DropdownMenuItem>
                {objectif.id && (
                    <DropdownMenuItem onClick={onDelete} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Supprimer
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export const ObjectifGrid: React.FC<ObjectifGridProps> = ({ data, onEdit, onDelete }) => {
    
    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map(objectif => (
                        <Card key={objectif.invariant_id} className="flex flex-col">
                           <CardHeader className='flex-row items-start justify-between'>
                                <div className='space-y-1.5'>
                                    <CardTitle className="font-headline text-lg">{objectif.invariant_titre}</CardTitle>
                                    <CardDescription className='flex items-center gap-2'>
                                        <FileCheck className='h-4 w-4'/>
                                        {objectif.chapitre || <span className="italic text-muted-foreground">Aucun chapitre</span>}
                                    </CardDescription>
                                </div>
                                <ObjectifCardActions objectif={objectif} onEdit={() => onEdit(objectif)} onDelete={() => onDelete(objectif)} />
                           </CardHeader>
                           <CardContent className="flex flex-col gap-4 flex-grow">
                                {objectif.id ? (
                                    <>
                                        <div className='space-y-2 text-sm'>
                                            <p><strong>Cible:</strong> {objectif.cible} {objectif.unite}</p>
                                            <p><strong>Mode:</strong> {objectif.mode}</p>
                                            <p><strong>Fréquence:</strong> {objectif.frequence}</p>
                                        </div>
                                        <div className="flex items-center gap-2 pt-4 border-t mt-auto">
                                            <Badge variant="outline">{objectif.mode}</Badge>
                                            <Badge variant="secondary">{objectif.frequence}</Badge>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground flex-grow">
                                        <p className="text-sm">Aucun objectif défini.</p>
                                        <Button variant="link" size="sm" onClick={() => onEdit(objectif)}>
                                            <PlusCircle className="mr-2 h-4 w-4" />
                                            Ajouter un objectif
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <GanttChartSquare className="w-16 h-16" />
                    <p>Aucun invariant trouvé pour ce partenaire.</p>
                </div>
            )}
        </div>
    );
};
