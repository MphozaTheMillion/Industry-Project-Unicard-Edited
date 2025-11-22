import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { StudentCardIcon } from '@/components/icons/student-card-icon';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="text-center space-y-6 max-w-2xl mx-auto">
        
        <div className="inline-block p-4 bg-primary rounded-full shadow-sm">
          <StudentCardIcon className="w-16 h-16 text-primary-foreground" />
        </div>

        <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-foreground leading-tight">
          Welcome to Unicard
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground font-body">
          Your digital student and staff card, always with you.
        </p>
        
        <Button asChild size="lg" className="px-10 py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-shadow duration-300">
          <Link href="/login">
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>

      </div>
    </main>
  );
}
