import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { ParticleSystem } from './ParticleSystem';

export function ParticleScene() {
  return (
    <div className="absolute inset-0 bg-black">
      <Canvas camera={{ position: [0, 0, 8], fov: 60 }} gl={{ preserveDrawingBuffer: true }}>
        <color attach="background" args={['#050510']} />
        <fog attach="fog" args={['#050510', 10, 30]} />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <ParticleSystem />
        
        <OrbitControls 
          enablePan={false}
          enableDamping={true}
          dampingFactor={0.05}
          maxDistance={20}
          minDistance={2}
        />
      </Canvas>
    </div>
  );
}
