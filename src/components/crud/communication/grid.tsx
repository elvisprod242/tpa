
'use client';

import React from 'react';
import { PlanningCommunication } from "@/lib/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, MoreVertical, User, Eye, Megaphone } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from 'next/link';

interface CommunicationGridProps {
    data: PlanningCommunication[];
    onEdit: (planning: PlanningCommunication) => void;
    onDelete: (planning: PlanningCommunication) => void;
}

const CommunicationCardActions: React.FC<{ planning: PlanningCommunication; onEdit: () => void; onDelete: () => void; }> = ({ onEdit, onDelete }) => {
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

const PlanningCard: React.FC<{ planning: PlanningCommunication; onEdit: () => void; onDelete: () => void; }> = ({ planning, onEdit, onDelete }) => {
    return (
        <Card className="relative flex flex-col">
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="font-headline text-lg">{planning.theme}</CardTitle>
                <CommunicationCardActions planning={planning} onEdit={onEdit} onDelete={onDelete} />
            </CardHeader>
            <CardContent className="flex-grow">
                <div className='flex justify-between items-center text-sm text-muted-foreground'>
                    <div className="flex items-center gap-2">
                        <User className='h-4 w-4'/>
                        <span className='font-medium text-foreground'>{planning.animateur}</span>
                    </div>
                    <span>{planning.periode}</span>
                </div>
            </CardContent>
            <CardFooter>
                 <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href={`/communication/${planning.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        Gérer les communications
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    )
}

export const CommunicationGrid: React.FC<CommunicationGridProps> = ({ data, onEdit, onDelete }) => {

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                <Megaphone className="w-16 h-16" />
                <p>Aucun planning de communication trouvé.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.map(planning => (
                <PlanningCard 
                    key={planning.id} 
                    planning={planning} 
                    onEdit={() => onEdit(planning)} 
                    onDelete={() => onDelete(planning)}
                />
            ))}
        </div>
    );
};
