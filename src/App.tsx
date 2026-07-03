import React from 'react';
import { ParticleScene } from './components/ParticleScene';
import { ControlPanel } from './components/ControlPanel';
import { WebcamPreview } from './components/WebcamPreview';
import { useParticleStore } from './store/useParticleStore';

function App() {
  const store = useParticleStore();

  return (
    <div className="w-screen h-screen overflow-hidden bg-black relative select-none font-sans">
      <ParticleScene />
      <ControlPanel />
      <WebcamPreview />
      
      {/* Keyboard shortcuts hints */}
      <div className="absolute bottom-4 left-4 text-[10px] text-white/30 hidden md:block">
        Space: Auto-Morph | C: Toggle Camera | S: Screenshot
      </div>
      
      <KeyboardShortcuts store={store} />
    </div>
  );
}

function KeyboardShortcuts({ store }: { store: any }) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      
      switch(e.key.toLowerCase()) {
        case ' ': // Space
          e.preventDefault();
          store.toggleAutoMorph();
          break;
        case 'c':
          store.toggleCamera();
          break;
        case 's':
          const canvas = document.querySelector('canvas');
          if (canvas) {
            const link = document.createElement('a');
            link.download = 'particleverse.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
          }
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [store]);
  
  return null;
}

export default App;
