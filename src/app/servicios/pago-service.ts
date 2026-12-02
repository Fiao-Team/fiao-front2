import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { ClientePorCobrar, Comprobante, PreparacionPago } from '../modelo/pago';

/** API de pagos (Fig. 20 a 22). Solo ADMIN_NEGOCIO. */
@Injectable({ providedIn: 'root' })
export class PagoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/pagos`;

  clientesPorCobrar(): Observable<ClientePorCobrar[]> {
    return this.http.get<ClientePorCobrar[]>(`${this.url}/clientes`);
  }

  preparar(clienteId: number): Observable<PreparacionPago> {
    return this.http.get<PreparacionPago>(`${this.url}/preparar/${clienteId}`);
  }

  registrar(listadoId: number, montoPagado: string): Observable<Comprobante> {
    return this.http.post<Comprobante>(this.url, { listado_id: listadoId, monto_pagado: montoPagado });
  }
}
