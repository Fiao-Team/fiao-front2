import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Moneda } from '../modelo/venta';
import {
  ClientesEnMoraReporte,
  CuentasPorCobrarReporte,
  EstadoCuentaReporte,
} from '../modelo/reportes';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reportes`;

  estadoCuenta(clienteId: number, periodo: string): Observable<EstadoCuentaReporte> {
    const params = new HttpParams().set('cliente_id', clienteId).set('periodo', periodo);
    return this.http.get<EstadoCuentaReporte>(`${this.url}/estado-cuenta`, { params });
  }

  cuentasPorCobrar(periodo: string, moneda: Moneda | ''): Observable<CuentasPorCobrarReporte> {
    let params = new HttpParams().set('periodo', periodo);
    if (moneda) params = params.set('moneda', moneda);
    return this.http.get<CuentasPorCobrarReporte>(`${this.url}/cuentas-por-cobrar`, { params });
  }

  clientesEnMora(moneda: Moneda | ''): Observable<ClientesEnMoraReporte> {
    let params = new HttpParams();
    if (moneda) params = params.set('moneda', moneda);
    return this.http.get<ClientesEnMoraReporte>(`${this.url}/clientes-en-mora`, { params });
  }

  /** El backend arma el .xlsx con los mismos datos del reporte. */
  descargarExcel(
    ruta: 'estado-cuenta' | 'cuentas-por-cobrar' | 'clientes-en-mora',
    filtros: { clienteId?: number | null; periodo?: string; moneda?: Moneda | '' },
  ): Observable<Blob> {
    let params = new HttpParams().set('formato', 'xlsx');
    if (filtros.clienteId != null) params = params.set('cliente_id', filtros.clienteId);
    if (filtros.periodo) params = params.set('periodo', filtros.periodo);
    if (filtros.moneda) params = params.set('moneda', filtros.moneda);
    return this.http.get(`${this.url}/${ruta}`, { params, responseType: 'blob' });
  }
}
