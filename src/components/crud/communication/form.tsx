
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { PlanningCommunication } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  partenaire_id: z.string(),
  periode: z.string().min(1, "La période est requise."),
  theme: z.string().min(1, "Le thème est requis."),
  animateur: z.string().min(1, "L'animateur est requis."),
});

type CommunicationFormValues = z.infer<typeof formSchema>;

interface CommunicationFormProps {
  initialData?: PlanningCommunication;
  onSuccess: () => void;
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function CommunicationForm({ initialData, onSuccess }: CommunicationFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  const firestore = useFirestore();

  const form = useForm<CommunicationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      partenaire_id: '',
      periode: '',
      theme: '',
      animateur: '',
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

  const onSubmit = async (data: CommunicationFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { ...data, partenaire_id: activePartnerId || data.partenaire_id };

        if (initialData) {
            const docRef = doc(firestore, 'planning_communications', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Planning mis à jour",
                description: `Le planning a été mis à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'planning_communications'), finalData);
            toast({
                title: "Planning créé",
                description: `Le planning a été créé.`,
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
            name="periode"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Période</FormLabel>
                <FormControl>
                    <Input placeholder="Ex: Janvier 2024" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="theme"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Thème</FormLabel>
                <FormControl>
                    <Input placeholder="Sécurité routière" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="animateur"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Animateur</FormLabel>
                <FormControl>
                    <Input placeholder="Jean Dupont" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <Button type="submit" disabled={isLoading || !activePartnerId}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer' : 'Créer')}
        </Button>
      </form>
    </Form>
  );
}
