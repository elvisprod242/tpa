
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Communication, PlanningCommunication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  planning_communication_id: z.string(),
  partenaire_id: z.string(),
  video: z.string().url("Le lien de la vidéo doit être une URL valide.").optional().or(z.literal('')),
  pdf: z.string().url("Le lien PDF doit être une URL valide.").optional().or(z.literal('')),
  excel: z.string().url("Le lien Excel doit être une URL valide.").optional().or(z.literal('')),
  canal: z.string().min(1, "Le canal de diffusion est requis."),
});

type CommunicationDetailFormValues = z.infer<typeof formSchema>;

interface CommunicationDetailFormProps {
  initialData?: Communication;
  planning: PlanningCommunication | null;
  onSuccess: () => void;
}

export function CommunicationDetailForm({ initialData, planning, onSuccess }: CommunicationDetailFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<CommunicationDetailFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      planning_communication_id: '',
      partenaire_id: '',
      video: '',
      pdf: '',
      excel: '',
      canal: '',
    },
  });

   useEffect(() => {
    if (initialData) {
        form.reset(initialData);
    } else if (planning) {
        form.setValue('planning_communication_id', planning.id);
        form.setValue('partenaire_id', planning.partenaire_id);
    }
  }, [initialData, planning, form]);

  const onSubmit = async (data: CommunicationDetailFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        if (initialData) {
            const docRef = doc(firestore, 'communications', initialData.id);
            await setDoc(docRef, data, { merge: true });
            toast({
                title: "Communication mise à jour",
                description: `La communication a été mise à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'communications'), data);
            toast({
                title: "Communication créée",
                description: `La communication a été créée.`,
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
            name="canal"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Canal de diffusion</FormLabel>
                <FormControl>
                    <Input placeholder="YouTube, WhatsApp, etc." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="video"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Lien de la vidéo (optionnel)</FormLabel>
                <FormControl>
                    <Input placeholder="https://youtube.com/watch?v=..." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="pdf"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Lien du PDF (optionnel)</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/document.pdf" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="excel"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Lien du fichier Excel (optionnel)</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/data.xlsx" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <Button type="submit" disabled={isLoading || !planning}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer' : 'Créer')}
        </Button>
      </form>
    </Form>
  );
}
