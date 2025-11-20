import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Cpu, LogIn, UserPlus } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center justify-center space-y-8">
        <div className="flex items-center gap-4 text-primary">
          <Cpu className="h-16 w-16 text-accent" />
          <h1 className="font-headline text-5xl font-bold tracking-tighter text-foreground">
            Campus Card Connect
          </h1>
        </div>

        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="items-center text-center">
            <CardTitle className="font-headline text-3xl">Welcome!</CardTitle>
            <CardDescription className="text-lg">Your digital campus ID and connection hub.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
            <p className="text-center text-muted-foreground">
              Get started by logging in or creating a new account.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link href="/login">
                  <LogIn className="mr-2 h-5 w-5" />
                  Login
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/register">
                  <UserPlus className="mr-2 h-5 w-5" />
                  Register
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
