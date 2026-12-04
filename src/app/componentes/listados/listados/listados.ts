import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal, viewChild } from '@angular/core';

import { dinero, fecha } from '../../../modelo/formato';
import { EstadoListado, FiltroEstadoListado, ListadoResumen } from '../../../modelo/listado';
import { ListadoService } from '../../../servicios/listado-service';
import { Ayuda } from '../../compartidos/ayuda/ayuda';
import { ComoUsar } from '../../compartidos/como-usar/como-usar';
import { Icono } from '../../compartidos/icono/icono';
import { ListadoDetalleDialogo } from '../listado-detalle-dialogo/listado-detalle-dialogo';

export const TEXTO_ESTADO: Record<EstadoListado, string> = {
  PENDIENTE: 'Pendiente',
  VENCIDO: 'Vencido',
  PAGADO: 'Pagado',
};

/** Listados de pago del período (Fig. 23, ListarListados). */
@Component({
  selector: 'app-listados',
  imports: [Ayuda, ComoUsar, Icono, ListadoDetalleDialogo],
  templateUrl: './listados.html',
  styleUrl: './listados.css',
})
export class ListadosPago implements OnInit {
  private readonly servicio = inject(ListadoService);
  private readonly detalle = viewChild.required(ListadoDetalleDialogo);

  protected readonly periodo = signal('');
  protected readonly estado = signal<FiltroEstadoListado>('TODOS');
  protected readonly listados = signal<ListadoResumen[]>([]);
  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);
  private ultimoPedido = 0;

  protected readonly f = { dinero, fecha };
  protected readonly textoEstado = TEXTO_ESTADO;
  protected readonly pasos = [
    'Elige el mes de corte. Al entrar se muestra el mes del último corte.',
    'Filtra por estado: pendiente (aún no vence), vencido (pasó la fecha de pago) o pagado.',
    'Si un listado está vencido, su total ya incluye el interés y la mora por los días de atraso hasta hoy.',
    'Toca un cliente para ver el detalle de sus compras y cuotas, y para imprimirlo o guardarlo en PDF.',
  ];

  ngOnInit(): void {
    this.cargar(null);
  }

  protected cambiarPeriodo(valor: string): void {
    if (valor) this.cargar(valor);
  }

  protected cambiarEstado(valor: string): void {
    this.estado.set(valor as FiltroEstadoListado);
    this.cargar(this.periodo());
  }

  protected abrir(l: ListadoResumen): void {
    this.detalle().abrir(l.listado_id);
  }

  protected items(n: number): string {
    return n === 1 ? '1 ítem' : `${n} ítems`;
  }

  private cargar(periodo: string | null): void {
    // Si el usuario cambia rápido de filtro, solo vale la respuesta del último pedido.
    const pedido = ++this.ultimoPedido;
    this.cargando.set(true);
    this.error.set(null);
    this.servicio.listar(periodo, this.estado()).subscribe({
      next: (r) => {
        if (pedido !== this.ultimoPedido) return;
        this.cargando.set(false);
        this.periodo.set(r.periodo);
        this.listados.set(r.listados);
      },
      error: (e: HttpErrorResponse) => {
        if (pedido !== this.ultimoPedido) return;
        this.cargando.set(false);
        this.error.set(
          e.status === 0
            ? 'No se pudo conectar con el servidor. Intenta de nuevo en un momento.'
            : (e.error?.detail ?? 'No se pudieron cargar los listados.'),
        );
      },
    });
  }
}
