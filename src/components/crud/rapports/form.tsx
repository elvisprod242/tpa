
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Rapport, Conducteur, Partenaire, Invariant } from '@/lib/types';
import { Loader2, CalendarIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useFirestore } from '@/firebase';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';

const formSchema = z.object({
  date: z.date({
    required_error: "La date est requise.",
  }),
  jour: z.string().min(1, "Le jour est requis."),
  partenaire_id: z.string(),
  conducteur_id: z.string().min(1, "Le conducteur est requis."),
  invariant_id: z.string().min(1, "L'invariant est requis."),
  "première heure de début du trajet": z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/, "Format HH:MM ou HH:MM:SS requis."),
  "heure de fin du dernier trajet": z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/, "Format HH:MM ou HH:MM:SS requis."),
  "temps de conduite (hh:mm:ss)": z.string().regex(/^([0-9]+):[0-5][0-9]:[0-5][0-9]$/, "Format HH:MM:SS requis."),
  "temps d'attente (hh:mm:ss)": z.string().regex(/^([0-9]+):[0-5][0-9]:[0-5][0-9]$/, "Format HH:MM:SS requis."),
  "durée (hh:mm:ss)": z.string().regex(/^([0-9]+):[0-5][0-9]:[0-5][0-9]$/, "Format HH:MM:SS requis."),
  "Durée de ralenti (hh:mm:ss)": z.string().regex(/^([0-9]+):[0-5][0-9]:[0-5][0-9]$/, "Format HH:MM:SS requis."),
  "Distance (km)": z.string().min(1, "La distance est requise."),
  "Vitesse moy. (km/h)": z.string().min(1, "La vitesse moyenne est requise."),
  "vitesse maximale (km/h)": z.string().min(1, "La vitesse maximale est requise."),
});

type RapportFormValues = z.infer<typeof formSchema>;

interface RapportFormProps {
  initialData?: Rapport;
  onSuccess: () => void;
  partenaires: Partenaire[];
  conducteurs: Conducteur[];
  invariants: Invariant[];
}

const ACTIVE_PARTNER_STORAGE_KEY = 'active_partner_id';

export function RapportForm({ initialData, onSuccess, partenaires, conducteurs, invariants }: RapportFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  const firestore = useFirestore();

  const defaultValues = initialData ? {
    ...initialData,
    date: new Date(initialData.date),
  } : {
    jour: '',
    partenaire_id: '',
    conducteur_id: '',
    invariant_id: '',
    "première heure de début du trajet": '00:00:00',
    "heure de fin du dernier trajet": '00:00:00',
    "temps de conduite (hh:mm:ss)": '00:00:00',
    "temps d'attente (hh:mm:ss)": '00:00:00',
    "durée (hh:mm:ss)": '00:00:00',
    "Durée de ralenti (hh:mm:ss)": '00:00:00',
    "Distance (km)": '0',
    "Vitesse moy. (km/h)": '0',
    "vitesse maximale (km/h)": '0',
  }

  const form = useForm<RapportFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  useEffect(() => {
    const storedActivePartner = localStorage.getItem(ACTIVE_PARTNER_STORAGE_KEY);
    if (storedActivePartner) {
      setActivePartnerId(storedActivePartner);
      form.setValue('partenaire_id', storedActivePartner);
    }

    if (initialData) {
      form.reset({
        ...initialData,
        date: new Date(initialData.date),
        partenaire_id: storedActivePartner || initialData.partenaire_id,
      });
    } else {
        form.reset(defaultValues)
        if (storedActivePartner) {
            form.setValue('partenaire_id', storedActivePartner);
        }
    }
  }, [initialData, form]);

  const onSubmit = async (data: RapportFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { 
            ...data,
            date: data.date.toISOString(),
            partenaire_id: activePartnerId || data.partenaire_id
        };

        if (initialData) {
            const docRef = doc(firestore, 'rapports', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Rapport mis à jour",
                description: `Le rapport du ${format(new Date(finalData.date), "PPP", { locale: fr })} a été mis à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'rapports'), finalData);
            toast({
                title: "Rapport créé",
                description: `Le rapport du ${format(new Date(finalData.date), "PPP", { locale: fr })} a été créé.`,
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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem className='flex flex-col'>
                    <FormLabel>Date</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(field.value, "PPP", { locale: fr })
                            ) : (
                                <span>Choisir une date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="jour"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Jour</FormLabel>
                    <FormControl>
                        <Input placeholder="Lundi" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="conducteur_id"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Conducteur</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un conducteur" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {conducteurs.map((conducteur) => (
                            <SelectItem key={conducteur.id} value={conducteur.id}>
                            {conducteur.prenom} {conducteur.nom}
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
                name="invariant_id"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Invariant</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un invariant" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {invariants.map((invariant) => (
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
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             <FormField
                control={form.control}
                name="première heure de début du trajet"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Début trajet</FormLabel>
                    <FormControl>
                        <Input type="time" step="1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="heure de fin du dernier trajet"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Fin trajet</FormLabel>
                    <FormControl>
                        <Input type="time" step="1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="temps de conduite (hh:mm:ss)"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Tps. conduite</FormLabel>
                    <FormControl>
                        <Input type="time" step="1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="temps d'attente (hh:mm:ss)"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Tps. attente</FormLabel>
                    <FormControl>
                        <Input type="time" step="1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="durée (hh:mm:ss)"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Durée totale</FormLabel>
                    <FormControl>
                        <Input type="time" step="1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="Durée de ralenti (hh:mm:ss)"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Durée ralenti</FormLabel>
                    <FormControl>
                        <Input type="time" step="1" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="Distance (km)"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Distance (km)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="450.5" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="Vitesse moy. (km/h)"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Vitesse moy. (km/h)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="41.2" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="vitesse maximale (km/h)"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Vitesse max. (km/h)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="92" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        <Button type="submit" disabled={isLoading || !activePartnerId}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer le rapport')}
        </Button>
      </form>
    </Form>
  );
}
