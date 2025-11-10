
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Vehicule, Conducteur } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères."),
  immatriculation: z.string().min(1, "L'immatriculation est requise."),
  conducteur_id: z.string().nullable(),
});

type VehiculeFormValues = z.infer<typeof formSchema>;

interface VehiculeFormProps {
  initialData?: Vehicule;
  onSuccess: () => void;
  conducteurs: Conducteur[];
}

export function VehiculeForm({ initialData, onSuccess, conducteurs }: VehiculeFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<VehiculeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      nom: '',
      immatriculation: '',
      conducteur_id: null,
    },
  });

  useEffect(() => {
    if (initialData) {
        form.reset(initialData);
    }
  }, [initialData, form]);

  const onSubmit = async (data: VehiculeFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { ...data, conducteur_id: data.conducteur_id === "unassigned" ? null : data.conducteur_id };

        if (initialData) {
            const docRef = doc(firestore, 'vehicules', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Véhicule mis à jour",
                description: `Le véhicule "${data.nom}" a été mis à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'vehicules'), finalData);
            toast({
                title: "Véhicule créé",
                description: `Le véhicule "${data.nom}" a été créé.`,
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
            name="nom"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nom du véhicule</FormLabel>
                <FormControl>
                    <Input placeholder="Camion Renault" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="immatriculation"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Immatriculation</FormLabel>
                <FormControl>
                    <Input placeholder="AA-123-BB" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
          control={form.control}
          name="conducteur_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Conducteur</FormLabel>
              <Select onValueChange={field.onChange} value={field.value ?? 'unassigned'}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un conducteur" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="unassigned">Non assigné</SelectItem>
                  {conducteurs.map((conducteur) => (
                    <SelectItem key={conducteur.id} value={conducteur.id}>
                      {conducteur.prenom} {conducteur.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer le véhicule')}
        </Button>
      </form>
    </Form>
  );
}
