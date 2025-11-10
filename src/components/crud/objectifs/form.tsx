
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Objectif, Invariant, User } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  partenaire_id: z.string(),
  invariant_id: z.string().min(1, "L'invariant est requis."),
  chapitre: z.string().min(1, "Le chapitre est requis."),
  user_id: z.string().min(1, "L'utilisateur est requis."),
  cible: z.coerce.number().min(0, "La cible doit être un nombre positif."),
  unite: z.string().optional(),
  mode: z.string().min(1, "Le mode est requis."),
  frequence: z.string().min(1, "La fréquence est requise."),
});

type ObjectifFormValues = z.infer<typeof formSchema>;

type DisplayObjectif = Partial<Objectif> & {
    invariant_id: string;
    invariant_titre: string;
}

interface ObjectifFormProps {
  initialData?: DisplayObjectif;
  onSuccess: () => void;
  users: User[];
}

export function ObjectifForm({ initialData, onSuccess, users }: ObjectifFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<ObjectifFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      partenaire_id: initialData?.partenaire_id || '',
      invariant_id: initialData?.invariant_id || '',
      chapitre: initialData?.chapitre || '',
      user_id: initialData?.user_id || '',
      cible: initialData?.cible || 0,
      unite: initialData?.unite || '',
      mode: initialData?.mode || '',
      frequence: initialData?.frequence || '',
    },
  });

   useEffect(() => {
    if (initialData) {
        form.reset({
            partenaire_id: initialData.partenaire_id || '',
            invariant_id: initialData.invariant_id || '',
            chapitre: initialData.chapitre || '',
            user_id: initialData.user_id || '',
            cible: initialData.cible || 0,
            unite: initialData.unite || '',
            mode: initialData.mode || '',
            frequence: initialData.frequence || '',
        });
    }
  }, [initialData, form]);


  const onSubmit = async (data: ObjectifFormValues) => {
    if (!firestore || !initialData) return;
    setIsLoading(true);
    
    try {
        const finalData = { ...data };
        
        if (initialData.id) { // Editing existing objectif
            const docRef = doc(firestore, 'objectifs', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Objectif mis à jour",
                description: `L'objectif a été mis à jour.`,
            });
        } else { // Creating new objectif
            await addDoc(collection(firestore, 'objectifs'), finalData);
            toast({
                title: "Objectif créé",
                description: `L'objectif a été créé.`,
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="chapitre"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Chapitre</FormLabel>
                    <FormControl>
                        <Input placeholder="Sécurité" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="user_id"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Utilisateur</FormLabel>
                    <FormControl>
                        <Input placeholder="ID de l'utilisateur" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="cible"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Cible</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="100" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="unite"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Unité</FormLabel>
                    <FormControl>
                        <Input placeholder="heures/max" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <FormField
                control={form.control}
                name="mode"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Mode</FormLabel>
                    <FormControl>
                        <Input placeholder="Préventif" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="frequence"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Fréquence</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Sélectionner une fréquence" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="Journalier">Journalier</SelectItem>
                            <SelectItem value="Hebdomadaire">Hebdomadaire</SelectItem>
                            <SelectItem value="Mensuel">Mensuel</SelectItem>
                            <SelectItem value="Annuel">Annuel</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        
        <Button type="submit" disabled={isLoading || !initialData?.partenaire_id}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData?.id ? 'Enregistrer les modifications' : 'Créer l\'objectif')}
        </Button>
      </form>
    </Form>
  );
}
