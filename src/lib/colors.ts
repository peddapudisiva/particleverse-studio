import * as THREE from 'three';

export function generateColors(theme: string, count: number): Float32Array {
  const colors = new Float32Array(count * 3);
  const colorObj = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const t = i / count;
    
    switch (theme) {
      case 'rainbow':
        colorObj.setHSL(t, 0.8, 0.5);
        break;
      
      case 'cyberpunk':
        // Pink, Cyan, Purple
        if (Math.random() > 0.6) {
          colorObj.setHex(0xff00ff); // Magenta
        } else if (Math.random() > 0.3) {
          colorObj.setHex(0x00ffff); // Cyan
        } else {
          colorObj.setHex(0x8a2be2); // BlueViolet
        }
        break;
        
      case 'fire':
        // Red, Orange, Yellow
        const f = Math.random();
        if (f > 0.7) {
          colorObj.setHex(0xff0000); // Red
        } else if (f > 0.3) {
          colorObj.setHex(0xffa500); // Orange
        } else {
          colorObj.setHex(0xffff00); // Yellow
        }
        break;
        
      case 'ocean':
        // Blue, Teal, White
        const o = Math.random();
        if (o > 0.6) {
          colorObj.setHex(0x0000ff); // Blue
        } else if (o > 0.2) {
          colorObj.setHex(0x008080); // Teal
        } else {
          colorObj.setHex(0xffffff); // White
        }
        break;
        
      case 'galaxy':
        // Deep purple, blue, stars
        const g = Math.random();
        if (g > 0.8) {
          colorObj.setHex(0xffffff); // Star
        } else if (g > 0.4) {
          colorObj.setHex(0x4b0082); // Indigo
        } else {
          colorObj.setHex(0x00008b); // DarkBlue
        }
        break;
        
      case 'pastel':
        // Light pastel colors
        colorObj.setHSL(Math.random(), 0.5, 0.8);
        break;
        
      case 'camera':
        // Default to white, will be overridden by shader if camera is active
        colorObj.setHex(0xffffff);
        break;

      case 'random':
      default:
        colorObj.setHSL(Math.random(), 0.8, 0.5);
        break;
    }

    colors[i * 3] = colorObj.r;
    colors[i * 3 + 1] = colorObj.g;
    colors[i * 3 + 2] = colorObj.b;
  }
  
  return colors;
}
