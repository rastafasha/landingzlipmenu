import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-process-flow',
  imports: [CommonModule],
  templateUrl: './process-flow.component.html',
  styleUrl: './process-flow.component.scss'
})
export class ProcessFlowComponent implements AfterViewInit, OnDestroy{
  // Signal para alternar entre la vista del Comprador y el Negocio
  currentPerspective = signal<'cliente' | 'comercio'>('cliente');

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
          start: 'top 78%',
          once: true
        }
      });

      // 1. Entrada de cabecera y botones de cambio de vista
      tl.from('span.tracking-wider, h2, p.lead, .btn-group, .nav-pills', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out'
      })
      // 2. Entrada secuencial de PASO 01 -> PASO 02 -> PASO 03
      .from('.animate-fade .col-md-4, .animate-fade .col-lg-4, .animate-fade > div', {
        y: 35,
        opacity: 0,
        duration: 0.65,
        stagger: 0.16, // 160ms entre cada paso para marcar el flujo secuencial
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.25');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

  setPerspective(type: 'cliente' | 'comercio'): void {
    if (this.currentPerspective() === type) return;
    this.currentPerspective.set(type);

    if (!isPlatformBrowser(this.platformId)) return;

    // Anima la secuencia de los 3 nuevos pasos al alternar entre Cliente y Comercio
    requestAnimationFrame(() => {
      const stepCards = this.el.nativeElement.querySelectorAll('.animate-fade .col-md-4, .animate-fade .col-lg-4, .animate-fade > div');
      gsap.fromTo(
        stepCards,
        { opacity: 0, y: 24, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform'
        }
      );
    });
  }

}
