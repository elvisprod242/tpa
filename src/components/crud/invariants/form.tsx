'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Invariant } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  partenaire_id: z.string().min(1, "Le partenaire est requis."),
  titre: z.string().min(3, "Le titre est requis."),
  description: z.string().min(10, "La description est requise."),
});

type InvariantFormValues = z.infer<typeof formSchema>;

interface InvariantFormProps {
  initialData?: Invariant;
  onSuccess: () => void;
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function InvariantForm({ initialData, onSuccess }: InvariantFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  const firestore = useFirestore();

  const form = useForm<InvariantFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      partenaire_id: '',
      titre: '',
      description: '',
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
        form.reset(initialData);
    }
  }, [initialData, form]);


  const onSubmit = async (data: InvariantFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        if (initialData) {
            const docRef = doc(firestore, 'invariants', initialData.id);
            await setDoc(docRef, data, { merge: true });
            toast({
                title: "Invariant mis à jour",
                description: `L'invariant "${data.titre}" a été mis à jour.`,
            });
        } else {
            const newDoc = { ...data, partenaire_id: activePartnerId || data.partenaire_id };
            await addDoc(collection(firestore, 'invariants'), newDoc);
            toast({
                title: "Invariant créé",
                description: `L'invariant "${data.titre}" a été créé.`,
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
            name="titre"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Titre</FormLabel>
                <FormControl>
                    <Input placeholder="Ex: Respect des pauses" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                    <Textarea placeholder="Décrivez l'invariant..." {...field} rows={5} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <Button type="submit" disabled={isLoading || !form.getValues('partenaire_id')}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer l\'invariant')}
        </Button>
      </form>
    </Form>
  );
}
