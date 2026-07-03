import { HandLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";
import { useParticleStore, type ShapeType } from "../store/useParticleStore";

const SHAPES: ShapeType[] = ['sphere', 'cube', 'torus', 'cone', 'cylinder', 'pyramid', 'star', 'heart', 'dna', 'galaxy', 'vortex', 'wave', 'firework', 'flower', 'saturn', 'butterfly', 'nebula'];

export class GestureAnalyzer {
  private handLandmarker: HandLandmarker | null = null;
  public isInitialized = false;
  private lastVideoTime = -1;
  private lastShapeChangeTime = 0;

  async initialize() {
    if (this.isInitialized) return;
    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
      );
      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 1
      });
      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize HandLandmarker:", error);
    }
  }

  analyzeFrame(videoElement: HTMLVideoElement) {
    if (!this.isInitialized || !this.handLandmarker || videoElement.currentTime === this.lastVideoTime) {
      return;
    }
    this.lastVideoTime = videoElement.currentTime;

    const results = this.handLandmarker.detectForVideo(videoElement, performance.now());
    
    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0]; // first hand
      
      // Calculate Pinch (Thumb tip = 4, Index tip = 8)
      const thumbTip = landmarks[4];
      const indexTip = landmarks[8];
      
      const dist = Math.sqrt(
        Math.pow(thumbTip.x - indexTip.x, 2) +
        Math.pow(thumbTip.y - indexTip.y, 2) +
        Math.pow(thumbTip.z - indexTip.z, 2)
      );

      const store = useParticleStore.getState();

      // Normalize distance slightly and map to explosion spread
      // A full pinch is ~0.02, open hand is ~0.2
      // Let's map dist [0.03, 0.15] to spread [0.1, 3.0]
      let spread = ((dist - 0.03) / 0.12) * 2.9 + 0.1;
      spread = Math.max(0.1, Math.min(3.0, spread));
      
      // We'll only update spread if we are actively pinching or spreading significantly
      store.setExplosionSpread(spread);

      // Detect Swipe (Velocity of palm / wrist = 0)
      // For simplicity, let's just use hand X position relative to screen center to change shapes
      const wristX = landmarks[0].x; // 0 to 1
      const now = performance.now();
      if (now - this.lastShapeChangeTime > 1500) {
        if (wristX < 0.2) {
          // Swipe Left - Previous Shape
          const idx = SHAPES.indexOf(store.targetShape);
          const nextIdx = idx === 0 ? SHAPES.length - 1 : idx - 1;
          store.setTargetShape(SHAPES[nextIdx]);
          this.lastShapeChangeTime = now;
        } else if (wristX > 0.8) {
          // Swipe Right - Next Shape
          const idx = SHAPES.indexOf(store.targetShape);
          const nextIdx = (idx + 1) % SHAPES.length;
          store.setTargetShape(SHAPES[nextIdx]);
          this.lastShapeChangeTime = now;
        }
      }
    } else {
      // No hands detected, maybe fallback to default spread?
      // Leaving it as is creates a nice hold effect
    }
  }
}

export const gestureAnalyzer = new GestureAnalyzer();
