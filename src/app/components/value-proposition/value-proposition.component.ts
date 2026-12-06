import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface Slide {
  title: string;
  description: string;
  tagline: string;
  imgUrl: string;
}

@Component({
  selector: 'app-value-proposition',
  imports: [CommonModule],
  templateUrl: './value-proposition.component.html',
  styleUrl: './value-proposition.component.scss'
})
export class ValuePropositionComponent implements AfterViewInit, OnDestroy{

  @ViewChild('carouselTrack') carouselTrack!: ElementRef<HTMLDivElement>;
  currentIndex = 0;

  private ctx!: gsap.Context;

  slides: Slide[] = [
    {
      title: 'ERP & POS',
      tagline: 'Punto de venta y control administrativo unificado.',
      description: 'Monitorea stock, ventas e inventario masivo en tiempo real de forma ágil desde un dashboard centralizado.',
      imgUrl: 'assets/admin/atencion_local.png'
    },
    {
      title: 'CRM Nativo',
      tagline: 'Conoce las preferencias de tus compradores.',
      description: 'Administra los pedidos de tus compradores, manten siempre el orden.',
      imgUrl: 'assets/admin/pedidos.png'
    },
    {
      title: 'WhatsApp Everywhere',
      tagline: 'Automatización y recepción de pedidos directo al chat.',
      description: 'Un flujo sin fricciones que estructura las compras de tus clientes directamente hacia el canal del negocio.',
      imgUrl: 'assets/admin/messWhatsap.webp'
    },
    {
      title: 'Multiples tipos de pago',
      tagline: 'Tus preferencias de pago siempre a la vista.',
      description: 'Habilita pagos directos de forma transparente. ',
      imgUrl: 'assets/admin/tiposPago.png'
    },
    {
      title: 'Multimoneda & Pago Directo',
      tagline: 'Muestra precios en múltiples divisas en tiempo real.',
      description: 'Opciones de tasas Euro, Dolar Bcv (actualización automatica) y tasas personalizadas',
      imgUrl: 'assets/admin/transferencias.png'
    }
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
          start: 'top 78%', // Se dispara cuando la sección entra un 22% en pantalla
          once: true
        }
      });

      // 1. Anima los textos de cabecera (kicker, h2, subtítulo)
      tl.from('span, h2, p.lead, .section-header > *', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out'
      })
      // 2. Anima las tarjetas del carrusel en cascada
      .from('.custom-card-item', {
        x: 50,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform' // Libera transform al terminar para no bloquear tu :hover en SCSS
      }, '-=0.35')
      // 3. Hace aparecer los botones ‹ y › suavemente
      .from('.btn-nav', {
        scale: 0.8,
        opacity: 0,
        duration: 0.4,
        stagger: 0.08,
        ease: 'back.out(1.7)',
        clearProps: 'transform'
      }, '-=0.3');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

 nextSlide(): void {
  if (this.carouselTrack) {
    // Ajustamos a 0.52 para que coincida exactamente con el nuevo ancho del CSS
    const scrollAmount = this.carouselTrack.nativeElement.clientWidth * 0.52 + 24;
    this.carouselTrack.nativeElement.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  }
}

prevSlide(): void {
  if (this.carouselTrack) {
    const scrollAmount = this.carouselTrack.nativeElement.clientWidth * 0.52 + 24;
    this.carouselTrack.nativeElement.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  }
}

}
