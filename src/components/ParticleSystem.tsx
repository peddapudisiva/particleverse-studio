import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useParticleStore } from '../store/useParticleStore';
import { generateShape } from '../lib/shapes';
import { generateColors } from '../lib/colors';
import { cameraAnalyzer } from '../lib/cameraAnalysis';

const vertexShader = `
uniform float uTime;
uniform float uMorphProgress;
uniform float uSize;
uniform float uExplosionSpread;
uniform float uNoiseDistortion;
uniform float uCameraBrightness;

attribute vec3 targetPosition;
attribute vec3 color;

varying vec3 vColor;

// Simplex noise function
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) { 
  const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy) );
  vec3 x0 = v - i + dot(i, C.xxx) ;
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min( g.xyz, l.zxy );
  vec3 i2 = max( g.xyz, l.zxy );
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
  vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y
  i = mod289(i); 
  vec4 p = permute( permute( permute( 
             i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
           + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
  float n_ = 0.142857142857; // 1.0/7.0
  vec3  ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4( x.xy, y.xy );
  vec4 b1 = vec4( x.zw, y.zw );
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
  vec3 p0 = vec3(a0.xy,h.x);
  vec3 p1 = vec3(a0.zw,h.y);
  vec3 p2 = vec3(a1.xy,h.z);
  vec3 p3 = vec3(a1.zw,h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                dot(p2,x2), dot(p3,x3) ) );
}

void main() {
  vColor = color;
  
  // Mix current and target position
  vec3 pos = mix(position, targetPosition, uMorphProgress);
  
  // Explosion Spread
  pos *= uExplosionSpread;

  // Total noise parameter
  float totalNoise = uNoiseDistortion + (uCameraBrightness * 1.5);
  
  // Add Noise displacement
  if (totalNoise > 0.0) {
    float noise1 = snoise(pos * 0.5 + uTime * 0.5);
    float noise2 = snoise(pos * 1.0 - uTime * 0.3);
    float noise3 = snoise(pos * 2.0 + uTime * 0.1);
    
    vec3 displacement = vec3(noise1, noise2, noise3) * totalNoise;
    pos += displacement;
  }
  
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  
  // Size attenuation
  gl_PointSize = uSize * (20.0 / -mvPosition.z);
  
  gl_Position = projectionMatrix * mvPosition;
}
`;

const fragmentShader = `
varying vec3 vColor;
uniform bool uGlowEnabled;

void main() {
  // Make it circular
  float d = distance(gl_PointCoord, vec2(0.5));
  if (d > 0.5) discard;
  
  // Soft edge / glow
  float alpha = 1.0;
  if (uGlowEnabled) {
    alpha = (0.5 - d) * 2.0;
    // exponential falloff for glow
    alpha = pow(alpha, 1.5);
  }

  gl_FragColor = vec4(vColor, alpha);
}
`;

export function ParticleSystem() {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(null);

  const {
    count,
    currentShape,
    targetShape,
    morphProgress,
    morphSpeed,
    autoMorph,
    colorTheme,
    particleSize,
    rotationSpeed,
    explosionSpread,
    noiseDistortion,
    glowEnabled,
    autoRotate,
    cameraEnabled,
    setMorphProgress,
    setTargetShape,
  } = useParticleStore();

  // Generate initial arrays
  const { positions, targetPositions, colors } = useMemo(() => {
    return {
      positions: generateShape(currentShape, count),
      targetPositions: generateShape(targetShape, count),
      colors: generateColors(colorTheme, count)
    };
  }, [count, currentShape, targetShape, colorTheme]);

  // Update geometry when arrays change
  useEffect(() => {
    if (geometryRef.current) {
      geometryRef.current.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometryRef.current.setAttribute('targetPosition', new THREE.BufferAttribute(targetPositions, 3));
      geometryRef.current.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }
  }, [positions, targetPositions, colors]);

  useFrame((state, delta) => {
    if (!materialRef.current || !pointsRef.current) return;

    // Handle Auto Morph
    if (autoMorph) {
      const allShapes = ['sphere', 'cube', 'torus', 'cone', 'cylinder', 'pyramid', 'star', 'heart', 'dna', 'galaxy', 'vortex', 'wave', 'firework', 'flower', 'saturn', 'butterfly', 'nebula'] as const;
      if (morphProgress >= 1) {
        // Pick next random shape
        const nextShape = allShapes[Math.floor(Math.random() * allShapes.length)];
        setTargetShape(nextShape);
      }
    }

    // Handle Morph Progress Update
    if (morphProgress < 1.0) {
      // smooth easing
      let newProgress = morphProgress + delta * morphSpeed * 10;
      if (newProgress > 1.0) newProgress = 1.0;
      setMorphProgress(newProgress);
    }

    // Auto rotate
    if (autoRotate) {
      pointsRef.current.rotation.y += delta * rotationSpeed;
      pointsRef.current.rotation.x += delta * rotationSpeed * 0.3;
    }

    // Camera brightness
    let camBrightness = 0;
    if (cameraEnabled) {
      camBrightness = cameraAnalyzer.getBrightness();
    }

    // Update Uniforms
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    materialRef.current.uniforms.uMorphProgress.value = morphProgress;
    materialRef.current.uniforms.uSize.value = particleSize;
    materialRef.current.uniforms.uExplosionSpread.value = explosionSpread;
    materialRef.current.uniforms.uNoiseDistortion.value = noiseDistortion;
    materialRef.current.uniforms.uGlowEnabled.value = glowEnabled;
    materialRef.current.uniforms.uCameraBrightness.value = camBrightness;
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMorphProgress: { value: 1 },
    uSize: { value: particleSize },
    uExplosionSpread: { value: explosionSpread },
    uNoiseDistortion: { value: noiseDistortion },
    uGlowEnabled: { value: glowEnabled },
    uCameraBrightness: { value: 0 },
  }), []);

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geometryRef} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
