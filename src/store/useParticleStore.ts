import { create } from 'zustand';

export type ParticleCount = 'low' | 'medium' | 'high' | 'ultra';
export const PARTICLE_COUNTS: Record<ParticleCount, number> = {
  low: 8000,
  medium: 25000,
  high: 60000,
  ultra: 100000,
};

export type ShapeType = 'sphere' | 'cube' | 'torus' | 'cone' | 'cylinder' | 'pyramid' | 'star' | 'heart' | 'dna' | 'galaxy' | 'vortex' | 'wave' | 'firework' | 'flower' | 'saturn' | 'butterfly' | 'nebula';

export type ColorTheme = 'rainbow' | 'cyberpunk' | 'fire' | 'ocean' | 'galaxy' | 'pastel' | 'random' | 'camera';

interface ParticleState {
  countKey: ParticleCount;
  count: number;
  currentShape: ShapeType;
  targetShape: ShapeType;
  morphProgress: number; // 0 to 1
  morphSpeed: number;
  autoMorph: boolean;
  colorTheme: ColorTheme;
  
  // Visual params
  particleSize: number;
  rotationSpeed: number;
  explosionSpread: number;
  noiseDistortion: number;
  glowEnabled: boolean;
  autoRotate: boolean;
  
  // Camera/Audio/Gestures
  cameraEnabled: boolean;
  gestureEnabled: boolean;
  
  // Actions
  setCountKey: (key: ParticleCount) => void;
  setTargetShape: (shape: ShapeType) => void;
  setMorphProgress: (progress: number) => void;
  setMorphSpeed: (speed: number) => void;
  toggleAutoMorph: () => void;
  setColorTheme: (theme: ColorTheme) => void;
  
  setParticleSize: (size: number) => void;
  setRotationSpeed: (speed: number) => void;
  setExplosionSpread: (spread: number) => void;
  setNoiseDistortion: (noise: number) => void;
  toggleGlow: () => void;
  toggleAutoRotate: () => void;
  
  toggleCamera: () => void;
  setCameraEnabled: (enabled: boolean) => void;
  
  toggleGestureMode: () => void;
  setGestureEnabled: (enabled: boolean) => void;
}

export const useParticleStore = create<ParticleState>((set) => ({
  countKey: 'medium',
  count: PARTICLE_COUNTS['medium'],
  currentShape: 'sphere',
  targetShape: 'sphere',
  morphProgress: 1, // Start fully morphed
  morphSpeed: 0.02,
  autoMorph: false,
  colorTheme: 'cyberpunk',
  
  particleSize: 3.0,
  rotationSpeed: 0.5,
  explosionSpread: 1.0,
  noiseDistortion: 0.0,
  glowEnabled: true,
  autoRotate: true,
  
  cameraEnabled: false,
  gestureEnabled: false,
  
  setCountKey: (key) => set({ countKey: key, count: PARTICLE_COUNTS[key] }),
  setTargetShape: (shape) => set((state) => {
    if (state.targetShape === shape) return {};
    return {
      currentShape: state.morphProgress >= 1 ? state.targetShape : state.currentShape,
      targetShape: shape,
      morphProgress: 0
    };
  }),
  setMorphProgress: (progress) => set({ morphProgress: progress }),
  setMorphSpeed: (speed) => set({ morphSpeed: speed }),
  toggleAutoMorph: () => set((state) => ({ autoMorph: !state.autoMorph })),
  setColorTheme: (theme) => set({ colorTheme: theme }),
  
  setParticleSize: (size) => set({ particleSize: size }),
  setRotationSpeed: (speed) => set({ rotationSpeed: speed }),
  setExplosionSpread: (spread) => set({ explosionSpread: spread }),
  setNoiseDistortion: (noise) => set({ noiseDistortion: noise }),
  toggleGlow: () => set((state) => ({ glowEnabled: !state.glowEnabled })),
  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),
  
  toggleCamera: () => set((state) => ({ cameraEnabled: !state.cameraEnabled })),
  setCameraEnabled: (enabled) => set({ cameraEnabled: enabled }),
  
  toggleGestureMode: () => set((state) => ({ gestureEnabled: !state.gestureEnabled })),
  setGestureEnabled: (enabled) => set({ gestureEnabled: enabled }),
}));
