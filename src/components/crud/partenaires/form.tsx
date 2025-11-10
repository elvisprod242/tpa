'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Partenaire } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useFirestore } from '@/firebase';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  nom: z.string().min(2, {
    message: "Le nom doit contenir au moins 2 caractères.",
  }),
});

type PartenaireFormValues = z.infer<typeof formSchema>;

interface PartenaireFormProps {
  initialData?: Partenaire;
  onSuccess: () => void;
}

export function PartenaireForm({ initialData, onSuccess }: PartenaireFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<PartenaireFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      nom: '',
    },
  });

  const onSubmit = async (data: PartenaireFormValues) => {
    if (!firestore) {
        toast({ variant: 'destructive', title: 'Erreur', description: 'Firestore n\'est pas disponible.' });
        return;
    }

    setIsLoading(true);
    
    try {
        if (initialData) {
            // Update existing document
            const docRef = doc(firestore, 'partenaires', initialData.id);
            await setDoc(docRef, data, { merge: true });
            toast({
                title: "Partenaire mis à jour",
                description: `Le partenaire "${data.nom}" a été mis à jour.`,
            });
        } else {
            // Create new document
            const collectionRef = collection(firestore, 'partenaires');
            await addDoc(collectionRef, data);
            toast({
                title: "Partenaire créé",
                description: `Le partenaire "${data.nom}" a été créé.`,
            });
        }
        onSuccess();
    } catch (error) {
        console.error("Firestore error:", error);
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="nom"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom du partenaire</FormLabel>
              <FormControl>
                <Input placeholder="Nom du partenaire" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer le partenaire')}
        </Button>
      </form>
    </Form>
  );
}
