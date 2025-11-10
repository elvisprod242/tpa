
'use client';

import React, { useState, useRef } from 'react';
import { ControleCabine } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, ClipboardCheck, MoreVertical, File as FileIcon, ExternalLink, Maximize } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface ControleCabineGridProps {
    data: ControleCabine[];
    onEdit: (controle: ControleCabine) => void;
    onDelete: (controle: ControleCabine) => void;
}

const ControleCabineCardActions: React.FC<{ controle: ControleCabine; onEdit: () => void; onDelete: () => void; }> = ({ onEdit, onDelete }) => {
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

const isValidImageUrl = (url: string) => {
    if (!url) return false;
    try {
        const parsedUrl = new URL(url);
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg'];
        return imageExtensions.some(ext => parsedUrl.pathname.toLowerCase().endsWith(ext));
    } catch (e) {
        return false;
    }
};

const getDisplayUrl = (url: string) => {
    if (url.includes('dropbox.com') && url.endsWith('dl=0')) {
        return url.replace('dl=0', 'raw=1');
    }
    return url;
}


export const ControleCabineGrid: React.FC<ControleCabineGridProps> = ({ data, onEdit, onDelete }) => {
    const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
    const viewerRef = useRef<HTMLDivElement>(null);
    
    const openViewer = (fileUrl: string) => {
        setSelectedFileUrl(fileUrl);
    };

    const handleFullScreen = () => {
        if (viewerRef.current) {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                viewerRef.current.requestFullscreen();
            }
        }
    };
    
    const isImage = selectedFileUrl ? isValidImageUrl(getDisplayUrl(selectedFileUrl)) : false;

    return (
        <div className='space-y-4'>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {data.map(controle => {
                        const isFileImage = isValidImageUrl(getDisplayUrl(controle.file));
                        return (
                            <Card key={controle.id} className="relative flex flex-col">
                                {isFileImage ? (
                                    <div className="relative h-40 w-full cursor-pointer" onClick={() => openViewer(controle.file)}>
                                        <Image
                                            src={getDisplayUrl(controle.file)}
                                            alt={`Contrôle du ${format(new Date(controle.date), "d MMM yyyy", { locale: fr })}`}
                                            fill
                                            className="object-cover rounded-t-lg"
                                        />
                                    </div>
                                ) : (
                                    <div className="bg-muted p-3 rounded-t-lg w-full flex items-center justify-center h-40">
                                       <ClipboardCheck className="h-16 w-16 text-muted-foreground" />
                                    </div>
                                )}
                                <CardHeader className='flex-row items-center justify-between pb-2'>
                                    <div>
                                        <CardTitle className="font-headline text-lg">Contrôle du</CardTitle>
                                        <CardDescription>
                                            {format(new Date(controle.date), "d MMMM yyyy", { locale: fr })}
                                        </CardDescription>
                                    </div>
                                    <ControleCabineCardActions controle={controle} onEdit={() => onEdit(controle)} onDelete={() => onDelete(controle)} />
                                </CardHeader>
                                <CardContent className='pt-0 flex-grow'>
                                    <p className='text-sm text-muted-foreground line-clamp-2'>{controle.commentaire}</p>
                                </CardContent>
                                <CardFooter className="grid grid-cols-2 gap-2">
                                     <Button variant="outline" size="sm" className="w-full" onClick={() => openViewer(controle.file)}>
                                        Aperçu
                                    </Button>
                                    <Button variant="secondary" size="sm" className="w-full" asChild>
                                        <a href={getDisplayUrl(controle.file)} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="mr-2 h-4 w-4" />
                                            Ouvrir
                                        </a>
                                    </Button>
                                </CardFooter>
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground border rounded-lg h-96">
                    <ClipboardCheck className="w-16 h-16" />
                    <p>Aucun contrôle de cabine trouvé.</p>
                </div>
            )}
            
            <Dialog open={!!selectedFileUrl} onOpenChange={(isOpen) => !isOpen && setSelectedFileUrl(null)}>
                <DialogContent ref={viewerRef} className="max-w-4xl h-[90vh] p-2 flex flex-col">
                    <DialogHeader className="absolute top-2 right-12 z-10">
                         <DialogTitle className="sr-only">Aperçu du document</DialogTitle>
                         <Button variant="ghost" size="icon" onClick={handleFullScreen}>
                            <Maximize className="h-5 w-5" />
                        </Button>
                    </DialogHeader>
                    {selectedFileUrl && (
                        isImage ? (
                             <div className="relative w-full h-full">
                                <Image
                                    src={getDisplayUrl(selectedFileUrl)}
                                    alt="Aperçu du contrôle"
                                    fill
                                    className="object-contain"
                                />
                            </div>
                        ) : (
                           <iframe
                                src={`https://docs.google.com/gview?url=${encodeURIComponent(getDisplayUrl(selectedFileUrl))}&embedded=true`}
                                className="w-full h-full border-0"
                                title="Aperçu du document"
                            />
                        )
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};
