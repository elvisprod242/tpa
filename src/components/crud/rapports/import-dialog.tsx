
'use client';

import { useState } from 'react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Conducteur, Invariant, Rapport } from '@/lib/types';
import { Loader2, UploadCloud } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useFirestore } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';

interface ExcelImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  conducteurs: Conducteur[];
  invariants: Invariant[];
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function ExcelImportDialog({
  isOpen,
  onClose,
  onSuccess,
  conducteurs,
  invariants,
}: ExcelImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleImport = async () => {
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'Aucun fichier sélectionné',
        description: 'Veuillez sélectionner un fichier Excel à importer.',
      });
      return;
    }
    if (!firestore) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary', cellDates: true, cellNF: true });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const json: any[] = XLSX.utils.sheet_to_json(worksheet, { raw: true });

        const activePartnerId = localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY);
        if (!activePartnerId) {
            throw new Error("Aucun partenaire actif sélectionné.");
        }
        
        const rapportsCollection = collection(firestore, 'rapports');

        const newRapportsPromises = json.map((row: any) => {
            const conducteurName = row.conducteur?.toString().trim().toLowerCase();
            const conducteur = conducteurs.find(
                c => `${c.nom.toLowerCase()} ${c.prenom.toLowerCase()}` === conducteurName || c.nom.toLowerCase() === conducteurName
            );
            
            const date = row.Date ? new Date(row.Date).toISOString() : new Date().toISOString();

            const formatTimeValue = (value: any): string => {
              if (typeof value === 'number') {
                  const date = XLSX.SSF.parse_date_code(value);
                  const hours = String(date.H).padStart(2, '0');
                  const minutes = String(date.M).padStart(2, '0');
                  const seconds = String(date.S).padStart(2, '0');
                  return `${hours}:${minutes}:${seconds}`;
              }
              if (typeof value === 'string') {
                  if (value.match(/^\d{1,2}:\d{2}(:\d{2})?$/)) {
                      return value;
                  }
              }
               if (value instanceof Date) {
                 return value.toTimeString().split(' ')[0];
              }
              return "00:00:00";
            };

            const formatNumberValue = (value: any): string => {
                if (typeof value === 'number') {
                    return String(value).replace('.', ',');
                }
                if (typeof value === 'string') {
                    return value.replace(/[^\d,.-]/g, '').replace('.', ',');
                }
                return '0';
            };


            const newRapport = {
                date: date,
                jour: row.Jour || '',
                partenaire_id: activePartnerId,
                conducteur_id: conducteur?.id || '',
                invariant_id: '',
                "première heure de début du trajet": formatTimeValue(row["Première heure de début du trajet"]),
                "heure de fin du dernier trajet": formatTimeValue(row["Heure de fin du dernier trajet"]),
                "temps de conduite (hh:mm:ss)": formatTimeValue(row["Temps de conduite (hh:mm:ss)"]),
                "temps d'attente (hh:mm:ss)": formatTimeValue(row["Temps d'attente (hh:mm:ss)"]),
                "durée (hh:mm:ss)": formatTimeValue(row["durée (hh:mm:ss)"]),
                "Durée de ralenti (hh:mm:ss)": formatTimeValue(row["Durée de ralenti (hh:mm:ss)"]),
                "Distance (km)": formatNumberValue(row["Distance (km)"]),
                "Vitesse moy. (km/h)": formatNumberValue(row["Vitesse moy. (km/h)"]),
                "vitesse maximale (km/h)": formatNumberValue(row["vitesse maximale (km/h)"]),
            };
            return addDoc(rapportsCollection, newRapport);
        });

        await Promise.all(newRapportsPromises);

        toast({
          title: 'Importation réussie',
          description: `${json.length} rapports ont été importés.`,
        });
        onSuccess();
      } catch (error: any) {
        console.error('Erreur lors de l\'importation:', error);
        toast({
          variant: 'destructive',
          title: 'Erreur d\'importation',
          description: error.message || 'Le fichier Excel est peut-être mal formaté.',
        });
      } finally {
        setIsLoading(false);
        setFile(null);
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importer des rapports depuis Excel</DialogTitle>
          <DialogDescription>
            Sélectionnez un fichier .xlsx contenant les données des rapports. Assurez-vous que les colonnes correspondent au modèle attendu.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <div className="flex items-center justify-center w-full">
                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground">
                            <span className="font-semibold">Cliquez pour choisir</span> ou glissez-déposez
                        </p>
                        <p className="text-xs text-muted-foreground">Fichiers .XLSX ou .XLS</p>
                        {file && <p className="mt-4 text-sm text-primary">{file.name}</p>}
                    </div>
                    <Input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept=".xlsx, .xls" />
                </label>
            </div> 
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Annuler
          </Button>
          <Button onClick={handleImport} disabled={isLoading || !file}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Importer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
