import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';

import { dinero, fecha, tasa } from '../../../modelo/formato';
import { ListadoDetalle } from '../../../modelo/listado';
import { ListadoService } from '../../../servicios/listado-service';

/** Detalle del listado de pago de un cliente (Fig. 24, DetalleListado). */
@Component({
  selector: 'app-listado-detalle-dialogo',
  templateUrl: './listado-detalle-dialogo.html',
  styleUrl: './listado-detalle-dialogo.css',
})
export class ListadoDetalleDialogo {
  private readonly servicio = inject(ListadoService);
  private readonly titulo = inject(Title);
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly listado = signal<ListadoDetalle | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly f = { dinero, fecha, tasa };

  abrir(listadoId: number): void {
    this.listado.set(null);
    this.error.set(null);
    this.dialogo().nativeElement.showModal();
    this.servicio.detalle(listadoId).subscribe({
      next: (l) => this.listado.set(l),
      error: (e: HttpErrorResponse) =>
        this.error.set(e.status === 0 ? 'No se pudo conectar con el servidor.' : (e.error?.detail ?? 'No se pudo cargar el listado.')),
    });
  }

  protected cerrar(): void {
    this.dialogo().nativeElement.close();
  }

  /** "Guardar como PDF" lo ofrece la misma ventana de impresión del navegador. */
  protected imprimir(): void {
    const l = this.listado();
    const anterior = this.titulo.getTitle();
    // El navegador usa el título de la pestaña como nombre sugerido del PDF.
    if (l) this.titulo.setTitle(`Listado de pago - ${l.cliente} - ${fecha(l.fecha_corte).replaceAll('/', '-')}`);
    window.addEventListener('afterprint', () => this.titulo.setTitle(anterior), { once: true });
    window.print();
  }
}
