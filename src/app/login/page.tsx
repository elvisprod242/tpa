
import { LoginForm } from '@/components/auth/login-form';
import Image from 'next/image';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center">
            <div className="mb-4">
                <Image src="/logo.png" alt="TPA Logo" width={60} height={60} />
            </div>
          <h1 className="text-3xl font-bold font-headline text-primary">Transport Pétrolier Africain (TPA)</h1>
          <p className="text-muted-foreground mt-2">
            Connectez-vous à votre compte pour continuer
          </p>
        </div>
        <LoginForm />
         <p className="text-center text-sm text-muted-foreground">
            Vous n'avez pas de compte ?{' '}
            <Link href="/register" className="font-semibold text-primary hover:underline">
                Inscrivez-vous
            </Link>
        </p>
      </div>
    </div>
  );
}
