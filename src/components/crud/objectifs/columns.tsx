
'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Objectif, Invariant, User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2, PlusCircle } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox";
import { Row } from "@tanstack/react-table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge";

type DisplayObjectif = Partial<Objectif> & {
    invariant_id: string;
    invariant_titre: string;
}

type CellActionsProps = {
  row: Row<DisplayObjectif>;
  onEdit: (objectif: DisplayObjectif) => void;
  onDelete: (row: Row<DisplayObjectif>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const objectif = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(objectif)}>
                        {objectif.id ? <Pencil className="h-4 w-4" /> : <PlusCircle className="h-4 w-4 text-green-500" />}
                        <span className="sr-only">{objectif.id ? 'Modifier' : 'Ajouter'}</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{objectif.id ? 'Modifier' : 'Ajouter'} l'objectif</p>
                </TooltipContent>
            </Tooltip>
            {objectif.id && (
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
            )}
        </TooltipProvider>
      </div>
  );
};


type ColumnsProps = {
  onEdit: (objectif: DisplayObjectif) => void;
  onDelete: (row: Row<DisplayObjectif>) => void;
  users: User[];
};

export const getColumns = ({ onEdit, onDelete, users }: ColumnsProps): ColumnDef<DisplayObjectif>[] => {
  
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
          disabled={!row.original.id}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "invariant_titre",
      header: "Invariant",
    },
     {
      accessorKey: "chapitre",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Chapitre
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => row.original.chapitre || <span className="text-muted-foreground italic">Non défini</span>,
    },
    {
      accessorKey: "cible",
      header: "Cible",
      cell: ({ row }) => row.original.cible ? `${row.original.cible} ${row.original.unite || ''}` : <span className="text-muted-foreground italic">Non défini</span>
    },
    {
      accessorKey: "mode",
      header: "Mode",
      cell: ({ row }) => row.original.mode || <span className="text-muted-foreground italic">Non défini</span>
    },
    {
      accessorKey: "frequence",
      header: "Fréquence",
      cell: ({ row }) => row.original.frequence || <span className="text-muted-foreground italic">Non défini</span>
    },
    {
      accessorKey: "user_id",
      header: "Utilisateur",
      cell: ({ row }) => row.original.user_id || <span className="text-muted-foreground italic">Non défini</span>
    },
    {
      id: "actions",
      cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
      enableHiding: false,
      header: () => <div className="text-right">Actions</div>,
    },
  ]
}
