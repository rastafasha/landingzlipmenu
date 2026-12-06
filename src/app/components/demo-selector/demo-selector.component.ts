import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface ProductItem {
  name: string;
  category: string;
  price: string;
  oldPrice?: string;
  icon: string;
}

@Component({
  selector: 'app-demo-selector',
  imports: [CommonModule],
  templateUrl: './demo-selector.component.html',
  styleUrl: './demo-selector.component.scss'
})
export class DemoSelectorComponent implements AfterViewInit, OnDestroy{

  // Signal para controlar el estado de la pestaña activa (basado en pág 8 del manual)
  activeDemo = signal<'panaderia' | 'restaurante'>('panaderia');
  private ctx!: gsap.Context;

  // Datos reales extraídos de la carta del manual (pág 4 y 17)
  panaderiaProducts: ProductItem[] = [
    { name: 'Croissant de Nutella', category: 'Delicateses', price: '$8.40', oldPrice: '$9.20', icon: '🥐' },
    { name: 'Baguette Tradicional', category: 'Delicateses', price: '$3.50', oldPrice: '$4.20', icon: '🥖' },
    { name: 'Rol Glaseado de Canela', category: 'Roles', price: '$7.50', oldPrice: '$9.00', icon: '🌀' },
    { name: 'Palmeritas Crujientes', category: 'Dulces Secos', price: '$5.00', icon: '🥮' }
  ];

  restauranteProducts: ProductItem[] = [
    { name: 'Pizza Margherita Grande', category: 'Pizzas', price: '$8.00', icon: '🍕' },
    { name: 'Pizza Hawai Especial', category: 'Pizzas', price: '$10.00', icon: '🍍' },
    { name: 'Prosciutto Premium', category: 'Pizzas', price: '$9.00', icon: '🥓' },
    { name: 'Té de Durazno Frío', category: 'Bebidas', price: '$6.00', icon: '🍹' }
  ];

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

      // 1. Entrada de los títulos principales de la sección
      tl.from('span.tracking-wider, h2', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out'
      })
      // 2. Entrada simultánea de las columnas (Mockup a la izquierda + Bloque QR a la derecha)
      .from('.row > div', {
        y: 35,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.3');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

  // Alternar el estado con una micro-animación fluida en el QR/contenido
  setDemo(type: 'panaderia' | 'restaurante') {
    if (this.activeDemo() === type) return;
    this.activeDemo.set(type);

    if (isPlatformBrowser(this.platformId)) {
      // Espera un frame para que Angular renderice el nuevo @if y anima su entrada
      requestAnimationFrame(() => {
        gsap.fromTo(
          this.el.nativeElement.querySelectorAll('.animate-fade, img[alt*="qr"]'),
          { opacity: 0, scale: 0.96, y: 6 },
          { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
        );
      });
    }
  }

}
