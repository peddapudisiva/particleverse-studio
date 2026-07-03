import { useParticleStore } from '../store/useParticleStore';
import { useEffect, useRef } from 'react';
import { gestureAnalyzer } from '../lib/gestureAnalysis';

export function WebcamPreview() {
  const { cameraEnabled, gestureEnabled } = useParticleStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let isMounted = true;

    if ((cameraEnabled || gestureEnabled) && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(async (s) => {
          if (!isMounted) return;
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            
            // If gesture is enabled, initialize the analyzer and start the loop
            if (gestureEnabled) {
              await gestureAnalyzer.initialize();
              
              const analyzeLoop = () => {
                if (videoRef.current && gestureEnabled) {
                  gestureAnalyzer.analyzeFrame(videoRef.current);
                }
                rafRef.current = requestAnimationFrame(analyzeLoop);
              };
              
              if (isMounted) {
                analyzeLoop();
              }
            }
          }
        })
        .catch(err => console.error("Webcam preview error", err));
    }

    return () => {
      isMounted = false;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraEnabled, gestureEnabled]);

  if (!cameraEnabled && !gestureEnabled) return null;

  return (
    <div className="absolute bottom-4 right-4 z-10 flex gap-2">
      <div className="w-32 h-24 bg-black/50 rounded-xl overflow-hidden border border-white/20 shadow-lg relative">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute bottom-1 right-2 flex items-center gap-1">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[10px] text-white/70">REC</span>
        </div>
        {gestureEnabled && (
          <div className="absolute top-1 left-2">
            <span className="text-[10px] font-bold text-green-400 bg-black/50 px-1 rounded">GESTURE ON</span>
          </div>
        )}
      </div>
    </div>
  );
}
