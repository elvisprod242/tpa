
'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { ControleCabine, Partenaire } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2 } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox";
import { Row } from "@tanstack/react-table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import Image from "next/image";

type CellActionsProps = {
  row: Row<ControleCabine>;
  onEdit: (controle: ControleCabine) => void;
  onDelete: (row: Row<ControleCabine>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const controle = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(controle)}>
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Modifier</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Modifier</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(row)} className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Supprimer</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Supprimer</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </div>
  );
};

type ColumnsProps = {
  onEdit: (controle: ControleCabine) => void;
  onDelete: (row: Row<ControleCabine>) => void;
  partenaires: Partenaire[];
};


const isValidImageUrl = (url: string) => {
    if (!url) return false;
    try {
        const parsedUrl = new URL(url);
        return /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(parsedUrl.pathname);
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

export const getColumns = ({ onEdit, onDelete, partenaires }: ColumnsProps): ColumnDef<ControleCabine>[] => {

  return [
    {
        id: "select",
        header: ({ table }) => (
        <Checkbox
            checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
        />
        ),
        cell: ({ row }) => (
        <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
        />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "file",
        header: "Fichier",
        cell: ({ row }) => {
            const fileUrl = row.original.file;
            const displayUrl = getDisplayUrl(fileUrl);
            const isImage = isValidImageUrl(displayUrl);

            return isImage ? (
                <a href={displayUrl} target="_blank" rel="noopener noreferrer">
                    <Image 
                        src={displayUrl} 
                        alt="Aperçu" 
                        width={64} 
                        height={64} 
                        className="rounded-md object-cover w-16 h-16" 
                    />
                </a>
            ) : (
                <a href={displayUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                    Voir le fichier
                </a>
            );
        }
    },
     {
        accessorKey: "date",
        header: ({ column }) => {
        return (
            <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
            Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        )
        },
        cell: ({ row }) => format(new Date(row.original.date), "d MMMM yyyy", { locale: fr })
    },
    {
        accessorKey: "commentaire",
        header: "Commentaire",
        cell: ({ row }) => {
            const commentaire = row.original.commentaire;
            return <div className="truncate max-w-xs">{commentaire}</div>
        }
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
