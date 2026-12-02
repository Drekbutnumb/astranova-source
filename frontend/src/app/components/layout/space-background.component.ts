import { Component, ElementRef, OnInit, OnDestroy, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  pulse: number;
}

@Component({
  selector: 'app-space-background',
  standalone: true,
  imports: [CommonModule],
  template: `
    <canvas #canvas class="fixed inset-0 z-0 pointer-events-none"></canvas>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class SpaceBackgroundComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private ctx!: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private animationId: number = 0;
  private resizeHandler: () => void;

  constructor() {
    this.resizeHandler = this.resizeCanvas.bind(this);
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    
    this.resizeCanvas();
    window.addEventListener('resize', this.resizeHandler);
    
    this.initParticles();
    this.animate();
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.resizeHandler);
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  private initParticles(): void {
    const canvas = this.canvasRef.nativeElement;
    this.particles = [];
    
    for (let i = 0; i < 200; i++) {
      this.particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random(),
        pulse: Math.random() * Math.PI * 2
      });
    }
  }

  private drawNebula(): void {
    const canvas = this.canvasRef.nativeElement;
    
    // First nebula
    const gradient1 = this.ctx.createRadialGradient(
      canvas.width * 0.3, canvas.height * 0.3, 0,
      canvas.width * 0.3, canvas.height * 0.3, canvas.width * 0.4
    );
    gradient1.addColorStop(0, 'rgba(138, 43, 226, 0.05)');
    gradient1.addColorStop(0.5, 'rgba(30, 144, 255, 0.02)');
    gradient1.addColorStop(1, 'transparent');
    this.ctx.fillStyle = gradient1;
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Second nebula
    const gradient2 = this.ctx.createRadialGradient(
      canvas.width * 0.7, canvas.height * 0.6, 0,
      canvas.width * 0.7, canvas.height * 0.6, canvas.width * 0.3
    );
    gradient2.addColorStop(0, 'rgba(0, 191, 255, 0.05)');
    gradient2.addColorStop(0.5, 'rgba(138, 43, 226, 0.02)');
    gradient2.addColorStop(1, 'transparent');
    this.ctx.fillStyle = gradient2;
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  private animate(): void {
    const canvas = this.canvasRef.nativeElement;
    
    // Clear canvas
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw nebula
    this.drawNebula();
    
    // Update and draw particles
    this.particles.forEach(particle => {
      particle.x += particle.speedX;
      particle.y += particle.speedY;
      particle.pulse += 0.02;
      
      // Wrap around screen
      if (particle.x < 0) particle.x = canvas.width;
      if (particle.x > canvas.width) particle.x = 0;
      if (particle.y < 0) particle.y = canvas.height;
      if (particle.y > canvas.height) particle.y = 0;
      
      // Draw particle
      const pulsingOpacity = particle.opacity * (0.5 + 0.5 * Math.sin(particle.pulse));
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 255, 255, ${pulsingOpacity})`;
      this.ctx.fill();
    });
    
    this.animationId = requestAnimationFrame(() => this.animate());
  }
}
