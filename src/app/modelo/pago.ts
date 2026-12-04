// Pagos (GET /pagos/clientes, /pagos/preparar/{id}, POST /pagos). Montos como texto.

import { Moneda } from './venta';

export interface ClientePorCobrar {
  cliente_id: number;
  nombres_apellidos: string;
  moneda: Moneda;
  listados_pendientes: number;
}

export interface PreparacionPago {
  cliente_id: number;
  cliente: string;
  moneda: Moneda;
  listado_id: number;
  fecha_corte: string;
  fecha_pago_pactada: string;
  fecha_pago_efectiva: string; // la fecha del sistema
  dias_atraso: number;
  capital: string;
  interes_compensatorio: string;
  interes_comp_atraso: string;
  interes_mora: string;
  total: string;
  otros_listados_pendientes: number;
}

export interface Comprobante {
  pago_id: number;
  tienda: string;
  cliente: string;
  moneda: Moneda;
  fecha_pago: string;
  listado_id: number;
  fecha_corte: string;
  dias_atraso: number;
  total: string;
  mora: string;
  interes: string;
  capital: string;
  disponible: string; // límite - saldo deudor después del pago
}
