import { ClienteItem } from './cliente';
import { Moneda } from './venta';

export interface MovimientoEstadoCuentaReporte {
  fecha: string;
  detalle: string;
  forma_pago: string;
  monto: string;
  dias: number;
  interes: string;
  total: string;
  estado: 'PENDIENTE' | 'PAGADA' | 'ANULADA';
  fecha_cancelacion: string | null;
}

export interface ListadoEstadoCuentaReporte {
  listado_id: number;
  fecha_pago_pactada: string;
  subtotal: string;
  dias_atraso: number;
  interes_comp_atraso: string;
  interes_mora: string;
  estado: 'PENDIENTE' | 'VENCIDO' | 'PAGADO';
  fecha_pago_real: string | null;
}

export interface EstadoCuentaReporte {
  periodo: string;
  nombre_tienda: string;
  direccion_tienda: string | null;
  telefono_tienda: string | null;
  representante: string;
  cliente: ClienteItem;
  fecha_pago: string | null;
  total_a_pagar: string;
  capital_a_pagar: string;
  interes_a_pagar: string;
  mora_a_pagar: string;
  movimientos: MovimientoEstadoCuentaReporte[];
  listados: ListadoEstadoCuentaReporte[];
  cuotas: {
    plan_id: number;
    transaccion_id: number;
    numero_cuota: number;
    fecha_vencimiento: string;
    saldo_inicial: string;
    interes_compensatorio: string;
    amortizacion: string;
    monto_cuota: string;
    saldo_final: string;
    estado_cuota: string;
  }[];
}

export interface ClienteCuentaPorCobrar {
  cliente_id: number;
  cliente: string;
  moneda: Moneda;
  capital_pendiente: string;
  interes: string;
  mora: string;
  total: string;
  proxima_fecha_pago: string | null;
  situacion: 'EN_MORA' | 'CON_DEUDA' | 'AL_DIA';
}

export interface CuentasPorCobrarReporte {
  periodo: string;
  fecha_referencia: string;
  moneda: Moneda | null;
  nombre_tienda: string;
  direccion_tienda: string | null;
  telefono_tienda: string | null;
  representante: string;
  clientes: ClienteCuentaPorCobrar[];
  totales: { moneda: Moneda; capital: string; interes: string; mora: string; total: string }[];
}

export interface ClienteEnMoraReporte {
  listado_id: number;
  cliente_id: number;
  cliente: string;
  telefono: string;
  moneda: Moneda;
  fecha_pago_pactada: string;
  dias_atraso: number;
  monto_vencido: string;
  interes_compensatorio: string;
  mora: string;
  total: string;
}

export interface ClientesEnMoraReporte {
  moneda: Moneda | null;
  fecha_referencia: string;
  nombre_tienda: string;
  direccion_tienda: string | null;
  telefono_tienda: string | null;
  representante: string;
  clientes: ClienteEnMoraReporte[];
  totales: { moneda: Moneda; vencido: string; interes_compensatorio: string; mora: string; total: string }[];
}
