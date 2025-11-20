'use client';

import { useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getFirestore } from 'firebase/firestore';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ArrowRight, Eye, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = getFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const getFirstName = (fullName: string | undefined) => {
    if (!fullName) return '';
    return fullName.split(' ')[0];
  };

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-1/2 mb-2" />
        <Skeleton className="h-6 w-1/3 mb-10" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-48 rounded-lg" />
          <Skeleton className="h-48 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-10">
        <h1 className="text-4xl font-bold font-headline">
          Welcome, {getFirstName(userData?.fullName)}!
        </h1>
        <p className="text-muted-foreground text-lg">
          Manage your digital ID card from here.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Link href="/dashboard/create-card">
          <Card className="group hover:shadow-lg hover:border-primary transition-all duration-300 h-full">
            <CardHeader className="flex-row items-start gap-4">
              <div className="bg-accent text-accent-foreground p-3 rounded-lg">
                <CreditCard className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <CardTitle>Create Digital Card</CardTitle>
                <CardDescription>Get your new ID card.</CardDescription>
              </div>
               <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </CardHeader>
            <div className="px-6 pb-6">
              <p className="text-sm text-muted-foreground">
                Use your device's camera to take a professional photo and
                generate your new digital ID card.
              </p>
            </div>
          </Card>
        </Link>
        <Link href="/dashboard/view-card">
          <Card className="group hover:shadow-lg hover:border-primary transition-all duration-300 h-full">
            <CardHeader className="flex-row items-start gap-4">
              <div className="bg-accent text-accent-foreground p-3 rounded-lg">
                <Eye className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <CardTitle>View Digital Card</CardTitle>
                <CardDescription>Display your current ID.</CardDescription>
              </div>
               <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </CardHeader>
            <div className="px-6 pb-6">
              <p className="text-sm text-muted-foreground">
                Display your existing digital ID card. You can show this card
                for verification on campus.
              </p>
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
