
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Equipement, Vehicule } from '@/lib/types';
import { Loader2, CalendarIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Checkbox } from '@/components/ui/checkbox';
import { useFirestore } from '@/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  partenaire_id: z.string(),
  date: z.date({ required_error: "La date est requise." }),
  vehicule_id: z.string().min(1, "Le véhicule est requis."),
  balise: z.boolean().default(false),
  camera: z.boolean().default(false),
  detecteur_de_fatigue: z.boolean().default(false),
});

type EquipementFormValues = z.infer<typeof formSchema>;

interface EquipementFormProps {
  initialData?: Equipement;
  onSuccess: () => void;
  vehicules: Vehicule[];
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function EquipementForm({ initialData, onSuccess, vehicules }: EquipementFormProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);

  const form = useForm<EquipementFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData 
      ? { ...initialData, date: new Date(initialData.date) }
      : {
          partenaire_id: '',
          date: new Date(),
          vehicule_id: '',
          balise: false,
          camera: false,
          detecteur_de_fatigue: false,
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
            date: new Date(initialData.date)
        });
    }
  }, [initialData, form]);

  const onSubmit = async (data: EquipementFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { ...data, date: data.date.toISOString() };
        
        if (initialData) {
            const docRef = doc(firestore, 'equipements', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Équipement mis à jour",
                description: `L'équipement a été mis à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'equipements'), finalData);
            toast({
                title: "Équipement créé",
                description: `L'équipement a été ajouté.`,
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
                <FormLabel>Date de vérification</FormLabel>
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
            name="vehicule_id"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Véhicule</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un véhicule" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {vehicules.map((vehicule) => (
                        <SelectItem key={vehicule.id} value={vehicule.id}>
                        {vehicule.nom} ({vehicule.immatriculation})
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
        />
        <div className="space-y-2">
            <FormLabel>Équipements présents</FormLabel>
            <FormField
                control={form.control}
                name="balise"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>Balise</FormLabel>
                    </div>
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="camera"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>Caméra</FormLabel>
                    </div>
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="detecteur_de_fatigue"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>Détecteur de fatigue</FormLabel>
                    </div>
                    </FormItem>
                )}
            />
        </div>
        
        <Button type="submit" disabled={isLoading || !activePartnerId}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer l\'équipement')}
        </Button>
      </form>
    </Form>
  );
}
