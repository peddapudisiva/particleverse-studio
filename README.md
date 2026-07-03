# ParticleVerse Studio

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-B73BFE?style=flat&logo=vite&logoColor=FFD62E)](https://vitejs.dev/)

**[🚀 View Live Demo](https://peddapudisiva.github.io/particleverse-studio/)** *(Update this link after deploying)*

A beautiful, futuristic, smooth, interactive 3D particle experience that feels like a premium creative tool. 

## Features
- **3D Particle Engine**: Adjustable counts up to 100,000 using custom shaders.
- **Shape Library**: Morph seamlessly between 17 different mathematical shapes.
- **Smooth Morphing**: Adjust morph speed, and use Auto-Morph to cycle through shapes.
- **Multicolor Visual System**: Various color themes including Cyberpunk, Fire, Ocean, and Galaxy.
- **Camera Access**: Optional Camera Mode reads brightness from your webcam to affect particle dispersion.
- **Controls & UI**: Premium glassmorphism UI overlay built with Tailwind CSS.
- **Export Features**: Export settings to JSON, or take a high-res screenshot directly from the canvas.

## Tech Stack
- React + TypeScript + Vite
- Three.js + React Three Fiber + @react-three/drei
- Zustand for state management
- Tailwind CSS

## Setup Commands

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

## Camera Permissions Note
To use the "Camera Mode", you must run the app in a secure context (HTTPS) or on `localhost`. When prompted, allow camera permissions. The app creates a small 64x64 canvas to read average frame brightness and motion, feeding it directly into the shader. No video data is saved or transmitted.

## Performance Tips
If the framerate drops on your device, use the dropdown in the UI to change the particle count from "Ultra" (100k) to "Medium" (25k) or "Low" (8k).

## Keyboard Shortcuts
- `Space`: Toggle Auto-Morph
- `C`: Toggle Camera Mode
- `S`: Save Screenshot

## Folder Structure
- `src/components/`: React UI and 3D components (`ParticleSystem.tsx`, `ControlPanel.tsx`).
- `src/lib/`: Math functions (`shapes.ts`), color generators (`colors.ts`), and webcam analysis (`cameraAnalysis.ts`).
- `src/store/`: Zustand global state store.
