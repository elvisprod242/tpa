
'use client';

import React from 'react';
import { Communication } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, MoreVertical, Youtube, File, FileSpreadsheet } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CommunicationDetailGridProps {
    data: Communication[];
    onEdit: (communication: Communication) => void;
    onDelete: (communication: Communication) => void;
}

const CommunicationCardActions: React.FC<{ communication: Communication; onEdit: () => void; onDelete: () => void; }> = ({ onEdit, onDelete }) => {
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

const getDisplayUrl = (url: string) => {
    if (url.includes('dropbox.com') && url.endsWith('dl=0')) {
        return url.replace('dl=0', 'raw=1');
    }
    return url;
}

export const CommunicationDetailGrid: React.FC<CommunicationDetailGridProps> = ({ data, onEdit, onDelete }) => {

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground border rounded-lg">
                <p>Aucune communication trouvée pour ce planning.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.map(communication => (
                <Card key={communication.id} className="relative flex flex-col">
                    <CardHeader className="flex-row items-center justify-between pb-2">
                         <CardTitle className="font-headline text-lg">{communication.canal}</CardTitle>
                        <CommunicationCardActions communication={communication} onEdit={() => onEdit(communication)} onDelete={() => onDelete(communication)} />
                    </CardHeader>
                    <CardContent className="flex-grow flex flex-col justify-center">
                        <div className="flex justify-around items-center pt-4 border-t">
                            {communication.video && (
                                <a href={getDisplayUrl(communication.video)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 text-red-500 hover:text-red-600 transition-colors">
                                    <Youtube className="h-8 w-8" />
                                    <span className="text-xs">Vidéo</span>
                                </a>
                            )}
                            {communication.pdf && (
                                <a href={getDisplayUrl(communication.pdf)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 text-blue-500 hover:text-blue-600 transition-colors">
                                    <File className="h-8 w-8" />
                                     <span className="text-xs">PDF</span>
                                </a>
                            )}
                            {communication.excel && (
                                <a href={getDisplayUrl(communication.excel)} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 text-green-500 hover:text-green-600 transition-colors">
                                    <FileSpreadsheet className="h-8 w-8" />
                                     <span className="text-xs">Excel</span>
                                </a>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};
