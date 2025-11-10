'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Vehicule, Conducteur } from "@/lib/types"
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
  row: Row<Vehicule>;
  onEdit: (vehicule: Vehicule) => void;
  onDelete: (row: Row<Vehicule>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const vehicule = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(vehicule)}>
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
  onEdit: (partenaire: Vehicule) => void;
  onDelete: (row: Row<Vehicule>) => void;
  conducteurs: Conducteur[];
};

export const getColumns = ({ onEdit, onDelete, conducteurs }: ColumnsProps): ColumnDef<Vehicule>[] => {
  
  const getConducteurName = (conducteurId: string | null) => {
    if (!conducteurId) return <Badge variant="destructive">Non assigné</Badge>;
    const conducteur = conducteurs.find(c => c.id === conducteurId);
    return conducteur ? `${conducteur.prenom} ${conducteur.nom}` : "Inconnu";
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
        accessorKey: "nom",
        header: ({ column }) => {
        return (
            <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
            Nom du véhicule
            <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        )
        },
        cell: ({ row }) => {
            return <div className="font-medium">{row.original.nom}</div>
        }
    },
    {
        accessorKey: "immatriculation",
        header: "Immatriculation",
        cell: ({ row }) => {
            return <Badge variant="secondary">{row.original.immatriculation}</Badge>
        }
    },
    {
        accessorKey: "conducteur_id",
        header: "Conducteur",
        cell: ({ row }) => getConducteurName(row.original.conducteur_id)
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
