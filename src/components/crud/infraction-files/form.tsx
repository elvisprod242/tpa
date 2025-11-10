'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { InfractionFile } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  infractions_id: z.string(),
  file: z.string().min(1, "Le fichier est requis."),
  description: z.string().min(1, "La description est requise."),
});

type InfractionFileFormValues = z.infer<typeof formSchema>;

interface InfractionFileFormProps {
  initialData?: InfractionFile;
  infractionId: string;
  onSuccess: () => void;
}

export function InfractionFileForm({ initialData, infractionId, onSuccess }: InfractionFileFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<InfractionFileFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      infractions_id: infractionId,
      file: '',
      description: '',
    },
  });

   useEffect(() => {
    if (initialData) {
        form.reset(initialData);
    } else {
        form.setValue('infractions_id', infractionId);
    }
  }, [initialData, infractionId, form]);

  const onSubmit = async (data: InfractionFileFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { ...data };

        if (initialData) {
            const docRef = doc(firestore, 'infractions_files', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Fichier mis à jour",
                description: `Le justificatif a été mis à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'infractions_files'), finalData);
            toast({
                title: "Fichier ajouté",
                description: `Le justificatif a été ajouté.`,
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
            name="file"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Lien du fichier justificatif</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/justificatif.pdf" {...field} />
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
                    <Textarea placeholder="Description du justificatif" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer' : 'Ajouter')}
        </Button>
      </form>
    </Form>
  );
}
