import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';


@Component({
  selector: 'app-whatsapp-automatizacion',
  imports: [CommonModule],
  templateUrl: './whatsapp-automatizacion.component.html',
  styleUrl: './whatsapp-automatizacion.component.scss'
})
export class WhatsappAutomatizacionComponent implements AfterViewInit, OnDestroy{
  // Manejador del paso actual de la simulación del chat interactivo
  public step = signal<number>(0);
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

      // 1. Entrada de título, descripción y botón de simulación
      tl.from('h2, p.max-w-440, button.btn', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform'
      })
      // 2. Entrada del mockup del chat de WhatsApp
      .from('.zl-whatsapp-panel', {
        y: 35,
        scale: 0.97,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.4')
      // 3. Aparición de la burbuja inicial del cliente
      .from('.zl-bubble-user', {
        y: 15,
        scale: 0.95,
        opacity: 0,
        duration: 0.45,
        ease: 'back.out(1.4)',
        clearProps: 'transform'
      }, '-=0.2');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

  public advanceChatSimulation(): void {
    if (this.step() < 2) {
      this.step.update(s => s + 1);

      // Anima el último mensaje o adjunto PDF recién renderizado en el chat
      if (isPlatformBrowser(this.platformId)) {
        requestAnimationFrame(() => {
          const bubbles = this.el.nativeElement.querySelectorAll('.zl-bubble-bot, .zl-pdf-attachment');
          const latestMsg = bubbles[bubbles.length - 1];
          if (latestMsg) {
            gsap.fromTo(latestMsg,
              { opacity: 0, y: 14, scale: 0.94 },
              { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.5)', clearProps: 'transform' }
            );
          }
        });
      }
    }
  }

  public resetSimulation(): void {
    this.step.set(0);
  }

}
