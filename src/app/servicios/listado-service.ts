import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { FiltroEstadoListado, ListadoDetalle, ListadosDelPeriodo } from '../modelo/listado';

/** API de listados de pago (Fig. 23 y 24). Solo ADMIN_NEGOCIO. */
@Injectable({ providedIn: 'root' })
export class ListadoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/listados`;

  /** Sin período, el backend usa el mes del último corte. */
  listar(periodo: string | null, estado: FiltroEstadoListado): Observable<ListadosDelPeriodo> {
    let params = new HttpParams().set('estado', estado);
    if (periodo) params = params.set('periodo', periodo);
    return this.http.get<ListadosDelPeriodo>(this.url, { params });
  }

  detalle(listadoId: number): Observable<ListadoDetalle> {
    return this.http.get<ListadoDetalle>(`${this.url}/${listadoId}`);
  }
}
