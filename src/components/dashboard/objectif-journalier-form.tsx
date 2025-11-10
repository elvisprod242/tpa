'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ObjectifJournalier } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

const formSchema = z.object({
  partenaire_id: z.string(),
  objectif_journalier: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Le format doit être HH:MM."),
});

type ObjectifJournalierFormValues = z.infer<typeof formSchema>;

interface ObjectifJournalierFormProps {
  initialData?: ObjectifJournalier | null;
  onSuccess: () => void;
  storageKey: string;
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function ObjectifJournalierForm({ initialData, onSuccess, storageKey }: ObjectifJournalierFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);

  const form = useForm<ObjectifJournalierFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData 
      ? { ...initialData, objectif_journalier: initialData.objectif_journalier.substring(0, 5) }
      : {
          partenaire_id: '',
          objectif_journalier: '00:00',
        },
  });

   useEffect(() => {
    const storedActivePartner = localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY);
    if(storedActivePartner) {
        setActivePartnerId(storedActivePartner);
        if (!initialData) {
            form.setValue('partenaire_id', storedActivePartner);
        }
    }
    
    if (initialData) {
        form.reset({
          ...initialData,
          objectif_journalier: initialData.objectif_journalier.substring(0, 5)
        });
    }
  }, [initialData, form]);

  const onSubmit = (data: ObjectifJournalierFormValues) => {
    setIsLoading(true);
    
    setTimeout(() => {
        try {
            const storedData = localStorage.getItem(storageKey);
            const objectifs: ObjectifJournalier[] = storedData ? JSON.parse(storedData) : [];
            const finalData = { ...data, objectif_journalier: `${data.objectif_journalier}:00` }

            const existingObjectiveIndex = objectifs.findIndex(o => o.partenaire_id === activePartnerId);

            if (existingObjectiveIndex > -1) {
                objectifs[existingObjectiveIndex] = { ...objectifs[existingObjectiveIndex], ...finalData, partenaire_id: activePartnerId || '' };
                localStorage.setItem(storageKey, JSON.stringify(objectifs));
                toast({
                    title: "Objectif mis à jour",
                    description: `L'objectif a été mis à jour pour ce partenaire.`,
                });
            } else {
                const newObjectif: ObjectifJournalier = {
                    id: `obj_${storageKey}_${Date.now()}`,
                    ...finalData,
                    partenaire_id: activePartnerId || ''
                };
                const updatedObjectifs = [...objectifs, newObjectif];
                localStorage.setItem(storageKey, JSON.stringify(updatedObjectifs));
                toast({
                    title: "Objectif créé",
                    description: `L'objectif a été créé pour ce partenaire.`,
                });
            }
            onSuccess();
        } catch (error) {
            console.error("Failed to save to localStorage", error);
            toast({
                variant: 'destructive',
                title: 'Erreur',
                description: "Une erreur est survenue lors de la sauvegarde.",
            });
        } finally {
            setIsLoading(false);
        }
    }, 500);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
            control={form.control}
            name="objectif_journalier"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Objectif Journalier (HH:MM)</FormLabel>
                <FormControl>
                    <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <Button type="submit" disabled={isLoading || !activePartnerId}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Définir l\'objectif')}
        </Button>
      </form>
    </Form>
  );
}
