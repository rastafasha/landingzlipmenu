import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-pricing',
  imports: [CommonModule],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.scss'
})
export class PricingComponent implements AfterViewInit, OnDestroy{

  private ctx!: gsap.Context;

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
          start: 'top 90%', // Se activa apenas asoma por abajo, ideal para secciones al final de la página
          once: true
        }
      });

      // 1. Entrada de la tarjeta horizontal (immediateRender: false evita que se quede invisible)
      tl.fromTo('.bento-card-horizontal',
        { y: 35, scale: 0.98, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'all'
        }
      )
      // 2. Entrada en cascada de los 10 beneficios
      .fromTo('ul li',
        { x: -12, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.05,
          ease: 'power2.out',
          immediateRender: false,
          clearProps: 'all'
        }, '-=0.35'
      )
      // 3. Aparición del botón "Probar Gratis"
      .fromTo('.btn-dark',
        { scale: 0.95, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          ease: 'back.out(1.6)',
          immediateRender: false,
          clearProps: 'all'
        }, '-=0.2'
      );

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

  irASeccion(id: string): void {
    setTimeout(() => {
      const elemento = document.getElementById(id);

      if (elemento) {
        elemento.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
          inline: 'nearest'
        });
      } else {
        console.warn(`No se encontró ninguna sección con el ID: ${id}`);
      }
    }, 50);
  }

}
