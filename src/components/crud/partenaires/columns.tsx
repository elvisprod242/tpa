'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Partenaire } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Row } from "@tanstack/react-table"
import { Checkbox } from "@/components/ui/checkbox";


type CellActionsProps = {
  row: Row<Partenaire>;
  onEdit: (partenaire: Partenaire) => void;
  onDelete: (row: Row<Partenaire>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const partenaire = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(partenaire)}>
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
  onEdit: (partenaire: Partenaire) => void;
  onDelete: (row: Row<Partenaire>) => void;
};

export const columns = ({ onEdit, onDelete }: ColumnsProps): ColumnDef<Partenaire>[] => [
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
    accessorKey: "nom",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Nom
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
        return <div className="font-medium">{row.original.nom}</div>
    }
  },
  {
    id: "actions",
    cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
    enableHiding: false,
    header: () => <div className="text-right">Actions</div>,
  },
]
