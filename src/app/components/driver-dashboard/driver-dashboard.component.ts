import { Component, signal, computed, AfterViewInit, OnDestroy, ElementRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
@Component({
  selector: 'app-driver-dashboard',
  imports: [CommonModule],
  templateUrl: './driver-dashboard.component.html',
  styleUrl: './driver-dashboard.component.scss'
})
export class DriverDashboardComponent implements AfterViewInit, OnDestroy {
  // Simulación interactiva integrada en el landing
  public isOnline = signal<boolean>(false);
  public currentOrder = signal<any | null>(null);
  public incomingRequest = signal<any | null>(null);
  public countdown = signal<number>(20);
  
  private timerInterval: any;
  public hasActiveDelivery = computed(() => this.currentOrder() !== null);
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

      // 1. Entrada del teléfono del motorizado con ligero ascenso
      tl.from('.zl-phone', {
        y: 45,
        scale: 0.96,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform'
      })
      // 2. Entrada de los textos del módulo de última milla y el botón CTA
      .from('span.tracking-wider, h2, p, button.btn', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform'
      }, '-=0.45')
      // 3. Micro-pulso sutil en el botón para invitar a probar el simulador
      .to('button.btn', {
        scale: 1.04,
        duration: 0.25,
        yoyo: true,
        repeat: 1,
        ease: 'power1.inOut',
        clearProps: 'transform'
      }, '+=0.15');

    }, this.el.nativeElement);
  }

  ngOnDestroy(): void {
    this.clearSimulation();
    this.ctx?.revert();
  }

  public toggleDutyStatus(): void {
    this.isOnline.update(status => !status);
    
    if (this.isOnline() && !this.hasActiveDelivery()) {
      setTimeout(() => {
        if (this.isOnline()) this.triggerMockRequest();
      }, 1500);
    } else {
      this.clearSimulation();
    }
  }

  private triggerMockRequest(): void {
    this.incomingRequest.set({
      id: '1045',
      customerName: 'Ana Pérez',
      deliveryAddress: 'Calle 70, Edif. 4B, Los Palos Grandes',
      totalAmount: '24.50',
      items: '2x Roll de Sushi, 1x Té Frío'
    });
    this.countdown.set(20);

    this.timerInterval = setInterval(() => {
      this.countdown.update(time => {
        if (time <= 1) {
          this.rejectOrder();
          return 0;
        }
        return time - 1;
      });
    }, 1000);
  }

  public acceptOrder(): void {
    clearInterval(this.timerInterval);
    this.currentOrder.set(this.incomingRequest());
    this.incomingRequest.set(null);
  }

  public rejectOrder(): void {
    clearInterval(this.timerInterval);
    this.incomingRequest.set(null);
  }

  public confirmDelivery(): void {
    this.currentOrder.set(null);
    if (this.isOnline()) {
      setTimeout(() => this.triggerMockRequest(), 2500);
    }
  }

  private clearSimulation(): void {
    clearInterval(this.timerInterval);
    this.incomingRequest.set(null);
    this.currentOrder.set(null);
  }

}
