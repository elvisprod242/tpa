
'use client'

import React from "react";
import { ColumnDef } from "@tanstack/react-table"
import { Rapport, Conducteur, Partenaire, Invariant, Infraction } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Pencil, Trash2, AlertTriangle } from "lucide-react"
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
  row: Row<Rapport>;
  onEdit: (rapport: Rapport) => void;
  onDelete: (row: Row<Rapport>) => void;
  onAddInfraction: (rapport: Rapport) => void;
  infractions: Infraction[];
};

const CellActions: React.FC<CellActionsProps> = ({ row, onEdit, onDelete, onAddInfraction, infractions }) => {
  const rapport = row.original;
  const hasInfraction = infractions.some(inf => inf.rapports_id === rapport.id);

  return (
      <div className="flex items-center justify-end gap-2">
        <TooltipProvider>
            {rapport.conducteur_id && !hasInfraction && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => onAddInfraction(rapport)}>
                            <AlertTriangle className="h-4 w-4 text-orange-500" />
                            <span className="sr-only">Ajouter une infraction</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Ajouter une infraction</p>
                    </TooltipContent>
                </Tooltip>
            )}
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => onEdit(rapport)}>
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
  onEdit: (partenaire: Rapport) => void;
  onDelete: (row: Row<Rapport>) => void;
  onAddInfraction: (rapport: Rapport) => void;
  conducteurs: Conducteur[];
  partenaires: Partenaire[];
  invariants?: Invariant[];
  infractions: Infraction[];
};

export const getColumns = ({ onEdit, onDelete, onAddInfraction, conducteurs, partenaires, invariants, infractions }: ColumnsProps): ColumnDef<Rapport>[] => {
  
  const getConducteurName = (conducteurId: string | null) => {
    if (!conducteurId) return <Badge variant="destructive">N/A</Badge>;
    const conducteur = conducteurs.find(c => c.id === conducteurId);
    return conducteur ? `${conducteur.prenom} ${conducteur.nom}` : "Inconnu";
  }
  const getPartenaireName = (partenaireId: string | null) => {
    if (!partenaireId) return <Badge variant="destructive">N/A</Badge>;
    const partenaire = partenaires.find(c => c.id === partenaireId);
    return partenaire ? partenaire.nom : "Inconnu";
  }
  const getInvariantTitle = (invariantId: string | null) => {
    if (!invariantId) return <Badge variant="destructive">N/A</Badge>;
    if (!invariants) return "Chargement...";
    const invariant = invariants.find(i => i.id === invariantId);
    return invariant ? invariant.titre : "Inconnu";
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
        accessorKey: "jour",
        header: "Jour"
    },
    {
        accessorKey: "partenaire_id",
        header: "Partenaire",
        cell: ({ row }) => getPartenaireName(row.original.partenaire_id)
    },
    {
        accessorKey: "conducteur_id",
        header: "Conducteur",
        cell: ({ row }) => getConducteurName(row.original.conducteur_id)
    },
    {
        accessorKey: "invariant_id",
        header: "Invariant",
        cell: ({ row }) => getInvariantTitle(row.original.invariant_id)
    },
    {
        accessorKey: "première heure de début du trajet",
        header: "Début",
    },
    {
        accessorKey: "heure de fin du dernier trajet",
        header: "Fin",
    },
    {
        accessorKey: "temps de conduite (hh:mm:ss)",
        header: "Tps Conduite",
    },
     {
        accessorKey: "temps d'attente (hh:mm:ss)",
        header: "Tps Attente",
    },
    {
        accessorKey: "durée (hh:mm:ss)",
        header: "Durée",
    },
    {
        accessorKey: "Durée de ralenti (hh:mm:ss)",
        header: "Tps Ralenti",
    },
    {
        accessorKey: "Distance (km)",
        header: "Distance (km)",
    },
    {
        accessorKey: "Vitesse moy. (km/h)",
        header: "V. Moy (km/h)",
    },
    {
        accessorKey: "vitesse maximale (km/h)",
        header: "V. Max (km/h)",
    },
    {
        id: "actions",
        cell: ({ row }) => <CellActions row={row} onEdit={onEdit} onDelete={onDelete} onAddInfraction={onAddInfraction} infractions={infractions} />,
        enableHiding: false,
        header: () => <div className="text-right">Actions</div>,
    },
  ];
}
