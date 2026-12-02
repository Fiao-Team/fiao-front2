import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';

import { fecha } from '../../../modelo/formato';
import { CambioFechaResultado, FechaSistema } from '../../../modelo/sistema';
import { SistemaService } from '../../../servicios/sistema-service';
import { Ayuda } from '../../compartidos/ayuda/ayuda';
import { ComoUsar } from '../../compartidos/como-usar/como-usar';
import { Icono } from '../../compartidos/icono/icono';

/**
 * Opción A: pantalla para cambiar la fecha simulada (sin mockup).
 * La opción B es el script: scripts/datos_demo.py --fecha-simulada AAAA-MM-DD.
 */
@Component({
  selector: 'app-fecha-sistema',
  imports: [Ayuda, ComoUsar, Icono],
  templateUrl: './fecha-sistema.html',
  styleUrl: './fecha-sistema.css',
})
export class FechaSistemaComponente implements OnInit {
  private readonly servicio = inject(SistemaService);

  protected readonly datos = signal<FechaSistema | null>(null);
  protected readonly nuevaFecha = signal('');
  protected readonly enviando = signal(false);
  protected readonly aviso = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly fecha = fecha;
  protected readonly pasos = [
    'Mira la fecha que usa el sistema y si es la real o una simulada.',
    'Elige una nueva fecha y presiona "Aplicar fecha". Toda la app trabajará con esa fecha y la hora real.',
    'Al avanzar la fecha, el sistema genera solo los listados de los cortes que ya pasaron.',
    'No se puede retroceder a una fecha anterior a la última venta, listado o pago.',
    'Presiona "Volver a la fecha real" para dejar de simular.',
  ];

  ngOnInit(): void {
    this.servicio.consultarFecha().subscribe({
      next: (d) => this.datos.set(d),
      error: (e: HttpErrorResponse) => this.error.set(this.mensajeError(e)),
    });
  }

  protected aplicar(): void {
    if (this.nuevaFecha()) this.enviar(this.nuevaFecha());
  }

  protected volverAReal(): void {
    this.enviar(null);
  }

  private enviar(valor: string | null): void {
    this.enviando.set(true);
    this.aviso.set(null);
    this.error.set(null);
    this.servicio.cambiarFecha(valor).subscribe({
      next: (r) => {
        this.enviando.set(false);
        this.datos.set(r);
        this.nuevaFecha.set('');
        this.aviso.set(this.mensajeExito(r));
      },
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(this.mensajeError(e));
      },
    });
  }

  private mensajeExito(r: CambioFechaResultado): string {
    const inicio = r.fecha_simulada
      ? `Fecha cambiada al ${fecha(r.fecha_simulada)}.`
      : `Se volvió a la fecha real (${fecha(r.fecha_real)}).`;
    const listados = r.listados_generados;
    if (listados === 0) return `${inicio} No había cortes pendientes.`;
    return `${inicio} Se ${listados === 1 ? 'generó 1 listado' : `generaron ${listados} listados`} de pago.`;
  }

  private mensajeError(e: HttpErrorResponse): string {
    if (e.status === 0) return 'No se pudo conectar con el servidor. Intenta de nuevo en un momento.';
    return e.error?.detail ?? 'No se pudo cambiar la fecha.';
  }
}
