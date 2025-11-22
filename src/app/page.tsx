import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { StudentCardIcon } from '@/components/icons/student-card-icon';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="text-center space-y-6 max-w-2xl mx-auto">
        
        <div className="inline-block p-4 bg-accent rounded-2xl shadow-sm">
          <StudentCardIcon className="w-16 h-16 text-primary" />
        </div>

        <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tighter text-foreground leading-tight">
          Welcome to <span className="text-primary">Unicard</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground font-body">
          Your official campus identity, simplified. Access services, verify your status, and manage your profile all in one secure digital space.
        </p>
        
        <Button asChild size="lg" className="px-10 py-6 text-base font-semibold shadow-lg hover:shadow-xl transition-shadow duration-300">
          <Link href="/login">
            Access Your Account
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>

      </div>
    </main>
  );
}
