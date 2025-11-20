import { RegisterForm } from '@/components/auth/register-form';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StudentCardIcon } from '@/components/icons/student-card-icon';
import Link from 'next/link';

export default function RegisterPage() {
  return (
     <div className="flex flex-col items-center gap-4 p-4">
       <Link href="/" className="flex items-center gap-2 text-primary mb-4">
          <StudentCardIcon className="h-8 w-8 text-accent" />
          <h1 className="font-headline text-2xl font-bold tracking-tighter text-foreground">
            Unicard
          </h1>
        </Link>
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Create an Account</CardTitle>
          <CardDescription>Choose your role and fill in the details to get started.</CardDescription>
        </CardHeader>
        <RegisterForm />
      </Card>
    </div>
  );
}
