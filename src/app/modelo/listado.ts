// Listados de pago (GET /listados y /listados/{id}). Montos y tasas vienen como texto.

import { Moneda } from './venta';

export type EstadoListado = 'PENDIENTE' | 'VENCIDO' | 'PAGADO';
export type FiltroEstadoListado = 'TODOS' | EstadoListado;

export interface ListadoResumen {
  listado_id: number;
  cliente_id: number;
  cliente: string;
  moneda: Moneda;
  fecha_corte: string;
  fecha_pago_pactada: string;
  cantidad_items: number;
  subtotal: string;
  dias_atraso: number;
  interes_comp_atraso: string;
  interes_mora: string;
  total: string; // subtotal + atraso a hoy (o a la fecha del pago)
  estado: EstadoListado;
  fecha_pago_real: string | null;
}

export interface ListadosDelPeriodo {
  periodo: string; // AAAA-MM
  listados: ListadoResumen[];
}

export interface ItemListado {
  fecha: string;
  descripcion: string;
  es_cuota: boolean;
  monto: string;
  dias: number;
  interes: string;
  total: string;
}

export interface ListadoDetalle extends ListadoResumen {
  fecha_referencia: string;
  tea_comp: string;
  tea_mora: string;
  items: ItemListado[];
}
