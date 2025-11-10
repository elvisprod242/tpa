
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Rapport, TempsTravail } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';


const formSchema = z.object({
  analyse_cause: z.string().min(1, "L'analyse est requise."),
  action_prise: z.string().min(1, "L'action est requise."),
  suivi: z.string().min(1, "Le suivi est requis."),
});

type TempsTravailFormValues = z.infer<typeof formSchema>;

interface TempsTravailFormProps {
  initialData?: TempsTravail;
  rapport?: Rapport;
  onSuccess: () => void;
}

export function TempsTravailForm({ initialData, rapport, onSuccess }: TempsTravailFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<TempsTravailFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      analyse_cause: '',
      action_prise: '',
      suivi: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    } else {
      form.reset({
        analyse_cause: '',
        action_prise: '',
        suivi: '',
      });
    }
  }, [initialData, form]);

  const onSubmit = async (data: TempsTravailFormValues) => {
    if (!rapport || !firestore) return;
    setIsLoading(true);

    try {
        if (initialData) {
            const docRef = doc(firestore, 'temps_travail', initialData.id);
            await setDoc(docRef, data, { merge: true });
            toast({
                title: "Analyse mise à jour",
                description: `L'analyse pour le rapport a été mise à jour.`,
            });
        } else {
            const newAnalyse = {
                partenaire_id: rapport.partenaire_id,
                rapports_id: rapport.id,
                ...data,
            };
            await addDoc(collection(firestore, 'temps_travail'), newAnalyse);
            toast({
                title: "Analyse créée",
                description: `L'analyse pour le rapport a été créée.`,
            });
        }
        onSuccess();
    } catch (error) {
        console.error("Failed to save to firestore", error);
        toast({
            variant: 'destructive',
            title: 'Erreur',
            description: "Une erreur est survenue lors de la sauvegarde.",
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="analyse_cause"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Analyse / Cause</FormLabel>
              <FormControl>
                <Textarea placeholder="Analyser les causes..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="action_prise"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Action prise</FormLabel>
              <FormControl>
                <Textarea placeholder="Décrire les actions prises..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="suivi"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Suivi</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un statut de suivi" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Amélioration constatée">Amélioration constatée</SelectItem>
                  <SelectItem value="En attente">En attente</SelectItem>
                  <SelectItem value="Non traité">Non traité</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer l\'analyse')}
        </Button>
      </form>
    </Form>
  );
}
