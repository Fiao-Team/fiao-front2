import { ClienteItem } from './cliente';
import { Moneda } from './venta';

export interface PortalInicio {
  cliente_id: number;
  nombres_apellidos: string;
  moneda: Moneda;
  deuda_total: string;
  limite_credito: string;
  disponible: string;
  porcentaje_credito_usado: number;
  proximo_pago: string | null;
  proximo_pago_monto: string;
  dias_atraso: number;
  cuotas_pagadas: number;
  cuotas_total: number;
  tienda: string;
  direccion_tienda: string | null;
  telefono_tienda: string | null;
}

export type EstadoPortalListado = 'PENDIENTE' | 'VENCIDO' | 'PAGADO';

export interface PortalItemCuenta {
  fecha: string;
  descripcion: string;
  es_cuota: boolean;
  monto: string;
  interes: string;
  total: string;
  fecha_pago: string;
}

export interface PortalListadoCuenta {
  listado_id: number;
  periodo: string;
  fecha_pago_pactada: string;
  fecha_pago_real: string | null;
  dias_atraso: number;
  total: string;
  estado: EstadoPortalListado;
  items: PortalItemCuenta[];
}

export interface PortalMovimientoSinCorte {
  fecha: string;
  descripcion: string;
  es_cuota: boolean;
  monto: string;
  interes: string;
  total: string;
  fecha_pago: string;
}

export interface PortalCuenta {
  moneda: Moneda;
  listados: PortalListadoCuenta[];
  pendientes_de_corte: PortalMovimientoSinCorte[];
}

export interface PortalCuota {
  plan_id: number;
  numero_cuota: number;
  fecha_vencimiento: string;
  saldo_inicial: string;
  interes: string;
  amortizacion: string;
  monto_cuota: string;
  saldo_final: string;
  estado: 'PENDIENTE' | 'PAGADA' | 'VENCIDA';
}

export interface PortalCompraCuotas {
  transaccion_id: number;
  descripcion: string;
  moneda: Moneda;
  fecha_proxima_cuota: string | null;
  saldo_pendiente: string;
  cuotas_pagadas: number;
  cuotas_total: number;
  porcentaje_pagado: number;
  cuotas: PortalCuota[];
}

export interface PortalPago {
  pago_id: number;
  listado_id: number;
  fecha_pago: string;
  fecha_pago_pactada: string;
  dias_atraso: number;
  moneda: Moneda;
  total: string;
  mora: string;
  interes: string;
  capital: string;
  disponible: string;
}

export type PortalCondiciones = ClienteItem;
