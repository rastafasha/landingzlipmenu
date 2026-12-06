import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
@Component({
  selector: 'app-ml-sync',
  imports: [CommonModule],
  templateUrl: './ml-sync.component.html',
  styleUrl: './ml-sync.component.scss'
})
export class MlSyncComponent implements AfterViewInit, OnDestroy{

  public isSyncing = signal<boolean>(false);
  private ctx!: gsap.Context;
  
  // Objeto simulado para el catálogo
  public productMock = signal<any>({
    title: 'Pizza Familiar Margarita',
    price: '14.99',
    stock: 24
  });

 constructor(
    private el: ElementRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    gsap.registerPlugin(ScrollTrigger);

    this.ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: this.el.nativeElement,
          start: 'top 78%',
          once: true
        }
      });

      // 1. Entrada del panel de replicación de MercadoLibre
      tl.from('.zl-sync-panel', {
        y: 40,
        scale: 0.97,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform'
      })
      // 2. Entrada en cascada de las cajas POS, icono central y MercadoLibre VE
      .from('.zl-channel-box, .zl-sync-arrow-container', {
        y: 15,
        opacity: 0,
        duration: 0.45,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform'
      }, '-=0.35')
      // 3. Entrada de los textos explicativos y botón CTA
      .from('h2, p, button.btn', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.45');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

  public triggerSyncSimulation(): void {
    if (this.isSyncing()) return;

    if (this.productMock().stock <= 0) {
      this.productMock.update(p => ({ ...p, stock: 24 }));
      return;
    }

    this.isSyncing.set(true);
    this.productMock.update(p => ({ ...p, stock: p.stock - 1 }));

    // Efecto visual secuencial: primero vibra el POS y luego destella MercadoLibre VE
    if (isPlatformBrowser(this.platformId)) {
      const boxes = this.el.nativeElement.querySelectorAll('.zl-channel-box');
      if (boxes.length >= 2) {
        // Caja 0: POS Zlipmenu emite el cambio
        gsap.fromTo(boxes[0],
          { scale: 1 },
          { scale: 0.97, duration: 0.15, yoyo: true, repeat: 1, ease: 'power1.inOut', clearProps: 'transform' }
        );

        // Caja 1: MercadoLibre VE recibe la actualización 350ms después
        gsap.fromTo(boxes[1],
          { scale: 1 },
          {
            scale: 1.03,
            borderColor: '#facc15',
            duration: 0.25,
            delay: 0.35,
            yoyo: true,
            repeat: 1,
            ease: 'power2.out',
            clearProps: 'transform,borderColor'
          }
        );
      }
    }

    setTimeout(() => {
      this.isSyncing.set(false);
    }, 2000);
  }
}
