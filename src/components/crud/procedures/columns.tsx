'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Procedure, Partenaire } from "@/lib/types"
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

type CellActionsProps = {
  row: Row<Procedure>;
  onEdit: (procedure: Procedure) => void;
  onDelete: (row: Row<Procedure>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const procedure = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(procedure)}>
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
  onEdit: (procedure: Procedure) => void;
  onDelete: (row: Row<Procedure>) => void;
  partenaires: Partenaire[];
};

export const getColumns = ({ onEdit, onDelete, partenaires }: ColumnsProps): ColumnDef<Procedure>[] => {
  
  const getPartenaireName = (partenaireId: string | null) => {
    if (!partenaireId) return <Badge variant="destructive">N/A</Badge>;
    const partenaire = partenaires.find(c => c.id === partenaireId);
    return partenaire ? partenaire.nom : "Inconnu";
  }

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
    },
    {
        accessorKey: "partenaire_id",
        header: "Partenaire",
        cell: ({ row }) => getPartenaireName(row.original.partenaire_id)
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
