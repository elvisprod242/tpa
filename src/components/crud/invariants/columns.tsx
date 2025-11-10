'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Invariant } from "@/lib/types"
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

type CellActionsProps = {
  row: Row<Invariant>;
  onEdit: (invariant: Invariant) => void;
  onDelete: (row: Row<Invariant>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const invariant = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(invariant)}>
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
  onEdit: (invariant: Invariant) => void;
  onDelete: (row: Row<Invariant>) => void;
};

export const getColumns = ({ onEdit, onDelete }: ColumnsProps): ColumnDef<Invariant>[] => {
  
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
        accessorKey: "titre",
        header: ({ column }) => {
        return (
            <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
            Titre
            <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        )
        },
    },
    {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => {
            const description = row.original.description;
            return <div className="truncate max-w-xs">{description}</div>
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
