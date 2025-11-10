
'use client';

import React, { useState, useRef } from 'react';
import { InfractionFile } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, MoreVertical, FileText, ExternalLink, Maximize } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Image from 'next/image';

interface InfractionFileGridProps {
    data: InfractionFile[];
    onEdit: (file: InfractionFile) => void;
    onDelete: (file: InfractionFile) => void;
}

const FileCardActions: React.FC<{ file: InfractionFile; onEdit: () => void; onDelete: () => void; }> = ({ onEdit, onDelete }) => {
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

export const InfractionFileGrid: React.FC<InfractionFileGridProps> = ({ data, onEdit, onDelete }) => {
    
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [selectedFileUrl, setSelectedFileUrl] = useState<string | null>(null);
    const viewerRef = useRef<HTMLDivElement>(null);

    const openViewer = (file: InfractionFile) => {
        setSelectedFileUrl(file.file);
        setIsViewerOpen(true);
    };

    const isImage = (url: string) => {
        try {
            const parsedUrl = new URL(url);
            return /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(parsedUrl.pathname);
        } catch (e) {
            return false;
        }
    }
    
    const getDisplayUrl = (url: string) => {
        if (url.includes('dropbox.com') && url.endsWith('dl=0')) {
            return url.replace('dl=0', 'raw=1');
        }
        return url;
    }

    const handleFullScreen = () => {
        if (viewerRef.current) {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                viewerRef.current.requestFullscreen();
            }
        }
    };

    return (
        <div className='space-y-4'>
             <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
                <DialogContent ref={viewerRef} className="max-w-4xl h-[90vh] p-2 flex flex-col items-center justify-center">
                    <DialogHeader className="absolute top-2 right-12 z-10">
                        <DialogTitle className="sr-only">Aperçu du document</DialogTitle>
                        <Button variant="ghost" size="icon" onClick={handleFullScreen}>
                            <Maximize className="h-5 w-5" />
                        </Button>
                    </DialogHeader>
                    {selectedFileUrl && (
                        isImage(getDisplayUrl(selectedFileUrl)) ? (
                             <div className="relative w-full h-full">
                                <Image
                                    src={getDisplayUrl(selectedFileUrl)}
                                    alt="Aperçu du justificatif"
                                    fill
                                    className="object-contain"
                                />
                            </div>
                        ) : (
                           <iframe
                                src={getDisplayUrl(selectedFileUrl)}
                                className="w-full h-full border-0"
                                title="Aperçu du document"
                            />
                        )
                    )}
                </DialogContent>
            </Dialog>
            {data.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {data.map(file => (
                        <Card key={file.id} className="relative flex flex-col">
                           <CardHeader className='flex-row items-center justify-between pb-2'>
                                <div className='flex items-center gap-4 min-w-0'>
                                    <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-md w-fit flex-shrink-0">
                                        <FileText className="h-6 w-6 text-destructive" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-headline text-lg truncate" title={file.file}>
                                            Justificatif
                                        </p>
                                    </div>
                                </div>
                                <FileCardActions file={file} onEdit={() => onEdit(file)} onDelete={() => onDelete(file)} />
                           </CardHeader>
                           <CardContent className="flex flex-col gap-4 flex-grow pt-2">
                                <CardDescription className='line-clamp-3'>{file.description}</CardDescription>
                                <div className="grid grid-cols-2 gap-2 mt-auto">
                                    <Button variant="outline" size="sm" className="w-full" onClick={() => openViewer(file)}>
                                        Aperçu du justificatif
                                    </Button>
                                    <Button variant="secondary" size="sm" className="w-full" asChild>
                                        <a href={getDisplayUrl(file.file)} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="mr-2 h-4 w-4" />
                                            Ouvrir
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground border rounded-lg">
                    <FileText className="w-16 h-16" />
                    <p>Aucun justificatif trouvé.</p>
                </div>
            )}
        </div>
    );
};
