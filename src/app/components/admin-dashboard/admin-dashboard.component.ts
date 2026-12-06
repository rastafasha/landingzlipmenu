import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface PaymentGateway {
  name: string;
  type: string;
  currency: string;
  status: 'Activo' | 'Inactivo';
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements AfterViewInit, OnDestroy{

  // Signal para alternar la vista del Admin (Dashboard vs Métodos de Pago)
  activeTab = signal<'metrics' | 'payments'>('metrics');
  private ctx!: gsap.Context;

  // Datos reales basados en la pág 25 del manual
  gateways: PaymentGateway[] = [
    { name: 'PayPal Checkout', type: 'paypal', currency: 'USD', status: 'Activo' },
    { name: 'FBA Zelle Directo', type: 'zelle', currency: 'USD', status: 'Activo' },
    { name: 'PagoMóvil Mercantil', type: 'pagomovil', currency: 'VES', status: 'Activo' },
    { name: 'Transferencia BOFA', type: 'banco', currency: 'USD', status: 'Activo' },
    { name: 'Efectivo en Caja', type: 'cash', currency: 'Multimoneda', status: 'Activo' }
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

      // 1. Entrada de los títulos principales
      tl.from('span.tracking-wider, h2, p.lead', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out'
      })
      // 2. Entrada de la ventana simulada del Admin Panel
      .from('.card, .admin-window, .border.rounded-4', {
        y: 40,
        scale: 0.97,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform',
        onComplete: () => this.animateMetricsContent()
      }, '-=0.3');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }

  setTab(tab: 'metrics' | 'payments'): void {
    if (this.activeTab() === tab) return;
    this.activeTab.set(tab);

    if (!isPlatformBrowser(this.platformId)) return;

    // Espera 1 frame a que Angular renderice el nuevo @if
    requestAnimationFrame(() => {
      if (tab === 'metrics') {
        this.animateMetricsContent();
      } else {
        // Anima las filas de las pasarelas de pago (PayPal, Zelle, PagoMóvil, etc.)
        gsap.fromTo(
          this.el.nativeElement.querySelectorAll('tbody tr'),
          { opacity: 0, x: -15 },
          { opacity: 1, x: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    });
  }

  private animateMetricsContent(): void {
    const root = this.el.nativeElement;

    // Anima las tarjetas internas de métricas y factura
    gsap.fromTo(
      root.querySelectorAll('.animate-fade .border, .animate-fade .card'),
      { opacity: 0, y: 15 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: 'power2.out', clearProps: 'transform' }
    );

    // Efecto de conteo rápido para el monto "$5,420.00" (si tiene la clase .sales-counter)
    const counterEl = root.querySelector('.sales-counter');
    if (counterEl) {
      const counter = { val: 0 };
      gsap.to(counter, {
        val: 5420,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: () => {
          counterEl.textContent = `$${counter.val.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}`;
        }
      });
    }
  }
  
}
