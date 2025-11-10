

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Infraction, Partenaire, Rapport, Invariant } from '@/lib/types';
import { Loader2, CalendarIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { useUser } from '@/firebase/auth/use-user';


const formSchema = z.object({
  date: z.date({ required_error: "La date est requise." }),
  partenaire_id: z.string().min(1, "Le partenaire est requis."),
  rapports_id: z.string().min(1, "Le rapport est requis."),
  type_infraction: z.string().min(1, "Le type d'infraction est requis."),
  nombre: z.coerce.number().min(1, "Le nombre doit être au moins de 1."),
  mesure_disciplinaire: z.string().min(1, "La mesure est requise."),
  "Autres mesures disciplinaire": z.string().optional(),
  suivi: z.boolean().default(false),
  amelioration: z.boolean().default(false),
  date_suivi: z.date().optional(),
  conducteur_id: z.string(),
  invariant_id: z.string(),
});

type InfractionFormValues = z.infer<typeof formSchema>;

interface InfractionFormProps {
  initialData?: Infraction;
  onSuccess: () => void;
  partenaires: Partenaire[];
  selectedRapport?: Rapport;
}

export function InfractionForm({ initialData, onSuccess, partenaires, selectedRapport }: InfractionFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();
  const { user } = useUser();

  const rapportsCollection = useMemoFirebase(() => firestore && user ? collection(firestore, 'rapports') : null, [firestore, user]);
  const { data: rapports, isLoading: loadingRapports } = useCollection<Rapport>(rapportsCollection);


  const defaultValues = initialData ? {
    ...initialData,
    date: new Date(initialData.date),
    date_suivi: initialData.date_suivi ? new Date(initialData.date_suivi) : undefined,
  } : {
    partenaire_id: selectedRapport?.partenaire_id || '',
    rapports_id: selectedRapport?.id || '',
    conducteur_id: selectedRapport?.conducteur_id || '',
    invariant_id: selectedRapport?.invariant_id || '',
    type_infraction: '',
    nombre: 1,
    mesure_disciplinaire: '',
    "Autres mesures disciplinaire": '',
    suivi: false,
    amelioration: false,
  };

  const form = useForm<InfractionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

   useEffect(() => {
    if (initialData) {
        form.reset({
            ...initialData,
            date: new Date(initialData.date),
            date_suivi: initialData.date_suivi ? new Date(initialData.date_suivi) : undefined,
        });
    } else if (selectedRapport) {
      form.setValue('partenaire_id', selectedRapport.partenaire_id, { shouldValidate: true });
      form.setValue('rapports_id', selectedRapport.id, { shouldValidate: true });
      form.setValue('conducteur_id', selectedRapport.conducteur_id, { shouldValidate: true });
      form.setValue('invariant_id', selectedRapport.invariant_id, { shouldValidate: true });
      form.setValue('date', new Date(selectedRapport.date));
    }
  }, [initialData, selectedRapport, form]);


  const onSubmit = async (data: InfractionFormValues) => {
    if (!firestore) return;
    setIsLoading(true);
    
    try {
        const finalData = { 
            ...data, 
            date: data.date.toISOString(),
            date_suivi: data.date_suivi?.toISOString(),
        };

        if (initialData) {
            const docRef = doc(firestore, 'infractions', initialData.id);
            await setDoc(docRef, finalData, { merge: true });
            toast({
                title: "Infraction mise à jour",
                description: `L'infraction du ${format(new Date(finalData.date), "PPP", { locale: fr })} a été mise à jour.`,
            });
        } else {
            await addDoc(collection(firestore, 'infractions'), finalData);
            toast({
                title: "Infraction créée",
                description: `L'infraction du ${format(new Date(finalData.date), "PPP", { locale: fr })} a été créée.`,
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

  const isPreSelected = !!selectedRapport && !initialData;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem className='flex flex-col'>
                    <FormLabel>Date de l'infraction</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                            disabled={isPreSelected}
                            >
                            {field.value ? format(field.value, "PPP", { locale: fr }) : <span>Choisir une date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus disabled={isPreSelected} />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="partenaire_id"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Partenaire</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value} disabled={isPreSelected}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un partenaire" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {partenaires.map((partenaire) => (
                            <SelectItem key={partenaire.id} value={partenaire.id}>
                            {partenaire.nom}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
            )}
            />
        </div>
        <FormField
                control={form.control}
                name="rapports_id"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Rapport lié</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value} disabled={isPreSelected}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Sélectionner un rapport" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {(rapports || []).map((rapport) => (
                            <SelectItem key={rapport.id} value={rapport.id}>
                                Rapport du {format(new Date(rapport.date), "d MMM yyyy", { locale: fr })}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
            )}
            />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
              control={form.control}
              name="type_infraction"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Type d'infraction</FormLabel>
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
                name="nombre"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                        <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        
        <FormField
            control={form.control}
            name="mesure_disciplinaire"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Mesure disciplinaire</FormLabel>
                <FormControl>
                    <Input placeholder="Ex: Avertissement" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
       
        <FormField
            control={form.control}
            name="Autres mesures disciplinaire"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Autres mesures (optionnel)</FormLabel>
                <FormControl>
                    <Textarea placeholder="Décrire les autres mesures..." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
                control={form.control}
                name="suivi"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>Suivi effectué</FormLabel>
                    </div>
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="amelioration"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                        <FormLabel>Amélioration constatée</FormLabel>
                    </div>
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="date_suivi"
                render={({ field }) => (
                    <FormItem className='flex flex-col'>
                    <FormLabel>Date de suivi</FormLabel>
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
        </div>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : (initialData ? 'Enregistrer les modifications' : 'Créer l\'infraction')}
        </Button>
      </form>
    </Form>
  );
}
