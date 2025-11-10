

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Scp, Invariant } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  partenaire_id: z.string(),
  invariant_id: z.string().min(1, "L'invariant est requis."),
  sanction: z.string().min(1, "La sanction est requise."),
  type: z.string().min(1, "Le type est requis."),
  point_perdu: z.coerce.number().min(0, "Le point doit être un nombre positif."),
});

type ScpFormValues = z.infer<typeof formSchema>;

interface ScpFormProps {
  initialData?: Scp;
  onSuccess: () => void;
  invariants: Invariant[];
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function ScpForm({ initialData, onSuccess, invariants }: ScpFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);


  const form = useForm<ScpFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      partenaire_id: '',
      invariant_id: '',
      sanction: '',
      type: '',
      point_perdu: 0,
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

  const onSubmit = async (data: ScpFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { ...data, partenaire_id: activePartnerId || data.partenaire_id };

        if (initialData) {
            const docRef = doc(firestore, 'scps', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Sanction mise à jour",
                description: `La sanction a été mise à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'scps'), finalData);
            toast({
                title: "Sanction créée",
                description: `La sanction a été créée.`,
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
  
  const filteredInvariants = (invariants || []).filter(i => i.partenaire_id === activePartnerId);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
            control={form.control}
            name="invariant_id"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Invariant</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un invariant" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {filteredInvariants.map((invariant) => (
                        <SelectItem key={invariant.id} value={invariant.id}>
                          {invariant.titre}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="sanction"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Sanction</FormLabel>
                <FormControl>
                    <Input placeholder="Avertissement écrit" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Type</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un type" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        <SelectItem value="Alerte">Alerte</SelectItem>
                        <SelectItem value="Alarme">Alarme</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="point_perdu"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Points Perdus</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="1" {...field} value={field.value ?? 0} />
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
