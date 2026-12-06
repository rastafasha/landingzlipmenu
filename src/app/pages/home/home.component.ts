import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { FeaturesComponent } from '../../components/features-component/features.component';
import { ProductDetailsComponent } from '../../components/product-details/product-details.component';
import { PricingComponent } from '../../components/pricing/pricing.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { ValuePropositionComponent } from '../../components/value-proposition/value-proposition.component';
import { DemoSelectorComponent } from '../../components/demo-selector/demo-selector.component';
import { AdminDashboardComponent } from '../../components/admin-dashboard/admin-dashboard.component';
import { ProcessFlowComponent } from '../../components/process-flow/process-flow.component';
import { ScrollRevealDirective } from '../../directives/scroll-reveal.directive';
import { HeroSectionComponent } from '../../components/hero-section/hero-section.component';
import { DriverDashboardComponent } from '../../components/driver-dashboard/driver-dashboard.component';
import { AntiFraudeComponent } from '../../components/anti-fraude/anti-fraude.component';
import { MlSyncComponent } from '../../components/ml-sync/ml-sync.component';
import { WhatsappAutomatizacionComponent } from '../../components/whatsapp-automatizacion/whatsapp-automatizacion.component';
import { FormularioRegistroComponent } from '../../components/formulario-registro/formulario-registro.component';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FeaturesComponent,
    ProductDetailsComponent, PricingComponent, FooterComponent,
    ValuePropositionComponent, DemoSelectorComponent,
    AdminDashboardComponent, ProcessFlowComponent, HeroSectionComponent,
    DriverDashboardComponent, AntiFraudeComponent, MlSyncComponent,
    WhatsappAutomatizacionComponent,
    FormularioRegistroComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, AfterViewInit{

  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);

  fragmentoActivo: string = 'inicio';
  phone: string = '584241874370';
  message: string = '';

  ngOnInit() {
    // Escucha de forma reactiva el fragmento (#) actual en la barra de direcciones
    this.route.fragment.subscribe(frag => {
      // Si el fragmento viene vacío (ej: al cargar por primera vez), asumimos 'inicio'
      this.fragmentoActivo = frag || 'inicio';
    });
    // 2. El texto que quieres recibir, convertido a formato seguro de URL
    const textoPlano = '¡Hola! Vi la página de Zlipmenu y quiero crear el menú digital interactivo para mi restaurante. ¿Cómo podemos iniciar la prueba gratis?';

    this.message = encodeURIComponent(textoPlano);
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      gsap.registerPlugin(ScrollTrigger);
      // Recalcula los puntos de disparo después de que todos los componentes hijos renderizaron
      setTimeout(() => ScrollTrigger.refresh(), 250);
    }
  }

  irASeccion(id: string): void {
    // Esperamos un instante minúsculo para que se limpie la cola de ejecución del navegador
    setTimeout(() => {
      const elemento = document.getElementById(id);

      if (elemento) {
        elemento.scrollIntoView({
          behavior: 'smooth', // Hace el efecto de subida/bajada suave
          block: 'start',     // Alinea la sección al inicio de la pantalla
          inline: 'nearest'
        });
      } else {
        console.warn(`No se encontró ninguna sección con el ID: ${id}`);
      }
    }, 50);
  }

}
