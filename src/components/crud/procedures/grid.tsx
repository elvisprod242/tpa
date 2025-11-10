
'use client';

import React, { useState } from 'react';
import { Procedure, Partenaire } from "@/lib/types";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, MoreVertical, File as FileIcon, ExternalLink } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface ProcedureGridProps {
    data: Procedure[];
    onEdit: (procedure: Procedure) => void;
    onDelete: (procedure: Procedure) => void;
    partenaires: Partenaire[];
}

export const ProcedureGrid: React.FC<ProcedureGridProps> = ({ data, onEdit, onDelete, partenaires }) => {
    
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<Procedure | null>(null);

    const getDisplayUrl = (url: string) => {
        if (url.includes('dropbox.com') && url.endsWith('dl=0')) {
            return url.replace('dl=0', 'raw=1');
        }
        return url;
    }

    const openViewer = (procedure: Procedure) => {
        setSelectedFile(procedure);
        setIsViewerOpen(true);
    };

    const firstProcedure = data.length > 0 ? data[0] : null;
    const partenaire = firstProcedure ? partenaires.find(p => p.id === firstProcedure.partenaire_id) : null;

    return (
        <>
            <Dialog open={isViewerOpen} onOpenChange={setIsViewerOpen}>
                <DialogContent className="max-w-4xl h-[90vh] p-2 flex flex-col">
                     <DialogHeader>
                        <DialogTitle className="sr-only">Aperçu du document</DialogTitle>
                    </DialogHeader>
                    {selectedFile && (
                        <iframe
                            src={`https://docs.google.com/gview?url=${encodeURIComponent(getDisplayUrl(selectedFile.file))}&embedded=true`}
                            className="w-full h-full border-0"
                            title="Aperçu du document"
                        />
                    )}
                </DialogContent>
            </Dialog>

            <div className='space-y-4'>
                {firstProcedure ? (
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileIcon className="h-5 w-5 text-muted-foreground" />
                                        Procédure {partenaire ? `- ${partenaire.nom}` : ''}
                                    </CardTitle>
                                    <CardDescription>
                                        Le document est prêt à être consulté.
                                    </CardDescription>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => onEdit(firstProcedure)}>
                                            <Pencil className="mr-2 h-4 w-4" />
                                            Modifier
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => onDelete(firstProcedure)} className="text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Supprimer
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardHeader>
                        <CardFooter className="flex-col items-stretch gap-2">
                            <Button onClick={() => openViewer(firstProcedure)}>
                                Aperçu dans l'application
                            </Button>
                            <Button asChild variant="outline">
                                <a href={getDisplayUrl(firstProcedure.file)} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Ouvrir dans un nouvel onglet
                                </a>
                            </Button>
                        </CardFooter>
                    </Card>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-4 p-12 text-muted-foreground border rounded-lg h-96">
                        <FileIcon className="w-16 h-16" />
                        <p>Aucune procédure trouvée.</p>
                        <p className="text-sm">Ajoutez une procédure pour l'afficher ici.</p>
                    </div>
                )}
            </div>
        </>
    );
};
