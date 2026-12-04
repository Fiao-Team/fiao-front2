import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal, viewChild } from '@angular/core';

import { dinero, fecha } from '../../../modelo/formato';
import { ClientePorCobrar, PreparacionPago } from '../../../modelo/pago';
import { PagoService } from '../../../servicios/pago-service';
import { Ayuda } from '../../compartidos/ayuda/ayuda';
import { ComoUsar } from '../../compartidos/como-usar/como-usar';
import { Icono } from '../../compartidos/icono/icono';
import { ComprobanteDialogo } from '../comprobante-dialogo/comprobante-dialogo';

/** "295.81" -> 29581; texto no válido -> null. Solo para comparar, no calcula montos. */
function centimos(texto: string): number | null {
  const limpio = texto.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  return Math.round(Number(limpio) * 100);
}

/** Registrar pago (Fig. 20 y 21, PrepararPago y RegistrarPago). */
@Component({
  selector: 'app-registrar-pago',
  imports: [Ayuda, ComoUsar, Icono, ComprobanteDialogo],
  templateUrl: './registrar-pago.html',
  styleUrl: './registrar-pago.css',
})
export class RegistrarPago implements OnInit {
  private readonly servicio = inject(PagoService);
  private readonly comprobanteDialogo = viewChild.required(ComprobanteDialogo);

  protected readonly clientes = signal<ClientePorCobrar[]>([]);
  protected readonly clienteId = signal<number | null>(null);
  protected readonly pago = signal<PreparacionPago | null>(null);
  protected readonly monto = signal('');
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly f = { dinero, fecha };
  protected readonly pasos = [
    'Elige al cliente. Solo aparecen los que tienen listados por pagar.',
    'Revisa el total a hoy. Si pasó la fecha de pago, incluye el interés y la mora por los días de atraso.',
    'Escribe el monto que entrega el cliente. Debe ser igual al total: no se aceptan pagos parciales.',
    'Presiona "Confirmar pago" para registrar el pago y ver el comprobante.',
  ];

  /** Diferencia entre lo escrito y el total: 'falta', 'sobra', 'exacto' o null si está vacío o no es válido. */
  protected readonly comparacion = computed(() => {
    const p = this.pago();
    const escrito = centimos(this.monto());
    if (!p || escrito === null) return null;
    const total = centimos(p.total)!;
    return escrito === total ? 'exacto' : escrito < total ? 'falta' : 'sobra';
  });

  ngOnInit(): void {
    this.cargarClientes();
  }

  protected elegirCliente(valor: string): void {
    const id = valor ? Number(valor) : null;
    this.clienteId.set(id);
    this.pago.set(null);
    this.monto.set('');
    this.error.set(null);
    if (id === null) return;
    this.servicio.preparar(id).subscribe({
      next: (p) => this.pago.set(p),
      error: (e: HttpErrorResponse) => this.error.set(this.mensajeError(e)),
    });
  }

  protected confirmar(): void {
    const p = this.pago();
    if (!p || this.comparacion() !== 'exacto') return;
    this.enviando.set(true);
    this.error.set(null);
    this.servicio.registrar(p.listado_id, this.monto().trim().replace(',', '.')).subscribe({
      next: (comprobante) => {
        this.enviando.set(false);
        this.comprobanteDialogo().abrir(comprobante);
        this.clienteId.set(null);
        this.pago.set(null);
        this.monto.set('');
        this.cargarClientes();
      },
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(this.mensajeError(e));
      },
    });
  }

  private cargarClientes(): void {
    this.servicio.clientesPorCobrar().subscribe({
      next: (c) => this.clientes.set(c),
      error: (e: HttpErrorResponse) => this.error.set(this.mensajeError(e)),
    });
  }

  private mensajeError(e: HttpErrorResponse): string {
    if (e.status === 0) return 'No se pudo conectar con el servidor. Intenta de nuevo en un momento.';
    return e.error?.detail ?? 'No se pudo completar la operación.';
  }
}
