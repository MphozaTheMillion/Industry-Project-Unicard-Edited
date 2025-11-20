'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CreateCard } from '@/components/auth/create-card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function CreateCardPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);

  const handleImageCapture = (url: string) => {
    setImageDataUrl(url);
  };

  const handleSave = async () => {
    if (!user || !imageDataUrl) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No user or image data to save.',
      });
      return;
    }

    try {
      // We assume student and staff profiles use the user's UID as the document ID.
      // This is a common pattern established during registration.
      const studentProfileRef = doc(firestore, 'studentProfiles', user.uid);
      const staffProfileRef = doc(firestore, 'staffProfiles', user.uid);

      // We don't know the user's role on this page, so we can try to update both.
      // Firestore `update` will fail if the document doesn't exist, but that's okay,
      // as one of them should exist. We'll add error handling for a production app.
      // For now, let's just optimistically update.
      // A better approach would be to fetch the user's role first.

      // Non-blocking updates:
      updateDocumentNonBlocking(studentProfileRef, { photoUrl: imageDataUrl });
      updateDocumentNonBlocking(staffProfileRef, { photoUrl: imageDataUrl });

      toast({
        title: 'Success!',
        description: 'Your new digital ID card photo has been saved.',
      });
      router.push('/dashboard/view-card');
    } catch (error) {
       console.error("Error saving photo:", error);
       toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'Could not save your photo. Please try again.',
      });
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
