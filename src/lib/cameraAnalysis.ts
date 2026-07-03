export class CameraAnalyzer {
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private stream: MediaStream | null = null;
  public isActive: boolean = false;
  
  public async start(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 64, height: 64 } });
      
      this.video = document.createElement('video');
      this.video.srcObject = this.stream;
      this.video.playsInline = true;
      this.video.muted = true;
      await this.video.play();
      
      this.canvas = document.createElement('canvas');
      this.canvas.width = 64;
      this.canvas.height = 64;
      this.ctx = this.canvas.getContext('2d');
      
      this.isActive = true;
      return true;
    } catch (err) {
      console.error("Camera access denied or failed", err);
      this.isActive = false;
      return false;
    }
  }

  public stop() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
    this.video = null;
    this.canvas = null;
    this.ctx = null;
    this.isActive = false;
  }

  // Returns a value between 0 and 1 representing average brightness
  public getBrightness(): number {
    if (!this.isActive || !this.video || !this.ctx || !this.canvas) return 0;
    
    // Draw current frame to canvas
    this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
    
    const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    const data = imageData.data;
    
    let totalBrightness = 0;
    // Iterate over pixels (R, G, B, A)
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i+1];
      const b = data[i+2];
      const brightness = (r + g + b) / 3;
      totalBrightness += brightness;
    }
    
    const numPixels = this.canvas.width * this.canvas.height;
    const avgBrightness = totalBrightness / numPixels;
    
    return avgBrightness / 255; // Normalize to 0-1
  }
}

// Singleton instance
export const cameraAnalyzer = new CameraAnalyzer();
