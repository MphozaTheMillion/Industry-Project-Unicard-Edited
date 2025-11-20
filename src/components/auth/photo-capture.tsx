'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Camera, RefreshCw, Check } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

type PhotoCaptureProps = {
  onImageCapture: (url: string) => void;
};

export function PhotoCapture({ onImageCapture }: PhotoCaptureProps) {
  const [open, setOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const handleCapture = () => {
    const placeholder = PlaceHolderImages.find(p => p.id === 'user-avatar-1');
    if (placeholder) {
      setCapturedImage(placeholder.imageUrl);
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
        <Button variant="outline">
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
              <div className="flex h-full w-full flex-col items-center justify-center bg-muted/50 text-muted-foreground">
                <Camera className="h-16 w-16" />
                <p>Camera Preview</p>
              </div>
            )}
          </div>
        </div>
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
            <Button onClick={handleCapture} className='w-full'>
              <Camera className="mr-2 h-4 w-4" />
              Capture
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
