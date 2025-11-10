
'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Communication } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2, Youtube, File, FileSpreadsheet } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox";
import { Row } from "@tanstack/react-table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type CellActionsProps = {
  row: Row<Communication>;
  onEdit: (communication: Communication) => void;
  onDelete: (row: Row<Communication>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const communication = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            {communication.video && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <a href={communication.video} target="_blank" rel="noopener noreferrer">
                                <Youtube className="h-4 w-4 text-red-500" />
                                <span className="sr-only">Voir la vidéo</span>
                            </a>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Voir la vidéo</p>
                    </TooltipContent>
                </Tooltip>
            )}
             {communication.pdf && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <a href={communication.pdf} target="_blank" rel="noopener noreferrer">
                                <File className="h-4 w-4 text-blue-500" />
                                <span className="sr-only">Voir le PDF</span>
                            </a>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Voir le PDF</p>
                    </TooltipContent>
                </Tooltip>
            )}
             {communication.excel && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" asChild>
                            <a href={communication.excel} target="_blank" rel="noopener noreferrer">
                                <FileSpreadsheet className="h-4 w-4 text-green-500" />
                                <span className="sr-only">Voir le fichier Excel</span>
                            </a>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Voir le fichier Excel</p>
                    </TooltipContent>
                </Tooltip>
            )}
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(communication)}>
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
  onEdit: (communication: Communication) => void;
  onDelete: (row: Row<Communication>) => void;
};

export const getColumns = ({ onEdit, onDelete }: ColumnsProps): ColumnDef<Communication>[] => {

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
        accessorKey: "canal",
        header: ({ column }) => {
        return (
            <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
            Canal
            <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        )
        },
    },
    {
        accessorKey: "links",
        header: "Liens",
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                {row.original.video && (
                    <a href={row.original.video} target="_blank" rel="noopener noreferrer" className="text-red-500 hover:underline">
                        Vidéo
                    </a>
                )}
                 {row.original.pdf && (
                    <a href={row.original.pdf} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                        PDF
                    </a>
                )}
                 {row.original.excel && (
                    <a href={row.original.excel} target="_blank" rel="noopener noreferrer" className="text-green-500 hover:underline">
                        Excel
                    </a>
                )}
            </div>
        )
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
