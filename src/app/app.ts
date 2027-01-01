import {
  Component,
  HostListener,
  OnDestroy,
  AfterViewInit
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
export class App implements AfterViewInit, OnDestroy {
  scrollProgress = 0;
  activeSection = 'home';

  isLightTheme = false;

  cursorX = -100;
  cursorY = -100;
  cursorParticles: CursorParticle[] = [];

  private particleId = 0;
  private lastParticleTime = 0;
  private previousX = -100;
  private previousY = -100;

  private observer?: IntersectionObserver;

  private readonly sectionIds = [
    'home',
    'about',
    'skills',
    'projects',
    'journey',
    'contact'
  ];

  constructor() {
    this.loadTheme();
  }

  ngAfterViewInit(): void {
    this.initializeRevealAnimations();
  }

  /* ========================================
     THEME MANAGEMENT
  ======================================== */

  private loadTheme(): void {
    try {
      this.isLightTheme =
        localStorage.getItem('portfolio-theme') === 'light';

      this.applyTheme();
    } catch {
      this.isLightTheme = false;
      this.applyTheme();
    }
  }

  toggleTheme(): void {
    this.isLightTheme = !this.isLightTheme;
    this.applyTheme();

    try {
      localStorage.setItem(
        'portfolio-theme',
        this.isLightTheme ? 'light' : 'dark'
      );
    } catch {
      // Theme remains active for the current session.
    }
  }

  private applyTheme(): void {
    if (typeof document === 'undefined') return;

    document.body.classList.toggle(
      'light-theme',
      this.isLightTheme
    );
  }

  /* ========================================
     SCROLL REVEAL
  ======================================== */

  private initializeRevealAnimations(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    this.observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            this.observer?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    const elements = document.querySelectorAll(
      '.section-heading, .about-card, .skills-card, .project-card, .journey-column, .contact-email, .contact-socials'
    );

    elements.forEach(element => {
      element.classList.add('reveal-element');
      this.observer?.observe(element);
    });
  }

  /* ========================================
     SCROLL PROGRESS & ACTIVE NAVIGATION
  ======================================== */

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const scrollHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    this.scrollProgress = scrollHeight > 0
      ? Math.min(
          100,
          Math.max(0, (window.scrollY / scrollHeight) * 100)
        )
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

  /* ========================================
     CURSOR TRAIL
  ======================================== */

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

  /* ========================================
     CLEANUP
  ======================================== */

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.cursorParticles = [];
  }
}