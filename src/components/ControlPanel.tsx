import { useParticleStore } from '../store/useParticleStore';
import { cameraAnalyzer } from '../lib/cameraAnalysis';
import { Camera, CameraOff, Download, Settings, RefreshCcw, Hand } from 'lucide-react';
import { useState } from 'react';

const SHAPES = ['sphere', 'cube', 'torus', 'cone', 'cylinder', 'pyramid', 'star', 'heart', 'dna', 'galaxy', 'vortex', 'wave', 'firework', 'flower', 'saturn', 'butterfly', 'nebula'] as const;
const COUNTS = ['low', 'medium', 'high', 'ultra'] as const;
const COLORS = ['rainbow', 'cyberpunk', 'fire', 'ocean', 'galaxy', 'pastel', 'random', 'camera'] as const;

export function ControlPanel() {
  const [isOpen, setIsOpen] = useState(true);
  const store = useParticleStore();

  const handleCameraToggle = async () => {
    if (store.cameraEnabled) {
      cameraAnalyzer.stop();
      store.setCameraEnabled(false);
    } else {
      const success = await cameraAnalyzer.start();
      if (success) {
        store.setCameraEnabled(true);
      } else {
        alert("Could not access camera. Please check permissions.");
      }
    }
  };

  const handleScreenshot = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'particleverse-screenshot.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  const handleExportPreset = () => {
    const preset = {
      countKey: store.countKey,
      currentShape: store.currentShape,
      colorTheme: store.colorTheme,
      particleSize: store.particleSize,
      rotationSpeed: store.rotationSpeed,
      explosionSpread: store.explosionSpread,
      noiseDistortion: store.noiseDistortion,
      glowEnabled: store.glowEnabled,
      autoRotate: store.autoRotate,
      autoMorph: store.autoMorph,
      morphSpeed: store.morphSpeed,
    };
    navigator.clipboard.writeText(JSON.stringify(preset, null, 2));
    alert('Preset copied to clipboard!');
  };

  return (
    <div className={`absolute top-4 left-4 z-10 transition-all duration-300 ${isOpen ? 'w-80' : 'w-14'}`}>
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          {isOpen && <h1 className="text-xl font-bold text-white tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">ParticleVerse</h1>}
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-full hover:bg-white/20 text-white transition-colors">
            <Settings size={20} />
          </button>
        </div>

        {/* Content */}
        {isOpen && (
          <div className="flex-1 overflow-y-auto space-y-6 pr-2">
            
            {/* Quick Actions */}
            <div className="flex gap-2">
              <button 
                onClick={handleCameraToggle} 
                className={`flex-1 flex justify-center items-center gap-2 p-2 rounded-lg transition-colors ${store.cameraEnabled ? 'bg-green-500/50 text-white' : 'bg-white/10 hover:bg-white/20 text-gray-300'}`}
              >
                {store.cameraEnabled ? <Camera size={16} /> : <CameraOff size={16} />}
                {store.cameraEnabled ? 'Cam ON' : 'Cam OFF'}
              </button>
              <button 
                onClick={store.toggleGestureMode} 
                className={`flex-1 flex justify-center items-center gap-2 p-2 rounded-lg transition-colors ${store.gestureEnabled ? 'bg-blue-500/50 text-white' : 'bg-white/10 hover:bg-white/20 text-gray-300'}`}
                title="Gesture Control"
              >
                <Hand size={16} />
                {store.gestureEnabled ? 'Gestures ON' : 'Gestures OFF'}
              </button>
              <button 
                onClick={handleScreenshot}
                className="flex-1 flex justify-center items-center gap-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 transition-colors"
                title="Save Screenshot"
              >
                <Download size={16} /> Image
              </button>
              <button 
                onClick={handleExportPreset}
                className="flex justify-center items-center p-2 bg-white/10 hover:bg-white/20 rounded-lg text-gray-300 transition-colors"
                title="Export Preset"
              >
                <RefreshCcw size={16} />
              </button>
            </div>

            {/* Shape Selection */}
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Shape</label>
              <select 
                value={store.targetShape}
                onChange={(e) => store.setTargetShape(e.target.value as any)}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white outline-none focus:border-purple-500"
              >
                {SHAPES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>

            {/* Color Theme */}
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Color Theme</label>
              <select 
                value={store.colorTheme}
                onChange={(e) => store.setColorTheme(e.target.value as any)}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white outline-none focus:border-purple-500"
              >
                {COLORS.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>

            {/* Particle Count */}
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">Particle Count (Reloads)</label>
              <select 
                value={store.countKey}
                onChange={(e) => store.setCountKey(e.target.value as any)}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-white outline-none focus:border-purple-500"
              >
                {COUNTS.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
              </select>
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={store.autoRotate} onChange={store.toggleAutoRotate} className="accent-purple-500" />
                Auto Rotate
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={store.autoMorph} onChange={store.toggleAutoMorph} className="accent-purple-500" />
                Auto Morph
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={store.glowEnabled} onChange={store.toggleGlow} className="accent-purple-500" />
                Glow FX
              </label>
            </div>

            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Particle Size</span>
                  <span>{store.particleSize.toFixed(1)}</span>
                </div>
                <input type="range" min="0.5" max="10.0" step="0.1" value={store.particleSize} onChange={(e) => store.setParticleSize(parseFloat(e.target.value))} className="w-full accent-purple-500" />
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Explosion Spread</span>
                  <span>{store.explosionSpread.toFixed(2)}</span>
                </div>
                <input type="range" min="0.1" max="5.0" step="0.05" value={store.explosionSpread} onChange={(e) => store.setExplosionSpread(parseFloat(e.target.value))} className="w-full accent-purple-500" />
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Noise / Distortion</span>
                  <span>{store.noiseDistortion.toFixed(2)}</span>
                </div>
                <input type="range" min="0.0" max="3.0" step="0.05" value={store.noiseDistortion} onChange={(e) => store.setNoiseDistortion(parseFloat(e.target.value))} className="w-full accent-purple-500" />
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Rotation Speed</span>
                  <span>{store.rotationSpeed.toFixed(2)}</span>
                </div>
                <input type="range" min="0.0" max="2.0" step="0.05" value={store.rotationSpeed} onChange={(e) => store.setRotationSpeed(parseFloat(e.target.value))} className="w-full accent-purple-500" />
              </div>
              
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Morph Speed</span>
                  <span>{store.morphSpeed.toFixed(3)}</span>
                </div>
                <input type="range" min="0.005" max="0.1" step="0.005" value={store.morphSpeed} onChange={(e) => store.setMorphSpeed(parseFloat(e.target.value))} className="w-full accent-purple-500" />
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
