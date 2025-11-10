'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User as UserIcon, Shield, Edit, Save, X, Image as ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useUser, type UserProfile } from '@/firebase/auth/use-user';
import { updateProfile } from 'firebase/auth';

export default function ProfilPage() {
  const { toast } = useToast();
  const { user, loading } = useUser();

  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setPhotoURL(user.photoURL || '');
    }
  }, [user]);

  const getInitials = (displayName?: string | null) => {
    if (!displayName) return 'U';
    const parts = displayName.split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return displayName.substring(0, 2).toUpperCase();
  };

  const handleEdit = () => {
    if (user) {
      setDisplayName(user.displayName || '');
      setPhotoURL(user.photoURL || '');
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      await updateProfile(user, { displayName, photoURL });
      
      toast({
        title: 'Profil mis à jour',
        description: 'Vos informations ont été enregistrées.',
      });
      setIsEditing(false);
    } catch(e: any) {
      console.error(e);
      toast({
          variant: 'destructive',
          title: 'Erreur',
          description: "La mise à jour a échoué. " + e.message,
      });
    }
  };

  if (loading || !user) {
    return null; // or a loading skeleton
  }

  return (
    <div className="flex justify-center items-start p-4 md:p-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Avatar className="h-24 w-24 text-3xl">
              <AvatarImage src={photoURL || ''} alt={displayName || ''} />
              <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
            </Avatar>
          </div>
          <CardTitle className="font-headline text-2xl">{displayName}</CardTitle>
          <CardDescription>Informations de votre compte</CardDescription>
        </CardHeader>
        <CardContent>
            {isEditing ? (
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="displayName">Nom complet</Label>
                        <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                    </div>
                     <div>
                        <Label htmlFor="photoURL">URL de la photo de profil</Label>
                        <Input id="photoURL" value={photoURL} onChange={(e) => setPhotoURL(e.target.value)} placeholder="https://example.com/image.png" />
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                      <UserIcon className="h-5 w-5 text-muted-foreground" />
                      <div>
                          <p className="text-sm text-muted-foreground">Email</p>
                          <p className="font-medium">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                    <Shield className="h-5 w-5 text-muted-foreground" />
                    <div>
                        <p className="text-sm text-muted-foreground">Rôle</p>
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="capitalize">
                        {user.role}
                        </Badge>
                    </div>
                    </div>
                     {photoURL && (
                      <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                        <ImageIcon className="h-5 w-5 text-muted-foreground" />
                        <div>
                            <p className="text-sm text-muted-foreground">Avatar</p>
                            <p className="font-medium truncate max-w-xs">{photoURL}</p>
                        </div>
                      </div>
                    )}
                </div>
            )}
        </CardContent>
        <CardFooter className="justify-end gap-2">
            {isEditing ? (
                <>
                    <Button variant="ghost" onClick={handleCancel}><X className="mr-2 h-4 w-4"/>Annuler</Button>
                    <Button onClick={handleSave}><Save className="mr-2 h-4 w-4"/>Enregistrer</Button>
                </>
            ) : (
                <Button onClick={handleEdit}><Edit className="mr-2 h-4 w-4"/>Modifier</Button>
            )}
        </CardFooter>
      </Card>
    </div>
  );
}
