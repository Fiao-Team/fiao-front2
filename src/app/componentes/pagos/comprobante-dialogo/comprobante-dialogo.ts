import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';

import { dinero, fecha } from '../../../modelo/formato';
import { Comprobante } from '../../../modelo/pago';
import { Icono } from '../../compartidos/icono/icono';

/** Comprobante de pago (Fig. 22, GenerarComprobante). */
@Component({
  selector: 'app-comprobante-dialogo',
  imports: [Icono],
  templateUrl: './comprobante-dialogo.html',
  styleUrl: './comprobante-dialogo.css',
})
export class ComprobanteDialogo {
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  private readonly titulo = inject(Title);

  protected readonly comprobante = signal<Comprobante | null>(null);
  protected readonly f = { dinero, fecha };

  abrir(c: Comprobante): void {
    this.comprobante.set(c);
    this.dialogo().nativeElement.showModal();
  }

  protected cerrar(): void {
    this.dialogo().nativeElement.close();
  }

  protected descargar(): void {
    const c = this.comprobante();
    const anterior = this.titulo.getTitle();
    // El navegador usa el título de la pestaña como nombre sugerido del PDF.
    if (c) this.titulo.setTitle(`Comprobante de pago - ${c.cliente} - ${fecha(c.fecha_pago).replaceAll('/', '-')}`);
    window.addEventListener('afterprint', () => this.titulo.setTitle(anterior), { once: true });
    window.print();
  }
}
