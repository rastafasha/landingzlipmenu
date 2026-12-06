import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
@Component({
  selector: 'app-anti-fraude',
  imports: [CommonModule],
  templateUrl: './anti-fraude.component.html',
  styleUrl: './anti-fraude.component.scss'
})
export class AntiFraudeComponent implements AfterViewInit, OnDestroy{
  public isProtectionActive = signal<boolean>(true);
  public isAnalyzing = signal<boolean>(false);
  public incomingTx = signal<any | null>(null);
  private ctx!: gsap.Context;

  // Lista inicial de transacciones simuladas
  public verifiedTransactions = signal<Array<any>>([
    { method: 'Pago Móvil (Banesco)', reference: '8834', amount: '18.20', status: 'VERIFIED', timestamp: 'Hace 2 min' },
    { method: 'Zelle Payment', reference: '0942', amount: '45.00', status: 'BLOCKED', timestamp: 'Hace 5 min' },
    { method: 'Pago Móvil (Mercantil)', reference: '5512', amount: '12.50', status: 'PENDING', timestamp: 'Hace 12 min' }
  ]);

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

      // 1. Entrada de título, párrafo y botón "Simular Intento de Fraude"
      tl.from('h2, p, button.btn', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform'
      })
      // 2. Entrada del panel de auditoría
      .from('.card, .border.rounded-4, .zl-fraud-panel', {
        y: 35,
        scale: 0.97,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.4')
      // 3. Aparición en cascada de las filas de transacciones
      .from('tbody tr', {
        x: -15,
        opacity: 0,
        duration: 0.4,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform'
      }, '-=0.3');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

  public triggerSimulation(): void {
    if (this.isAnalyzing()) return;
    this.isAnalyzing.set(true);
    
    this.incomingTx.set({
      method: 'Pago Móvil (BBVA)',
      reference: '8834',
      amount: '32.00'
    });

    setTimeout(() => {
      this.verifiedTransactions.update(list => [
        { 
          method: this.incomingTx().method, 
          reference: this.incomingTx().reference, 
          amount: this.incomingTx().amount, 
          status: 'BLOCKED', 
          timestamp: 'Ahora mismo' 
        },
        ...list
      ]);
      this.isAnalyzing.set(false);
      this.incomingTx.set(null);

      // Anima la nueva fila bloqueada con un ligero efecto de alerta (shake)
      if (isPlatformBrowser(this.platformId)) {
        requestAnimationFrame(() => {
          const firstRow = this.el.nativeElement.querySelector('tbody tr:first-child');
          if (firstRow) {
            gsap.fromTo(firstRow,
              { opacity: 0, y: -12, backgroundColor: '#fef2f2' },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                ease: 'power2.out',
                onComplete: () => {
                  gsap.fromTo(firstRow,
                    { x: -4 },
                    { x: 4, duration: 0.06, repeat: 3, yoyo: true, clearProps: 'transform,backgroundColor' }
                  );
                }
              }
            );
          }
        });
      }
    }, 2500);
  }

}
