import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { dinero, fecha, fechaHora, tasa } from '../../modelo/formato';
import {
  EstadoPortalListado,
  PortalCompraCuotas,
  PortalCondiciones,
  PortalCuenta,
  PortalCuota,
  PortalInicio,
  PortalItemCuenta,
  PortalMovimientoSinCorte,
  PortalPago,
} from '../../modelo/portal';
import { PortalService } from '../../servicios/portal-service';
import { Ayuda } from '../compartidos/ayuda/ayuda';
import { ComoUsar } from '../compartidos/como-usar/como-usar';
import { Icono } from '../compartidos/icono/icono';

type VistaPortal = 'inicio' | 'cuenta' | 'cuotas' | 'pagos' | 'condiciones';

const TITULOS: Record<VistaPortal, string> = {
  inicio: 'Inicio',
  cuenta: 'Mi cuenta',
  cuotas: 'Mis cuotas',
  pagos: 'Mis pagos',
  condiciones: 'Mis condiciones',
};

const PASOS: Record<VistaPortal, string[]> = {
  inicio: [
    'Revisa cuánto tienes por pagar y la fecha de tu próximo pago.',
    'La barra muestra qué parte de tu límite de crédito estás usando.',
    'Entra a Mi cuenta o Mis cuotas para revisar el detalle de tus compras.',
    'Si tienes dudas sobre un pago, comunícate con tu tienda.',
  ],
  cuenta: [
    'Elige si quieres ver todos tus movimientos, solo los pendientes o los que ya pagaste.',
    'Abre un movimiento para revisar el importe, el interés y el total registrado.',
    'Los importes y las fechas se muestran según la información de tu tienda.',
    'Usa “Descargar estado de cuenta” para imprimir o guardar esta página como PDF.',
  ],
  cuotas: [
    'Cada tarjeta representa una compra que se paga en cuotas.',
    'Revisa la fecha y el monto de tu siguiente cuota.',
    'Abre el cronograma para ver capital, interés, monto y estado de cada cuota.',
  ],
  pagos: [
    'Aquí aparecen los pagos que la tienda ya registró a tu nombre.',
    'Selecciona un pago para ver cuánto se aplicó a mora, interés y capital.',
    'Puedes imprimir o guardar el comprobante como PDF.',
  ],
  condiciones: [
    'Consulta el límite de crédito, las fechas de corte y pago, y las tasas acordadas.',
    'El interés compensatorio se aplica por el tiempo que usas el crédito.',
    'Si pagas después de la fecha pactada, se agregan los intereses de atraso indicados.',
  ],
};

/** Vistas de autoservicio que siempre consultan los datos del cliente del token. */
@Component({
  selector: 'app-portal-cliente',
  imports: [RouterLink, ComoUsar, Ayuda, Icono],
  templateUrl: './portal.html',
  styleUrl: './portal.css',
})
export class PortalCliente implements OnInit {
  private readonly api = inject(PortalService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly comprobante = viewChild.required<ElementRef<HTMLDialogElement>>('comprobante');

  protected readonly vista = signal<VistaPortal>('inicio');
  protected readonly titulo = computed(() => TITULOS[this.vista()]);
  protected readonly pasos = computed(() => PASOS[this.vista()]);
  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly inicio = signal<PortalInicio | null>(null);
  protected readonly cuenta = signal<PortalCuenta | null>(null);
  protected readonly comprasCuotas = signal<PortalCompraCuotas[]>([]);
  protected readonly pagos = signal<PortalPago[]>([]);
  protected readonly estadoFiltro = signal<'TODOS' | 'PENDIENTE' | 'PAGADO'>('TODOS');
  protected readonly detalle = signal<PortalItemCuenta | PortalMovimientoSinCorte | null>(null);
  protected readonly pagoSeleccionado = signal<PortalPago | null>(null);
  protected readonly cronogramasAbiertos = signal<Set<number>>(new Set());
  protected readonly f = { dinero, fecha, fechaHora, tasa };
  private cargaVersion = 0;
  protected readonly estadoTexto: Record<EstadoPortalListado, string> = {
    PENDIENTE: 'Pendiente',
    VENCIDO: 'Vencido',
    PAGADO: 'Pagado',
  };

  ngOnInit(): void {
    this.ruta.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((datos) => {
      const vista = datos['vista'] as VistaPortal | undefined;
      this.vista.set(vista ?? 'inicio');
      this.cargar();
    });
  }

  protected cambiarEstado(valor: string): void {
    this.estadoFiltro.set(valor as 'TODOS' | 'PENDIENTE' | 'PAGADO');
    this.cargarCuenta(++this.cargaVersion);
  }

  protected abrirDetalle(item: PortalItemCuenta | PortalMovimientoSinCorte): void {
    this.detalle.set(item);
  }

  protected abrirComprobante(pago: PortalPago): void {
    this.pagoSeleccionado.set(pago);
    this.comprobante().nativeElement.showModal();
  }

  protected imprimir(): void {
    window.print();
  }

  protected alternarCronograma(id: number): void {
    this.cronogramasAbiertos.update((ids) => {
      const copia = new Set(ids);
      if (copia.has(id)) copia.delete(id);
      else copia.add(id);
      return copia;
    });
  }

  protected cronogramaAbierto(id: number): boolean {
    return this.cronogramasAbiertos().has(id);
  }

  /** Cuota pendiente que vence en la fecha de "Próxima cuota". */
  protected proximaCuota(compra: PortalCompraCuotas): PortalCuota | null {
    return compra.cuotas.find((q) => q.estado !== 'PAGADA' && q.fecha_vencimiento === compra.fecha_proxima_cuota) ?? null;
  }

  protected mes(periodo: string): string {
    const [anio, mes] = periodo.split('-').map(Number);
    const nombres = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return `${nombres[mes - 1]} ${anio}`;
  }

  protected errorMensaje(e: HttpErrorResponse): string {
    if (e.status === 0) return 'No se pudo conectar con el servidor. Intenta de nuevo en un momento.';
    return e.error?.detail ?? 'No se pudo cargar la información de tu cuenta.';
  }

  private cargar(): void {
    const version = ++this.cargaVersion;
    this.error.set(null);
    this.cargando.set(true);
    switch (this.vista()) {
      case 'inicio':
        this.api.inicio().subscribe({
          next: (r) => {
            if (version !== this.cargaVersion) return;
            this.inicio.set(r);
            this.cargando.set(false);
          },
          error: (e: HttpErrorResponse) => {
            if (version === this.cargaVersion) this.fallo(e);
          },
        });
        break;
      case 'cuenta':
        this.cargarCuenta(version);
        break;
      case 'cuotas':
        this.api.cuotas().subscribe({
          next: (r) => {
            if (version !== this.cargaVersion) return;
            this.comprasCuotas.set(r);
            this.cargando.set(false);
          },
          error: (e: HttpErrorResponse) => {
            if (version === this.cargaVersion) this.fallo(e);
          },
        });
        break;
      case 'pagos':
        this.api.pagos().subscribe({
          next: (r) => {
            if (version !== this.cargaVersion) return;
            this.pagos.set(r);
            this.cargando.set(false);
          },
          error: (e: HttpErrorResponse) => {
            if (version === this.cargaVersion) this.fallo(e);
          },
        });
        break;
      case 'condiciones':
        this.api.condiciones().subscribe({
          next: (r) => {
            if (version !== this.cargaVersion) return;
            this.condicionesCompletas.set(r);
            this.cargando.set(false);
          },
          error: (e: HttpErrorResponse) => {
            if (version === this.cargaVersion) this.fallo(e);
          },
        });
        break;
    }
  }

  protected readonly condicionesCompletas = signal<PortalCondiciones | null>(null);

  private cargarCuenta(version: number): void {
    this.cargando.set(true);
    this.error.set(null);
    this.cuenta.set(null);
    this.api.miCuenta(this.estadoFiltro()).subscribe({
      next: (r) => {
        if (version !== this.cargaVersion) return;
        this.cuenta.set(r);
        this.cargando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        if (version === this.cargaVersion) this.fallo(e);
      },
    });
  }

  private fallo(e: HttpErrorResponse): void {
    this.error.set(this.errorMensaje(e));
    this.cargando.set(false);
  }
}
