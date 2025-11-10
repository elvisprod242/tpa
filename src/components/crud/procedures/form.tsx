'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Procedure } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';


const formSchema = z.object({
  partenaire_id: z.string().min(1, "Le partenaire est requis."),
  file: z.string().url("Veuillez entrer une URL valide."),
});


type ProcedureFormValues = z.infer<typeof formSchema>;

interface ProcedureFormProps {
  initialData?: Procedure;
  onSuccess: () => void;
  partenaires: any[]; // Changed to any[] to avoid circular dependency issues
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function ProcedureForm({ initialData, onSuccess, partenaires }: ProcedureFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);

  const form = useForm<ProcedureFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      partenaire_id: '',
      file: '',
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

  const onSubmit = async (data: ProcedureFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = {...data, partenaire_id: activePartnerId || data.partenaire_id };
        
        if (initialData) {
            await setDoc(doc(firestore, 'procedures', initialData.id), finalData, { merge: true });
            toast({
                title: "Procédure mise à jour",
                description: `La procédure a été mise à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'procedures'), finalData);
            toast({
                title: "Procédure créée",
                description: `La procédure a été créée.`,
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
                <FormLabel>Lien du fichier de procédure</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/procedure.pdf" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <Button type="submit" disabled={isLoading || !activePartnerId}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer la procédure')}
        </Button>
      </form>
    </Form>
  );
}
