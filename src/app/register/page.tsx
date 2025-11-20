import { RegisterForm } from '@/components/auth/register-form';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Cpu } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  return (
     <div className="flex flex-col items-center gap-4">
       <Link href="/" className="flex items-center gap-2 text-primary mb-4">
          <Cpu className="h-8 w-8 text-accent" />
          <h1 className="font-headline text-2xl font-bold tracking-tighter text-foreground">
            Campus Card Connect
          </h1>
        </Link>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Create an Account</CardTitle>
          <CardDescription>Select your role to get started.</CardDescription>
        </CardHeader>
        <RegisterForm />
      </Card>
    </div>
  );
}
