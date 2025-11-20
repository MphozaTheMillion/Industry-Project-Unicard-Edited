'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CreateCard } from '@/components/auth/create-card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function CreateCardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

  const handleImageCapture = (url: string) => {
    setImageDataUrl(url);
  };

  const handleSave = async () => {
    if (!user || !imageDataUrl || !userData?.role) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'User role not found or image data missing.',
      });
      return;
    }

    const collectionName = userData.role === 'student' ? 'studentProfiles' : 'staffProfiles';
    const profileRef = doc(firestore, collectionName, user.uid);
    
    updateDocumentNonBlocking(profileRef, { 
      photoUrl: imageDataUrl,
      photoUpdatedAt: serverTimestamp() 
    });

    toast({
      title: 'Success!',
      description: 'Your new digital ID card photo has been saved.',
    });
    router.push('/dashboard');
  };
  
  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-48 mb-6" />
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-96 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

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

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create Your Digital ID Card</CardTitle>
          <CardDescription>
            Follow the instructions to capture a clear and professional photo for your ID.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          {imageDataUrl ? (
            <div className="flex flex-col items-center gap-4">
               <Image 
                src={imageDataUrl} 
                alt="Captured photo" 
                width={400} 
                height={300}
                className="rounded-lg object-cover"
                data-ai-hint="person portrait"
              />
              <p className="text-sm text-muted-foreground">
                This is the photo that will appear on your digital ID.
              </p>
            </div>
          ) : (
            <div className="w-full max-w-3xl">
              <CreateCard onImageCapture={handleImageCapture} />
            </div>
          )}
        </CardContent>
        {imageDataUrl && (
          <CardFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setImageDataUrl(null)}>
              Retake Photo
            </Button>
            <Button onClick={handleSave}>
              Save and Continue
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
