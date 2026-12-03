import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  PortalCompraCuotas,
  PortalCondiciones,
  PortalCuenta,
  PortalInicio,
  PortalPago,
} from '../modelo/portal';

/** Todas las rutas obtienen el cliente exclusivamente del token. */
@Injectable({ providedIn: 'root' })
export class PortalService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/portal`;

  inicio(): Observable<PortalInicio> {
    return this.http.get<PortalInicio>(`${this.url}/inicio`);
  }

  miCuenta(estado: 'TODOS' | 'PENDIENTE' | 'PAGADO'): Observable<PortalCuenta> {
    const params = new HttpParams().set('estado', estado);
    return this.http.get<PortalCuenta>(`${this.url}/mi-cuenta`, { params });
  }

  cuotas(): Observable<PortalCompraCuotas[]> {
    return this.http.get<PortalCompraCuotas[]>(`${this.url}/mis-cuotas`);
  }

  pagos(): Observable<PortalPago[]> {
    return this.http.get<PortalPago[]>(`${this.url}/mis-pagos`);
  }

  condiciones(): Observable<PortalCondiciones> {
    return this.http.get<PortalCondiciones>(`${this.url}/mis-condiciones`);
  }
}
