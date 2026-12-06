import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

@Component({
  selector: 'app-product-details',
  imports: [CommonModule],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss'
})
export class ProductDetailsComponent implements OnInit, AfterViewInit, OnDestroy{

  // Guardamos el slide que está actualmente en pantalla (empieza en cero)
    currentSlide = 0;
    autoplayInterval: any; // Guardará la referencia del temporizador
    private ctx!: gsap.Context;
  
    // Las 6 capturas de pantalla de Klyntic Paciente
    public adminScreens = signal([
    { url: 'assets/admin/dashboard_notificacion.png', title: 'Dashboard Principal', desc: 'Comportamiento diario y mensual de las ventas.' },
    { url: 'assets/admin/tiendas.png', title: 'Gestión de Sucursales', desc: 'Administración de comandas en proceso (INPROCESS).' },
    { url: 'assets/admin/productos.png', title: 'Control de Catálogo', desc: 'Edición rápida de precios, stock y categorías, envialos a Mercadolibre.' },
    { url: 'assets/admin/uploadMasivo.png', title: 'Carga Masiva de productos', desc: 'importa desde tu archivo Excel todos tus productos.' },
    { url: 'assets/admin/transferencias.png', title: 'Auditoría de Caja', desc: 'Conciliación de Pago Móvil, Zelle y transferencias.' },
    { url: 'assets/admin/delivery_map.png', title: 'Administra tus Envíos', desc: 'Ten siempre la ubicación de tus Choferes.' },
  ]);



  // Función nativa para cambiar de diapositiva
//   goToSlide(index: number): void {
//     this.currentSlide = index;
//   }

  constructor(
    private el: ElementRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.startAutoplay();
    }
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    gsap.registerPlugin(ScrollTrigger);

    this.ctx = gsap.context(() => {
      // 1. Anima cada bloque/fila (Admin, Smartphone, Infraestructura) por separado al entrar
      const blocks = gsap.utils.toArray<HTMLElement>('.row');

      blocks.forEach((block) => {
        const texts = block.querySelectorAll('span.tracking-wider, h2, p');
        const visual = block.querySelector('#adminPanelCarousel, .landing-smartphone-frame, .sync-diagram');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: block,
            start: 'top 78%',
            once: true
          }
        });

        if (texts.length) {
          tl.from(texts, {
            y: 25,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out'
          });
        }

        if (visual) {
          tl.from(visual, {
            y: 35,
            scale: 0.96,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform' // Preserva tus sombras y transiciones CSS
          }, '-=0.35');
        }
      });

      // 2. Efecto flotante (Parallax suave) en el marco del iPhone mientras haces scroll
      const phoneFrame = this.el.nativeElement.querySelector('.landing-smartphone-frame');
      if (phoneFrame) {
        gsap.fromTo(phoneFrame, 
          { y: 20 },
          {
            y: -25,
            ease: 'none',
            scrollTrigger: {
              trigger: phoneFrame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6 // Seguimiento suave sin tirones con tu scroll-behavior: smooth
            }
          }
        );
      }

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
    this.ctx?.revert();
  }


  // Inicia el movimiento automático cada 4.5 segundos
  startAutoplay(): void {
    this.autoplayInterval = setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.adminScreens.length;
    }, 4500);
  }

  // Detiene el temporizador para que no interfiera
  stopAutoplay(): void {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
    }
  }

  // Permite al usuario interactuar manualmente con los puntos
  goToSlide(index: number): void {
    this.currentSlide = index;
    this.stopAutoplay(); // Pausa el autoplay temporalmente si el usuario hace clic
    this.startAutoplay(); // Lo reinicia para mantener el flujo constante
  }

}
