
import {
  Component,
  HostListener,
  OnDestroy
} from '@angular/core';

interface CursorParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnDestroy {
  scrollProgress = 0;
  activeSection = 'home';

  cursorX = -100;
  cursorY = -100;

  cursorParticles: CursorParticle[] = [];

  private particleId = 0;
  private lastParticleTime = 0;
  private previousX = -100;
  private previousY = -100;

  private readonly sectionIds = [
    'home',
    'about',
    'skills',
    'projects',
    'journey',
    'contact'
  ];

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const scrollHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    this.scrollProgress = scrollHeight > 0
      ? Math.min(100, Math.max(0, (window.scrollY / scrollHeight) * 100))
      : 0;

    this.updateActiveSection();
  }

  private updateActiveSection(): void {
    const marker = window.scrollY + window.innerHeight * 0.35;

    for (const id of this.sectionIds) {
      const section = document.getElementById(id);

      if (!section) continue;

      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;

      if (marker >= top && marker < bottom) {
        this.activeSection = id;
        return;
      }
    }

    if (window.scrollY < 100) {
      this.activeSection = 'home';
    } else {
      this.activeSection = 'contact';
    }
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    this.cursorX = event.clientX;
    this.cursorY = event.clientY;

    if (this.previousX === -100) {
      this.previousX = event.clientX;
      this.previousY = event.clientY;
      return;
    }

    const distance = Math.hypot(
      event.clientX - this.previousX,
      event.clientY - this.previousY
    );

    const now = performance.now();

    if (distance < 5 || now - this.lastParticleTime < 25) return;

    this.lastParticleTime = now;
    this.previousX = event.clientX;
    this.previousY = event.clientY;

    this.cursorParticles = [
      ...this.cursorParticles,
      {
        id: ++this.particleId,
        x: event.clientX,
        y: event.clientY,
        size: 12 + Math.random() * 10,
        opacity: 0.35 + Math.random() * 0.3
      }
    ];

    if (this.cursorParticles.length > 8) {
      this.cursorParticles = this.cursorParticles.slice(-8);
    }
  }

  removeParticle(id: number): void {
    this.cursorParticles = this.cursorParticles.filter(
      particle => particle.id !== id
    );
  }

  ngOnDestroy(): void {
    this.cursorParticles = [];
  }
}
