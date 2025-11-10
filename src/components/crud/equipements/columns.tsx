'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Equipement, Vehicule } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2, CheckCircle, XCircle } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox";
import { Row } from "@tanstack/react-table"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { format } from "date-fns";
import { fr } from "date-fns/locale";

type CellActionsProps = {
  row: Row<Equipement>;
  onEdit: (equipement: Equipement) => void;
  onDelete: (row: Row<Equipement>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete }) => {
  const equipement = row.original;

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(equipement)}>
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
  onEdit: (equipement: Equipement) => void;
  onDelete: (row: Row<Equipement>) => void;
  vehicules: Vehicule[];
};

const BooleanCell: React.FC<{ value: boolean }> = ({ value }) => {
    return value ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-red-500" />;
}

export const getColumns = ({ onEdit, onDelete, vehicules }: ColumnsProps): ColumnDef<Equipement>[] => {
  
  const getVehiculeName = (vehiculeId: string) => {
    const vehicule = vehicules.find(v => v.id === vehiculeId);
    return vehicule ? `${vehicule.nom} (${vehicule.immatriculation})` : "N/A";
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
        accessorKey: "date",
        header: ({ column }) => (
            <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                Date
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
        cell: ({ row }) => format(new Date(row.original.date), "d MMM yyyy", { locale: fr })
    },
    {
        accessorKey: "vehicule_id",
        header: "Véhicule",
        cell: ({ row }) => getVehiculeName(row.original.vehicule_id)
    },
    {
        accessorKey: "balise",
        header: "Balise",
        cell: ({ row }) => <BooleanCell value={row.original.balise} />
    },
    {
        accessorKey: "camera",
        header: "Caméra",
        cell: ({ row }) => <BooleanCell value={row.original.camera} />
    },
    {
        accessorKey: "detecteur_de_fatigue",
        header: "Détecteur fatigue",
        cell: ({ row }) => <BooleanCell value={row.original.detecteur_de_fatigue} />
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
