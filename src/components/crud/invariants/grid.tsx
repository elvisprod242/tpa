'use client';

import React, { useState } from 'react';
import { Invariant, Partenaire } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, FileCheck, MoreVertical, Handshake } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from '@/components/ui/input';

interface InvariantGridProps {
    data: Invariant[];
    onEdit: (invariant: Invariant) => void;
    onDelete: (invariant: Invariant) => void;
}

const InvariantCardActions: React.FC<{ invariant: Invariant; onEdit: () => void; onDelete: () => void; }> = ({ onEdit, onDelete }) => {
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

export const InvariantGrid: React.FC<InvariantGridProps> = ({ data, onEdit, onDelete }) => {

    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map(invariant => (
                        <Card key={invariant.id} className="relative">
                           <CardHeader className='flex-row items-center justify-between'>
                                <CardTitle className="font-headline text-lg">{invariant.titre}</CardTitle>
                                <InvariantCardActions invariant={invariant} onEdit={() => onEdit(invariant)} onDelete={() => onDelete(invariant)} />
                           </CardHeader>
                           <CardContent className="flex flex-col gap-4">
                                <CardDescription className='line-clamp-3'>{invariant.description}</CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground">
                    <FileCheck className="w-16 h-16" />
                    <p>Aucun invariant trouvé.</p>
                </div>
            )}
        </div>
    );
};
