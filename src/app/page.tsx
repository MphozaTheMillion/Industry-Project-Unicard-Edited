import { Button } from '@/components/ui/button';
import { ArrowRight, CreditCard } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 space-y-8">
      <div className="flex items-center justify-center w-24 h-24 rounded-full bg-accent">
        <CreditCard className="w-12 h-12 text-primary" />
      </div>

      <div className="text-center space-y-2">
        <h1 className="font-headline text-5xl font-bold tracking-tighter text-foreground">
          Welcome to Unicard
        </h1>
        <p className="text-lg text-muted-foreground">
          Your digital student and staff card, always with you.
        </p>
      </div>
      
      <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 py-6 text-base">
        <Link href="/login">
          Get Started
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>

    </main>
  );
}
