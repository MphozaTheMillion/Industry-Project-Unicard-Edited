import { LoginForm } from '@/components/auth/login-form';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Cpu } from 'lucide-react';
import Link from 'next/link';
import { StudentCardIcon } from '@/components/icons/student-card-icon';

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center gap-4">
       <Link href="/" className="flex items-center gap-2 text-primary mb-4">
          <StudentCardIcon className="h-8 w-8 text-accent" />
          <h1 className="font-headline text-2xl font-bold tracking-tighter text-foreground">
            Unicard
          </h1>
        </Link>
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Secure Login</CardTitle>
          <CardDescription>Enter your credentials to access your account.</CardDescription>
        </CardHeader>
        <LoginForm />
      </Card>
    </div>
  );
}
