
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Conducteur } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères."),
  prenom: z.string().min(2, "Le prénom doit contenir au moins 2 caractères."),
  numero_permis: z.string().min(1, "Le numéro de permis est requis."),
  categorie_permis: z.string().min(1, "La catégorie de permis est requise."),
  cle_obc: z.string().min(1, "La clé OBC est requise."),
  lieu_travail: z.string().min(1, "Le lieu de travail est requis."),
  photoURL: z.string().url("Veuillez entrer une URL valide.").optional().or(z.literal('')),
});

type ConducteurFormValues = z.infer<typeof formSchema>;

interface ConducteurFormProps {
  initialData?: Conducteur;
  onSuccess: () => void;
}

export function ConducteurForm({ initialData, onSuccess }: ConducteurFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const form = useForm<ConducteurFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      nom: '',
      prenom: '',
      numero_permis: '',
      categorie_permis: '',
      cle_obc: '',
      lieu_travail: '',
      photoURL: '',
    },
  });

  useEffect(() => {
    if (initialData) {
        form.reset(initialData);
    }
  }, [initialData, form]);

  const onSubmit = async (data: ConducteurFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        if (initialData) {
            const docRef = doc(firestore, 'conducteurs', initialData.id);
            await setDoc(docRef, data, { merge: true });
            toast({
                title: "Conducteur mis à jour",
                description: `Le conducteur "${data.prenom} ${data.nom}" a été mis à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'conducteurs'), data);
            toast({
                title: "Conducteur créé",
                description: `Le conducteur "${data.prenom} ${data.nom}" a été créé.`,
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
        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="nom"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nom</FormLabel>
                <FormControl>
                    <Input placeholder="Dupont" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="prenom"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Prénom</FormLabel>
                <FormControl>
                    <Input placeholder="Jean" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <FormField
            control={form.control}
            name="photoURL"
            render={({ field }) => (
                <FormItem>
                <FormLabel>URL de la photo</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/photo.jpg" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="numero_permis"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Numéro de permis</FormLabel>
                <FormControl>
                    <Input placeholder="123456789" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="categorie_permis"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Catégorie</FormLabel>
                    <FormControl>
                        <Input placeholder="C" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="cle_obc"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Clé OBC</FormLabel>
                    <FormControl>
                        <Input placeholder="OBC001" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
         <FormField
                control={form.control}
                name="lieu_travail"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Lieu de travail</FormLabel>
                    <FormControl>
                        <Input placeholder="Paris" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer le conducteur')}
        </Button>
      </form>
    </Form>
  );
}
