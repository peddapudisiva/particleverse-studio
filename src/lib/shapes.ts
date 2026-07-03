export function generateShape(shape: string, count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  
  switch (shape) {
    case 'sphere':
      for (let i = 0; i < count; i++) {
        const phi = Math.acos(-1 + (2 * i) / count);
        const theta = Math.sqrt(count * Math.PI) * phi;
        const r = 2;
        positions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
        positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      break;
    
    case 'cube':
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 4;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      }
      break;
      
    case 'torus':
      for (let i = 0; i < count; i++) {
        const u = Math.random() * Math.PI * 2;
        const v = Math.random() * Math.PI * 2;
        const R = 2;
        const r = 0.8;
        positions[i * 3] = (R + r * Math.cos(v)) * Math.cos(u);
        positions[i * 3 + 1] = (R + r * Math.cos(v)) * Math.sin(u);
        positions[i * 3 + 2] = r * Math.sin(v);
      }
      break;
      
    case 'cone':
      for (let i = 0; i < count; i++) {
        const h = Math.random() * 4 - 2;
        const r = ((2 - h) / 4) * 2;
        const theta = Math.random() * Math.PI * 2;
        positions[i * 3] = r * Math.cos(theta);
        positions[i * 3 + 1] = h;
        positions[i * 3 + 2] = r * Math.sin(theta);
      }
      break;
      
    case 'cylinder':
      for (let i = 0; i < count; i++) {
        const h = Math.random() * 4 - 2;
        const theta = Math.random() * Math.PI * 2;
        const r = 2;
        positions[i * 3] = r * Math.cos(theta);
        positions[i * 3 + 1] = h;
        positions[i * 3 + 2] = r * Math.sin(theta);
      }
      break;
      
    case 'pyramid':
      for (let i = 0; i < count; i++) {
        const h = Math.random() * 4 - 2;
        const s = ((2 - h) / 4) * 2;
        // random point on the perimeter of square of size s
        const side = Math.random();
        let x = 0, z = 0;
        if (side < 0.25) { x = s; z = s * (Math.random() * 2 - 1); }
        else if (side < 0.5) { x = -s; z = s * (Math.random() * 2 - 1); }
        else if (side < 0.75) { z = s; x = s * (Math.random() * 2 - 1); }
        else { z = -s; x = s * (Math.random() * 2 - 1); }
        positions[i * 3] = x;
        positions[i * 3 + 1] = h;
        positions[i * 3 + 2] = z;
      }
      break;

    case 'star':
      for (let i = 0; i < count; i++) {
        const t = Math.random() * Math.PI * 2;
        const h = Math.random() * 0.5 - 0.25;
        // Simple star pattern using polar coordinates
        const spikes = 5;
        const outer = 2.5;
        const inner = 1.0;
        const radius = inner + (outer - inner) * Math.pow(Math.cos(t * spikes / 2), 2);
        const finalR = Math.random() * radius;
        positions[i * 3] = finalR * Math.cos(t);
        positions[i * 3 + 1] = finalR * Math.sin(t);
        positions[i * 3 + 2] = h;
      }
      break;

    case 'heart':
      for (let i = 0; i < count; i++) {
        const t = Math.random() * Math.PI * 2;
        const scale = 0.15 * Math.sqrt(Math.random()); 
        // 16 sin^3(t)
        const x = 16 * Math.pow(Math.sin(t), 3);
        // 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const z = (Math.random() - 0.5) * 1.5;
        positions[i * 3] = x * scale;
        positions[i * 3 + 1] = y * scale;
        positions[i * 3 + 2] = z;
      }
      break;

    case 'dna':
      for (let i = 0; i < count; i++) {
        const h = Math.random() * 8 - 4; // Height from -4 to 4
        const freq = 1.5;
        const r = 1.2;
        // Two strands
        const isStrand2 = Math.random() > 0.5;
        const offset = isStrand2 ? Math.PI : 0;
        
        let x = r * Math.cos(h * freq + offset);
        let z = r * Math.sin(h * freq + offset);
        
        // Add rungs
        if (Math.random() > 0.8) {
          const t = Math.random();
          const r2 = r * t;
          x = r2 * Math.cos(h * freq + offset);
          z = r2 * Math.sin(h * freq + offset);
        }

        // Add some noise
        x += (Math.random() - 0.5) * 0.1;
        const y = h + (Math.random() - 0.5) * 0.1;
        z += (Math.random() - 0.5) * 0.1;
        
        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
      }
      break;
      
    case 'galaxy':
      for (let i = 0; i < count; i++) {
        const arms = 3;
        const r = Math.random() * 4;
        const angle = r * 2.0 + Math.floor(Math.random() * arms) * (Math.PI * 2 / arms);
        
        // Spiral expansion and slight thickness
        const spread = 0.5 * (1.0 - r/4); 
        const thick = (Math.random() - 0.5) * spread;
        
        positions[i * 3] = (r + (Math.random()-0.5)*0.5) * Math.cos(angle);
        positions[i * 3 + 1] = thick;
        positions[i * 3 + 2] = (r + (Math.random()-0.5)*0.5) * Math.sin(angle);
      }
      break;

    case 'vortex':
      for (let i = 0; i < count; i++) {
        const t = Math.random();
        const h = t * 6 - 3;
        const r = 2 * (1 - Math.pow(t, 2));
        const angle = t * Math.PI * 20;
        
        positions[i * 3] = r * Math.cos(angle) + (Math.random()-0.5)*0.2;
        positions[i * 3 + 1] = h;
        positions[i * 3 + 2] = r * Math.sin(angle) + (Math.random()-0.5)*0.2;
      }
      break;

    case 'wave':
      for (let i = 0; i < count; i++) {
        const x = Math.random() * 6 - 3;
        const z = Math.random() * 6 - 3;
        const d = Math.sqrt(x*x + z*z);
        const y = Math.sin(d * 3) * 0.5;
        
        positions[i * 3] = x;
        positions[i * 3 + 1] = y + (Math.random()-0.5)*0.1;
        positions[i * 3 + 2] = z;
      }
      break;

    case 'firework':
      for (let i = 0; i < count; i++) {
        const r = Math.random() * Math.random() * 3; // concentrate in center
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.acos((Math.random() * 2) - 1);
        
        positions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
        positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
        positions[i * 3 + 2] = r * Math.cos(theta);
      }
      break;

    case 'flower':
      for (let i = 0; i < count; i++) {
        const u = Math.random();
        const v = Math.random() * Math.PI * 2;
        
        // Rose curve
        const k = 4; // 4 petals
        const r = 2 * Math.cos(k * v) * Math.sqrt(u);
        const h = Math.sin(r * Math.PI) * 0.5;

        positions[i * 3] = r * Math.cos(v);
        positions[i * 3 + 1] = h + (Math.random()-0.5)*0.1;
        positions[i * 3 + 2] = r * Math.sin(v);
      }
      break;

    case 'saturn':
      for (let i = 0; i < count; i++) {
        if (Math.random() > 0.6) {
          // Planet
          const phi = Math.acos(-1 + (2 * Math.random()));
          const theta = Math.random() * Math.PI * 2;
          const r = 1.2;
          positions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
          positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
          positions[i * 3 + 2] = r * Math.cos(phi);
        } else {
          // Ring
          const angle = Math.random() * Math.PI * 2;
          const r = 1.6 + Math.random() * 1.5; // From 1.6 to 3.1
          positions[i * 3] = r * Math.cos(angle);
          positions[i * 3 + 1] = (Math.random()-0.5) * 0.1;
          positions[i * 3 + 2] = r * Math.sin(angle);
        }
      }
      break;

    case 'butterfly':
      for (let i = 0; i < count; i++) {
        const t = Math.random() * Math.PI * 2;
        // Butterfly curve equation
        const expr = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.pow(Math.sin(t / 12), 5);
        const x = Math.sin(t) * expr;
        const y = Math.cos(t) * expr;
        
        const scale = 0.5;
        const u = Math.random();
        
        positions[i * 3] = x * scale * u;
        positions[i * 3 + 1] = y * scale * u;
        positions[i * 3 + 2] = (Math.random()-0.5) * 0.5 * u;
      }
      break;

    case 'nebula':
    default:
      // Random clustered abstract shape
      for (let i = 0; i < count; i++) {
        const u = Math.random();
        const v = Math.random();
        const w = Math.random();
        
        // Simplex/Perlin noise-like clustering by using multiple sin waves
        const x = (u - 0.5) * 6;
        const y = (v - 0.5) * 6;
        const z = (w - 0.5) * 6;
        
        const density = Math.sin(x) * Math.cos(y) + Math.sin(z);
        if (Math.abs(density) < Math.random()) {
          // Push closer to origin if rejected to create core density
          positions[i * 3] = x * 0.3;
          positions[i * 3 + 1] = y * 0.3;
          positions[i * 3 + 2] = z * 0.3;
        } else {
          positions[i * 3] = x;
          positions[i * 3 + 1] = y;
          positions[i * 3 + 2] = z;
        }
      }
      break;
  }
  
  return positions;
}
