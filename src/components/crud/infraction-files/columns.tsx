'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { InfractionFile } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2, File } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox";
import { Row } from "@tanstack/react-table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type CellActionsProps = {
  row: Row<InfractionFile>;
  onEdit: (file: InfractionFile) => void;
  onDelete: (row: Row<InfractionFile>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const file = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(file)}>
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
  onEdit: (file: InfractionFile) => void;
  onDelete: (row: Row<InfractionFile>) => void;
};

export const getColumns = ({ onEdit, onDelete }: ColumnsProps): ColumnDef<InfractionFile>[] => {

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
        header: ({ column }) => {
        return (
            <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
            Fichier
            <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        )
        },
        cell: ({ row }) => (
            <a 
                href={row.original.file} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-2 text-primary hover:underline"
            >
                <File className="h-4 w-4 text-muted-foreground" />
                <span>{row.original.file.split('/').pop()}</span>
            </a>
        )
    },
    {
        accessorKey: "description",
        header: "Description",
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
