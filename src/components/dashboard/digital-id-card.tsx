import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Cpu } from 'lucide-react';
import Image from 'next/image';

type User = {
  name: string;
  id: string;
  course: string;
  campus: string;
  photoUrl: string;
  photoHint: string;
};

function getInitials(name: string) {
    return name
        .split(' ')
        .map((n) => n[0])
        .join('');
}

function formatName(name: string) {
    const parts = name.split(' ');
    if (parts.length < 2) return name;
    const surname = parts.pop();
    const initials = parts.map(p => p[0]).join('. ');
    return `${surname}, ${initials}.`;
}

export function DigitalIdCard({ user }: { user: User }) {
  return (
    <Card className="w-full max-w-sm rounded-xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-300">
      <div className="bg-accent p-4 flex justify-between items-center">
        <h2 className="font-headline text-xl font-bold text-accent-foreground">UNIVERSITY ID</h2>
        <Cpu className="w-8 h-8 text-accent-foreground/80" />
      </div>
      <CardContent className="p-6 bg-card flex flex-col items-center text-center space-y-4">
        <Avatar className="w-32 h-32 border-4 border-primary shadow-md">
           <AvatarImage asChild src={user.photoUrl}>
              <Image src={user.photoUrl} alt={user.name} width={128} height={128} data-ai-hint={user.photoHint} />
           </AvatarImage>
          <AvatarFallback className="text-4xl font-bold">{getInitials(user.name)}</AvatarFallback>
        </Avatar>

        <div className="space-y-1">
            <h3 className="text-2xl font-bold font-headline tracking-tight">{formatName(user.name)}</h3>
            <p className="text-muted-foreground font-mono bg-muted px-2 py-1 rounded-md text-sm">
                ID: {user.id}
            </p>
        </div>
        
        <Separator className="my-4" />

        <div className="w-full text-left space-y-3">
            <div className='flex items-baseline'>
                <p className="text-sm font-semibold w-20 shrink-0">COURSE</p>
                <p className="text-sm text-muted-foreground">{user.course}</p>
            </div>
             <div className='flex items-baseline'>
                <p className="text-sm font-semibold w-20 shrink-0">CAMPUS</p>
                <p className="text-sm text-muted-foreground">{user.campus}</p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
