'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Camera, RefreshCw, Check } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type PhotoCaptureProps = {
  onImageCapture: (url: string) => void;
};

export function PhotoCapture({ onImageCapture }: PhotoCaptureProps) {
  const [open, setOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    if (open) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({video: true});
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

      return () => {
        if (videoRef.current && videoRef.current.srcObject) {
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
        }
      }
    }
  }, [open, toast]);

  const handleCapture = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        setCapturedImage(dataUrl);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleConfirm = () => {
    if (capturedImage) {
      onImageCapture(capturedImage);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className='w-full'>
          <Camera className="mr-2 h-4 w-4" />
          Take Photo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Live Photo Capture</DialogTitle>
          <DialogDescription>
            Position your face in the center. Ensure good lighting.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center justify-center p-4">
          <div className="relative h-64 w-64 overflow-hidden rounded-lg border-2 border-dashed border-primary">
            {capturedImage ? (
              <Image src={capturedImage} alt="Captured preview" layout="fill" objectFit="cover" data-ai-hint="person portrait" />
            ) : (
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted />
            )}
             { hasCameraPermission === false && (
                <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center bg-muted/80 text-muted-foreground">
                    <Camera className="h-16 w-16" />
                    <p>Camera not available</p>
                </div>
            )}
          </div>
        </div>
        
        {hasCameraPermission === false && (
          <Alert variant="destructive">
            <AlertTitle>Camera Access Required</AlertTitle>
            <AlertDescription>
              Please allow camera access to use this feature. You may need to grant permissions in your browser settings.
            </AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          {capturedImage ? (
            <div className='w-full grid grid-cols-2 gap-2'>
              <Button variant="outline" onClick={handleRetake}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Retake
              </Button>
              <Button onClick={handleConfirm}>
                <Check className="mr-2 h-4 w-4" />
                Confirm Photo
              </Button>
            </div>
          ) : (
            <Button onClick={handleCapture} className='w-full' disabled={hasCameraPermission !== true}>
              <Camera className="mr-2 h-4 w-4" />
              Capture
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
