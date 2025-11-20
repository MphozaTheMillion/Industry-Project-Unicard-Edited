'use client';

import { useState } from 'react';
import { useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getFirestore } from 'firebase/firestore';
import { LivenessCheck, LivenessResult } from '@/components/auth/liveness-check';
import { DigitalIdCard } from '@/components/auth/digital-id-card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

type ViewCardStep = 'start' | 'liveness' | 'verified' | 'failed';

export default function ViewCardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = getFirestore();
  const [step, setStep] = useState<ViewCardStep>('start');

  // Memoize Firestore document references
  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const studentProfileRef = useMemoFirebase(() => user ? doc(firestore, 'studentProfiles', user.uid) : null, [firestore, user]);
  const staffProfileRef = useMemoFirebase(() => user ? doc(firestore, 'staffProfiles', user.uid) : null, [firestore, user]);

  // Fetch user data
  const { data: userData, isLoading: isUserDocLoading } = useDoc(userDocRef);
  const { data: studentProfile, isLoading: isStudentLoading } = useDoc(studentProfileRef);
  const { data: staffProfile, isLoading: isStaffLoading } = useDoc(staffProfileRef);

  const profile = userData?.role === 'student' ? studentProfile : staffProfile;
  const isProfileLoading = userData?.role === 'student' ? isStudentLoading : isStaffLoading;

  const handleLivenessResult = (result: LivenessResult) => {
    if (result.isLive && result.isMatch) {
      setStep('verified');
    } else {
      setStep('failed');
    }
  };

  const resetProcess = () => {
    setStep('start');
  };
  
  const isLoading = isUserLoading || isUserDocLoading || isProfileLoading;

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center">
            <Skeleton className="w-full max-w-md h-64" />
        </div>
      );
    }

    if (!profile?.photoUrl) {
      return (
        <Alert variant="destructive">
          <AlertTitle>No ID Photo Found</AlertTitle>
          <AlertDescription>
            You must create a digital ID card before you can view it. Please go to the 'Create Card' page first.
          </AlertDescription>
        </Alert>
      );
    }
    
    switch (step) {
      case 'start':
        return (
          <div className="text-center space-y-4">
            <p>To view your digital ID, we need to verify your identity with a quick liveness check.</p>
            <Button onClick={() => setStep('liveness')}>Start Verification</Button>
          </div>
        );
      case 'liveness':
        return <LivenessCheck onResult={handleLivenessResult} referenceImageUrl={profile.photoUrl} />;
      case 'verified':
        if (!profile) {
            return (
                <Alert variant="destructive">
                    <AlertTitle>Profile Not Found</AlertTitle>
                    <AlertDescription>Could not load your profile data.</AlertDescription>
                </Alert>
            );
        }
        return (
            <div className="flex flex-col items-center gap-4">
                <DigitalIdCard profile={profile} user={userData} />
                <Button onClick={resetProcess} variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Verify Again
                </Button>
            </div>
        );
      case 'failed':
        return (
          <div className="text-center space-y-4">
            <Alert variant="destructive">
              <AlertTitle>Verification Failed</AlertTitle>
              <AlertDescription>We couldn't verify your identity. Please try again.</AlertDescription>
            </Alert>
            <Button onClick={resetProcess}>Try Again</Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
       <div className="mb-6">
        <Button variant="ghost" asChild>
            <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Link>
        </Button>
      </div>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">View Your Digital ID</CardTitle>
          <CardDescription>
            {step === 'verified' ? 'Here is your official digital ID card.' : 'Identity verification is required to securely display your card.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
      </Card>
    </div>
  );
}
