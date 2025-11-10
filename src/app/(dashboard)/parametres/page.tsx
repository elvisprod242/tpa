
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Save } from 'lucide-react';

const IDLE_TIMEOUT_STORAGE_KEY = 'idle_timeout_minutes';
const DEFAULT_IDLE_TIMEOUT_MINUTES = 15;

export default function ParametresPage() {
  const { toast } = useToast();
  const [timeoutMinutes, setTimeoutMinutes] = useState(DEFAULT_IDLE_TIMEOUT_MINUTES);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const storedTimeout = localStorage.getItem(IDLE_TIMEOUT_STORAGE_KEY);
    if (storedTimeout) {
      setTimeoutMinutes(parseInt(storedTimeout, 10));
    }
    setIsMounted(true);
  }, []);

  const handleSliderChange = (value: number[]) => {
    setTimeoutMinutes(value[0]);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value, 10);
    if (!isNaN(value) && value >= 5 && value <= 60) {
      setTimeoutMinutes(value);
    }
  };

  const handleSave = () => {
    localStorage.setItem(IDLE_TIMEOUT_STORAGE_KEY, timeoutMinutes.toString());
    window.dispatchEvent(new StorageEvent('storage', {
        key: IDLE_TIMEOUT_STORAGE_KEY,
        newValue: timeoutMinutes.toString(),
    }));
    toast({
      title: 'Paramètres sauvegardés',
      description: `Le délai d'inactivité a été défini à ${timeoutMinutes} minutes.`,
    });
  };

  if (!isMounted) {
    return null; // or a skeleton loader
  }

  return (
    <div className="flex justify-center items-start p-4 md:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Paramètres de sécurité</CardTitle>
          <CardDescription>
            Gérez les paramètres de sécurité de votre compte, comme le délai avant verrouillage automatique.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Label htmlFor="idle-timeout">Délai de verrouillage (minutes)</Label>
            <p className="text-sm text-muted-foreground">
              L'application se verrouillera automatiquement après cette période d'inactivité. (min: 5, max: 60)
            </p>
            <div className="flex items-center gap-4">
              <Slider
                id="idle-timeout"
                min={5}
                max={60}
                step={1}
                value={[timeoutMinutes]}
                onValueChange={handleSliderChange}
                className="flex-1"
              />
              <Input
                type="number"
                min={5}
                max={60}
                value={timeoutMinutes}
                onChange={handleInputChange}
                className="w-20"
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4"/>
            Enregistrer les modifications
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
