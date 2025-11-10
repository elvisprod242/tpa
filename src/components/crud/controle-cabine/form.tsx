
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ControleCabine } from '@/lib/types';
import { Loader2, CalendarIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  partenaire_id: z.string(),
  date: z.date({ required_error: "La date est requise." }),
  file: z.string().min(1, "Le fichier est requis."),
  commentaire: z.string().optional(),
});

type ControleCabineFormValues = z.infer<typeof formSchema>;

interface ControleCabineFormProps {
  initialData?: ControleCabine;
  onSuccess: () => void;
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function ControleCabineForm({ initialData, onSuccess }: ControleCabineFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  const firestore = useFirestore();

  const form = useForm<ControleCabineFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData 
      ? { ...initialData, date: new Date(initialData.date), file: initialData.file, commentaire: initialData.commentaire || '' } 
      : {
          partenaire_id: '',
          date: new Date(),
          file: '',
          commentaire: '',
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
        form.reset({
            ...initialData,
            date: new Date(initialData.date),
            commentaire: initialData.commentaire || '',
        });
    }
  }, [initialData, form]);

  const onSubmit = async (data: ControleCabineFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { 
            ...data, 
            date: data.date.toISOString(),
            partenaire_id: activePartnerId || data.partenaire_id,
            commentaire: data.commentaire || '',
        };
        
        if (initialData) {
            await setDoc(doc(firestore, 'controle_cabine', initialData.id), finalData, { merge: true });
            toast({
                title: "Contrôle mis à jour",
                description: `Le contrôle a été mis à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'controle_cabine'), finalData);
            toast({
                title: "Contrôle créé",
                description: `Le contrôle a été créé.`,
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
            name="date"
            render={({ field }) => (
                <FormItem className='flex flex-col'>
                <FormLabel>Date du contrôle</FormLabel>
                <Popover>
                    <PopoverTrigger asChild>
                    <FormControl>
                        <Button
                        variant={"outline"}
                        className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                        >
                        {field.value ? format(field.value, "PPP", { locale: fr }) : <span>Choisir une date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                    </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                    </PopoverContent>
                </Popover>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="file"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Lien du fichier de contrôle</FormLabel>
                <FormControl>
                    <Input placeholder="https://example.com/fichier.pdf" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
         <FormField
            control={form.control}
            name="commentaire"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Commentaire</FormLabel>
                <FormControl>
                    <Textarea placeholder="Ajouter un commentaire..." {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <Button type="submit" disabled={isLoading || !activePartnerId}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer le contrôle')}
        </Button>
      </form>
    </Form>
  );
}
