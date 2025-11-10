

'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Infraction, Partenaire, Rapport, Invariant } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Trash2 } from "lucide-react"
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

type CellActionsProps = {
  row: Row<Infraction>;
  onDelete: (row: Row<Infraction>) => void;
};

const CellActions: React.FC<CellActionsProps> = ({ row, onDelete }) => {
  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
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
  onDelete: (row: Row<Infraction>) => void;
  partenaires: Partenaire[];
  rapports: Rapport[];
  invariants: Invariant[];
};

export const getColumns = ({ onDelete, partenaires, rapports, invariants }: ColumnsProps): ColumnDef<Infraction>[] => {
  
  const getInvariantTitle = (rapportId: string) => {
    const rapport = rapports.find(r => r.id === rapportId);
    if (!rapport) return "N/A";
    const invariant = invariants.find(i => i.id === rapport.invariant_id);
    return invariant ? invariant.titre : "Invariant inconnu";
  };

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
        cell: ({ row }) => {
            return <span>{format(new Date(row.original.date), "d MMMM yyyy", { locale: fr })}</span>
        }
    },
    {
        accessorKey: "type_infraction",
        header: "Type d'infraction",
    },
    {
        accessorKey: "rapports_id",
        header: "Invariant",
        cell: ({ row }) => getInvariantTitle(row.original.rapports_id)
    },
    {
        accessorKey: "nombre",
        header: "Nombre",
    },
    {
        accessorKey: "mesure_disciplinaire",
        header: "Mesure",
    },
    {
        accessorKey: "suivi",
        header: "Suivi",
        cell: ({ row }) => {
            return row.original.suivi ? <Badge>Oui</Badge> : <Badge variant="secondary">Non</Badge>
        }
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onDelete={onDelete} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
