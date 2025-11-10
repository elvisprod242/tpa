
import { RegisterForm } from '@/components/auth/register-form';
import Image from 'next/image';
import Link from 'next/link';

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center">
            <div className="mb-4">
                <Image src="/logo.png" alt="TPA Logo" width={60} height={60} />
            </div>
          <h1 className="text-3xl font-bold font-headline text-primary">Créer un compte</h1>
          <p className="text-muted-foreground mt-2">
            Rejoignez la plateforme TPA
          </p>
        </div>
        <RegisterForm />
        <p className="text-center text-sm text-muted-foreground">
            Vous avez déjà un compte ?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
                Connectez-vous
            </Link>
        </p>
      </div>
    </div>
  );
}
