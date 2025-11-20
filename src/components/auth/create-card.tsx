'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, AlertTriangle, CheckCircle, User, Smile, Framer, CameraOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { validatePhoto } from '@/ai/flows/validate-photo-flow';

type CreateCardProps = {
  onImageCapture: (url: string) => void;
};

const guidelines = [
  { icon: User, text: 'Take photo from the neck up.' },
  { icon: Smile, text: 'Look directly at the camera with a neutral expression.' },
  { icon: Framer, text: 'Center your face and hold still.' },
  { icon: CheckCircle, text: 'Ensure your face is evenly lit, avoiding shadows.' },
  { icon: AlertTriangle, text: 'No hats, sunglasses, or busy backgrounds.' },
];

export function CreateCard({ onImageCapture }: CreateCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    // Cleanup function to stop the camera stream when the component unmounts
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleCapture = async () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return;

    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg'); // Use jpeg for smaller size

    setIsProcessing(true);
    try {
      const validation = await validatePhoto({ photoDataUri: dataUrl });
      if (validation.isValid) {
        onImageCapture(dataUrl);
        toast({
          title: 'Photo is valid!',
          description: 'You can now save your new ID card photo.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Invalid Photo',
          description: validation.reason || 'Please try again, following the guidelines.',
        });
      }
    } catch (error) {
      console.error('Photo validation error:', error);
      toast({
        variant: 'destructive',
        title: 'Validation Failed',
        description: 'Could not validate the photo. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
      <div className="md:col-span-1 space-y-4">
        <h3 className="font-semibold text-lg">Photo Guidelines</h3>
        <ul className="space-y-3 text-sm text-muted-foreground">
          {guidelines.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <item.icon className="h-5 w-5 mt-0.5 text-primary flex-shrink-0" />
              <span>{item.text}</span>
            </li>
          ))}
        </ul>

        {hasCameraPermission === false && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>
                Allow camera access in your browser to continue.
                </AlertDescription>
            </Alert>
        )}
      </div>
      
      <div className="md:col-span-2 flex flex-col items-center justify-start gap-4">
        <div className="relative aspect-video w-full max-w-lg overflow-hidden rounded-lg border-2 border-dashed border-primary flex items-center justify-center bg-muted">
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
          {hasCameraPermission === false && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80 text-center p-4">
              <CameraOff className="h-12 w-12 text-muted-foreground mb-2" />
              <p className="font-semibold">Camera Not Available</p>
              <p className="text-sm text-muted-foreground">Please grant camera permissions.</p>
            </div>
          )}
          <div className="absolute inset-0 border-[8px] border-background/50 rounded-lg box-border" />
          {isProcessing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80 text-center p-4">
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-2" />
                <p className="font-semibold">Analyzing Photo...</p>
              </div>
            )}
        </div>

        <Button onClick={handleCapture} className="w-full max-w-lg" disabled={hasCameraPermission !== true || isProcessing}>
          {isProcessing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Camera className="mr-2 h-4 w-4" />
          )}
          {isProcessing ? 'Analyzing...' : 'Capture Photo'}
        </Button>
      </div>
    </div>
  );
}
