'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Conducteur } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2, Eye } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox";
import { Row } from "@tanstack/react-table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import Link from "next/link";

type CellActionsProps = {
  row: Row<Conducteur>;
  onEdit: (conducteur: Conducteur) => void;
  onDelete: (row: Row<Conducteur>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const conducteur = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" asChild>
                        <Link href={`/conducteurs/${conducteur.id}`}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">Voir</span>
                        </Link>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Voir les détails</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(conducteur)}>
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
  onEdit: (partenaire: Conducteur) => void;
  onDelete: (row: Row<Conducteur>) => void;
};

export const getColumns = ({ onEdit, onDelete }: ColumnsProps): ColumnDef<Conducteur>[] => [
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
        return <Link href={`/conducteurs/${row.original.id}`} className="font-medium hover:underline">{row.original.nom} {row.original.prenom}</Link>
    }
  },
  {
    accessorKey: "lieu_travail",
    header: "Lieu de travail",
  },
  {
    accessorKey: "numero_permis",
    header: "N° Permis",
  },
  {
    accessorKey: "categorie_permis",
    header: "Catégorie",
    cell: ({ row }) => {
        return <Badge variant="secondary">{row.original.categorie_permis}</Badge>
    }
  },
  {
    accessorKey: "cle_obc",
    header: "Clé OBC",
  },
  {
    id: "actions",
    cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
    enableHiding: false,
    header: () => <div className="text-right">Actions</div>,
  },
]
