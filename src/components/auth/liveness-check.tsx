'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, CameraOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { verifyAndCompareFaces } from '@/ai/flows/liveness-flow';

export type LivenessResult = {
  isLive: boolean;
  isMatch: boolean;
  reason: string;
};

type LivenessCheckProps = {
  onResult: (result: LivenessResult) => void;
  referenceImageUrl: string;
};

const gestures = ['Blink your eyes', 'Nod your head up and down'];

export function LivenessCheck({ onResult, referenceImageUrl }: LivenessCheckProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentGesture, setCurrentGesture] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const { toast } = useToast();

  // Pick a random gesture on component mount
  useEffect(() => {
    setCurrentGesture(gestures[Math.floor(Math.random() * gestures.length)]);
  }, []);

  // Setup camera
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        
        const options = { mimeType: 'video/webm; codecs=vp8' };
        mediaRecorderRef.current = new MediaRecorder(stream, options);
        
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const handleStartRecording = () => {
    if (!mediaRecorderRef.current || isRecording) return;
    
    const recordedChunks: Blob[] = [];
    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = async () => {
      const videoBlob = new Blob(recordedChunks, { type: 'video/webm' });
      const reader = new FileReader();
      reader.readAsDataURL(videoBlob);
      reader.onloadend = async () => {
        const base64Video = reader.result as string;
        try {
          const result = await verifyAndCompareFaces({
            videoDataUri: base64Video,
            referenceImageDataUri: referenceImageUrl,
            gesture: currentGesture,
          });
          onResult(result);
        } catch (error) {
          console.error('Liveness check error:', error);
          toast({
            variant: 'destructive',
            title: 'Verification Failed',
            description: 'An unexpected error occurred during verification.',
          });
          onResult({ isLive: false, isMatch: false, reason: 'Processing error.' });
        } finally {
          setIsProcessing(false);
          setIsRecording(false);
        }
      };
    };

    mediaRecorderRef.current.start();
    setIsRecording(true);
    setIsProcessing(true); // Show processing indicator right away

    // Stop recording after a few seconds
    setTimeout(() => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    }, 4000); // Record for 4 seconds
  };
  
  return (
    <div className="flex flex-col items-center justify-start gap-4">
      <div className="relative aspect-video w-full max-w-lg overflow-hidden rounded-lg border-2 border-dashed border-primary flex items-center justify-center bg-muted">
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
         {hasCameraPermission === false && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80 text-center p-4">
              <CameraOff className="h-12 w-12 text-muted-foreground mb-2" />
              <p className="font-semibold">Camera Not Available</p>
            </div>
          )}
           {isProcessing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm text-center p-4">
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                <p className="font-semibold text-lg">Analyzing...</p>
                <p className="text-muted-foreground">Please wait while we verify your identity.</p>
              </div>
            )}
      </div>

       <Alert className="text-center">
            <AlertTitle className="font-bold text-lg">Liveness Check</AlertTitle>
            <AlertDescription>
                When you are ready, press record and <strong className="text-primary">{currentGesture}</strong>.
            </AlertDescription>
        </Alert>

      <Button onClick={handleStartRecording} className="w-full max-w-lg" disabled={hasCameraPermission !== true || isRecording || isProcessing}>
        {isProcessing ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Camera className="mr-2 h-4 w-4" />
        )}
        {isProcessing ? 'Verifying...' : 'Start Recording'}
      </Button>
    </div>
  );
}
